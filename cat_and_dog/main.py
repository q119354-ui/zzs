"""
宠物联机对决 — FastAPI + WebSocket，实时技能 + 冷却，电脑对手沿用玩家上传的宠物图

静态资源、上传目录均相对本文件路径解析，项目可放在任意磁盘路径；
服务需监听 0.0.0.0（见 run.bat / server.cmd）以便手机局域网访问。
"""
from __future__ import annotations

import asyncio
import json
import random
import secrets
import time
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from fastapi import FastAPI, File, HTTPException, Request, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

MAX_UPLOAD_BYTES = 2 * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png"}

START_HP = 100
ATTACK_DAMAGE = 20
HEAL_AMOUNT = 15
DEFEND_MULT = 0.5
DEFEND_DURATION_SEC = 1.0
ATTACK_WINDUP_SEC = 1.5
SKILL_COOLDOWN: Dict[str, float] = {"attack": 2.5, "defend": 4.0, "heal": 5.5}

AI_FALLBACK_DEFAULT_SEC = 30
AI_FALLBACK_MIN_SEC = 5
AI_FALLBACK_MAX_SEC = 300
AI_NAME = "电脑对手"

app = FastAPI(title="Pet Battle PvP")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

rooms: Dict[str, "GameRoom"] = {}


def _room_id() -> str:
    return secrets.token_hex(3).upper()


class PlayerSlot:
    def __init__(self) -> None:
        self.ws: Optional[WebSocket] = None
        self.is_ai: bool = False
        self.name: str = ""
        self.avatar_url: str = ""
        self.hp: int = START_HP
        self.skill_ready_at: Dict[str, float] = {}
        self.defend_until_mono: float = 0.0
        self.windup_until_mono: float = 0.0


class GameRoom:
    def __init__(self, rid: str, ai_fallback_sec: int = AI_FALLBACK_DEFAULT_SEC) -> None:
        self.id = rid
        self.ai_fallback_sec = max(AI_FALLBACK_MIN_SEC, min(AI_FALLBACK_MAX_SEC, int(ai_fallback_sec)))
        self.slots: List[PlayerSlot] = [PlayerSlot(), PlayerSlot()]
        self.winner_index: Optional[int] = None
        self.last_log: List[str] = []
        self._ai_wait_task: Optional[asyncio.Task[None]] = None
        self._ai_brain_task: Optional[asyncio.Task[None]] = None
        self._combat_lock = asyncio.Lock()

    def _cancel_ai_wait(self) -> None:
        t = self._ai_wait_task
        self._ai_wait_task = None
        if t is not None and not t.done():
            t.cancel()

    def _stop_ai_brain(self) -> None:
        t = self._ai_brain_task
        self._ai_brain_task = None
        if t is not None and not t.done():
            t.cancel()

    def schedule_ai_fallback(self) -> None:
        self._cancel_ai_wait()
        if any(s.is_ai for s in self.slots):
            return
        humans = [(i, s) for i, s in enumerate(self.slots) if s.ws is not None and not s.is_ai]
        if len(humans) != 1:
            return
        hi, _ = humans[0]
        other = self.slots[1 - hi]
        if other.ws is not None or other.is_ai or other.name:
            return
        self._ai_wait_task = asyncio.create_task(self._ai_fill_after_delay())

    async def _ai_fill_after_delay(self) -> None:
        try:
            await asyncio.sleep(self.ai_fallback_sec)
        except asyncio.CancelledError:
            return
        if any(s.is_ai for s in self.slots):
            return
        humans = [(i, s) for i, s in enumerate(self.slots) if s.ws is not None and not s.is_ai]
        if len(humans) != 1:
            return
        hi, hs = humans[0]
        ti = 1 - hi
        ts = self.slots[ti]
        if ts.ws is not None or ts.is_ai:
            return
        ts.is_ai = True
        ts.name = AI_NAME
        ts.avatar_url = hs.avatar_url
        ts.hp = START_HP
        ts.skill_ready_at = {}
        ts.defend_until_mono = 0.0
        ts.windup_until_mono = 0.0
        self.last_log = [f"{self.ai_fallback_sec} 秒内未匹配到玩家，{AI_NAME} 已加入（使用与你相同的宠物图）。"]
        await self.push_state("state")
        self.start_ai_brain()

    async def broadcast_json(self, payload: Dict[str, Any]) -> None:
        text = json.dumps(payload, ensure_ascii=False)
        for s in self.slots:
            if s.ws is not None:
                try:
                    await s.ws.send_text(text)
                except Exception:
                    pass

    async def push_state(self, event: str = "state") -> None:
        now_mono = time.monotonic()
        now_ms = time.time() * 1000
        for i, s in enumerate(self.slots):
            if s.ws is None:
                continue
            payload = {"type": event, "state": self.public_state(i, now_mono, now_ms)}
            try:
                await s.ws.send_text(json.dumps(payload, ensure_ascii=False))
            except Exception:
                pass

    def public_state(self, for_slot: int, now_mono: float, now_ms: float) -> Dict[str, Any]:
        me, op = self.slots[for_slot], self.slots[1 - for_slot]

        def cds(slot: PlayerSlot) -> Dict[str, Any]:
            # 返回每个技能的冷却结束时间戳（毫秒），基于 Date.now() 的等价时间
            result = {}
            for sk in SKILL_COOLDOWN:
                ready_at = slot.skill_ready_at.get(sk, 0.0)
                if ready_at > now_mono:
                    # 将 monotonic 时间转换为毫秒时间戳
                    end_ms = now_ms + (ready_at - now_mono) * 1000
                    result[f"{sk}_end_ms"] = end_ms
                    result[f"{sk}_total"] = SKILL_COOLDOWN[sk] * 1000
                else:
                    result[f"{sk}_end_ms"] = 0.0
                    result[f"{sk}_total"] = SKILL_COOLDOWN[sk] * 1000
            return result

        def defend_left(slot: PlayerSlot) -> float:
            return max(0.0, slot.defend_until_mono - now_mono)

        def windup_left(slot: PlayerSlot) -> float:
            return max(0.0, slot.windup_until_mono - now_mono)

        you_cds = cds(me)
        op_cds = cds(op)

        state = {
            "room_id": self.id,
            "mode": "realtime",
            "ai_fallback_sec": self.ai_fallback_sec,
            "you_index": for_slot,
            "winner_index": self.winner_index,
            "last_log": self.last_log[-12:],
            "you": {
                "name": me.name,
                "hp": me.hp,
                "avatar_url": me.avatar_url,
                "cooldowns": you_cds,
                "defend_left": defend_left(me),
                "windup_left": windup_left(me),
            },
            "opponent": {
                "name": op.name,
                "hp": op.hp,
                "avatar_url": op.avatar_url,
                "connected": op.ws is not None or op.is_ai,
                "is_ai": op.is_ai,
                "cooldowns": op_cds,
                "defend_left": defend_left(op),
                "windup_left": windup_left(op),
            },
        }
        # 调试日志
        return state

    def both_ready_for_play(self) -> bool:
        def ready(s: PlayerSlot) -> bool:
            if not s.name:
                return False
            if s.is_ai:
                return True
            return bool(s.avatar_url) and s.ws is not None

        return all(ready(s) for s in self.slots)


def try_use_skill(room: GameRoom, actor: int, skill: str) -> Optional[List[Dict[str, Any]]]:
    if room.winner_index is not None:
        return None
    if skill not in SKILL_COOLDOWN:
        return None
    if not room.both_ready_for_play():
        return None

    me = room.slots[actor]
    if me.hp <= 0:
        return None

    now = time.monotonic()
    if now < me.windup_until_mono:
        return None
    ready_at = me.skill_ready_at.get(skill, 0.0)
    if now < ready_at:
        return None

    victim = 1 - actor
    v = room.slots[victim]
    events: List[Dict[str, Any]] = []

    if skill == "attack":
        if v.hp <= 0:
            return None
        me.windup_until_mono = now + ATTACK_WINDUP_SEC
        dmg = ATTACK_DAMAGE
        reflect = 0
        if now < v.defend_until_mono:
            # 在防御结束前 0.1 秒内点出防御 → 完全反弹
            if v.defend_until_mono - now < 0.1:
                reflect = 10
                v.hp = max(0, v.hp - 0)
                room.last_log.append(f"{v.name} 在千钧一发之际弹开攻击，反弹 10 点伤害！")
            else:
                dmg = int(dmg * DEFEND_MULT)
                v.hp = max(0, v.hp - dmg)
                room.last_log.append(f"{me.name} 攻击 {v.name}，造成 {dmg} 伤害（被格挡）")
        else:
            v.hp = max(0, v.hp - dmg)
            room.last_log.append(f"{me.name} 攻击 {v.name}，造成 {dmg} 伤害")
        me.skill_ready_at[skill] = now + SKILL_COOLDOWN[skill]
        events.append(
            {
                "kind": "attack",
                "from_slot": actor,
                "to_slot": victim,
                "damage": dmg,
                "reflect": reflect,
            }
        )
        if reflect > 0:
            me.hp = max(0, me.hp - reflect)
            events.append({"kind": "reflect", "to_slot": actor, "damage": reflect})
    elif skill == "defend":
        me.defend_until_mono = now + DEFEND_DURATION_SEC
        me.skill_ready_at[skill] = now + SKILL_COOLDOWN[skill]
        events.append({"kind": "defend", "slot": actor})
        room.last_log.append(f"{me.name} 进入防御姿态")
    elif skill == "heal":
        if me.hp <= 0:
            return None
        if me.hp >= START_HP:
            return None
        before = me.hp
        me.hp = min(START_HP, me.hp + HEAL_AMOUNT)
        gained = me.hp - before
        me.skill_ready_at[skill] = now + SKILL_COOLDOWN[skill]
        events.append({"kind": "heal", "slot": actor, "amount": gained})
        room.last_log.append(f"{me.name} 治疗，回复 {gained} HP")

    _check_winner(room)
    return events


def _check_winner(room: GameRoom) -> None:
    if room.winner_index is not None:
        return
    n0, n1 = room.slots[0].name, room.slots[1].name
    h0, h1 = room.slots[0].hp, room.slots[1].hp
    if h0 <= 0 and h1 <= 0:
        room.winner_index = -1
        room.last_log.append("平局！")
        room._stop_ai_brain()
    elif h0 <= 0:
        room.winner_index = 1
        room.last_log.append(f"{n1} 获胜！")
        room._stop_ai_brain()
    elif h1 <= 0:
        room.winner_index = 0
        room.last_log.append(f"{n0} 获胜！")
        room._stop_ai_brain()


def pick_ai_skill(room: GameRoom, ai_index: int) -> Optional[str]:
    ai = room.slots[ai_index]
    human = room.slots[1 - ai_index]
    now = time.monotonic()
    if now < ai.windup_until_mono:
        return None
    available = [s for s in SKILL_COOLDOWN if now >= ai.skill_ready_at.get(s, 0.0)]
    if not available:
        return None
    if ai.hp <= 0:
        return available[0]
    if ai.hp <= 28 and "heal" in available:
        return "heal"
    if human.hp <= ATTACK_DAMAGE + 10 and "attack" in available:
        return "attack"
    if now < human.defend_until_mono and "heal" in available and ai.hp < 55:
        return random.choice([x for x in available if x != "defend"] or available)
    weights = []
    for s in available:
        if s == "attack":
            weights.append(0.42)
        elif s == "defend":
            weights.append(0.28)
        else:
            weights.append(0.3)
    return random.choices(available, weights=weights, k=1)[0]


async def apply_skill_locked(room: GameRoom, actor: int, skill: str) -> Tuple[bool, Optional[str]]:
    async with room._combat_lock:
        events = try_use_skill(room, actor, skill)
        if events is None:
            return False, "无法使用（冷却中、已阵亡或未就绪）"
        for ev in events:
            await room.broadcast_json({"type": "fx", "fx": ev})
        await room.push_state("state")
        return True, None


async def ai_brain_tick(room: GameRoom) -> None:
    async with room._combat_lock:
        if room.winner_index is not None:
            return
        if not room.both_ready_for_play():
            return
        ai_i = next((i for i, s in enumerate(room.slots) if s.is_ai), None)
        if ai_i is None:
            return
        sk = pick_ai_skill(room, ai_i)
        events = try_use_skill(room, ai_i, sk)
        if not events:
            return
        for ev in events:
            await room.broadcast_json({"type": "fx", "fx": ev})
        await room.push_state("state")


async def _ai_brain_loop(room: GameRoom) -> None:
    try:
        while True:
            await asyncio.sleep(random.uniform(0.35, 0.85))
            try:
                await ai_brain_tick(room)
            except Exception:
                pass
            if room.winner_index is not None:
                return
    except asyncio.CancelledError:
        return


# Patch GameRoom.start_ai_brain to use the module-level loop
def _game_room_start_ai_brain(self: GameRoom) -> None:
    if not any(s.is_ai for s in self.slots):
        return
    if self._ai_brain_task and not self._ai_brain_task.done():
        return
    self._ai_brain_task = asyncio.create_task(_ai_brain_loop(self))


GameRoom.start_ai_brain = _game_room_start_ai_brain  # type: ignore[method-assign]


@app.post("/api/room")
async def create_room(request: Request) -> Dict[str, Any]:
    raw: Dict[str, Any] = {}
    try:
        raw = await request.json()
    except Exception:
        pass
    try:
        sec = int(raw.get("ai_wait_sec", AI_FALLBACK_DEFAULT_SEC))
    except (TypeError, ValueError):
        sec = AI_FALLBACK_DEFAULT_SEC
    sec = max(AI_FALLBACK_MIN_SEC, min(AI_FALLBACK_MAX_SEC, sec))
    rid = _room_id()
    while rid in rooms:
        rid = _room_id()
    rooms[rid] = GameRoom(rid, ai_fallback_sec=sec)
    return {"room_id": rid, "ai_wait_sec": sec}


@app.post("/api/upload")
async def upload_pet(file: UploadFile = File(...)) -> Dict[str, str]:
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, "仅支持 JPG / PNG")
    ext = ".jpg" if file.content_type == "image/jpeg" else ".png"
    uid = uuid.uuid4().hex
    dest = UPLOAD_DIR / f"{uid}{ext}"

    size = 0
    chunk = await file.read(65536)
    with dest.open("wb") as f:
        while chunk:
            size += len(chunk)
            if size > MAX_UPLOAD_BYTES:
                f.close()
                dest.unlink(missing_ok=True)
                raise HTTPException(400, "文件过大（最大 2MB）")
            f.write(chunk)
            chunk = await file.read(65536)

    return {"url": f"/uploads/{dest.name}"}


@app.get("/")
async def index() -> FileResponse:
    static_dir = Path(__file__).resolve().parent / "static"
    return FileResponse(static_dir / "index.html")


app.mount("/static", StaticFiles(directory=str(Path(__file__).resolve().parent / "static")), name="static")
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


@app.websocket("/ws/{room_id}")
async def ws_room(ws: WebSocket, room_id: str) -> None:
    room_id = room_id.strip().upper()
    room = rooms.get(room_id)
    if room is None:
        await ws.close(code=4000)
        return

    await ws.accept()
    slot_index: Optional[int] = None

    try:
        while True:
            raw = await ws.receive_text()
            msg = json.loads(raw)
            mtype = msg.get("type")

            if mtype == "join":
                if slot_index is not None:
                    await ws.send_text(json.dumps({"type": "error", "message": "已加入"}, ensure_ascii=False))
                    continue
                name = (msg.get("name") or "玩家").strip()[:20] or "玩家"
                avatar = (msg.get("avatar_url") or "").strip()
                if not avatar:
                    await ws.send_text(json.dumps({"type": "error", "message": "请先上传宠物图片"}, ensure_ascii=False))
                    continue

                room._cancel_ai_wait()

                placed = False
                for i, s in enumerate(room.slots):
                    if s.ws is None and not s.is_ai:
                        s.ws = ws
                        s.is_ai = False
                        s.name = name
                        s.avatar_url = avatar
                        s.hp = START_HP
                        s.skill_ready_at = {}
                        s.defend_until_mono = 0.0
                        s.windup_until_mono = 0.0
                        slot_index = i
                        placed = True
                        break

                if not placed:
                    await ws.send_text(json.dumps({"type": "error", "message": "房间已满"}, ensure_ascii=False))
                    await ws.close(code=4001)
                    return

                await ws.send_text(
                    json.dumps({"type": "joined", "you_index": slot_index, "state": room.public_state(slot_index, time.monotonic(), time.time() * 1000)}, ensure_ascii=False)
                )
                await room.push_state("state")
                room.schedule_ai_fallback()
                if room.both_ready_for_play():
                    room.start_ai_brain()
                continue

            if slot_index is None:
                await ws.send_text(json.dumps({"type": "error", "message": "先发送 join"}, ensure_ascii=False))
                continue

            if mtype == "skill" or mtype == "action":
                skill = msg.get("skill")
                ok, err = await apply_skill_locked(room, slot_index, skill if isinstance(skill, str) else "")
                if not ok:
                    await ws.send_text(json.dumps({"type": "error", "message": err or "技能未生效"}, ensure_ascii=False))
                continue

            if mtype == "rematch":
                other = 1 - slot_index
                if room.slots[other].ws is None and not room.slots[other].is_ai:
                    await ws.send_text(json.dumps({"type": "error", "message": "对手不在线"}, ensure_ascii=False))
                    continue
                async with room._combat_lock:
                    room._stop_ai_brain()
                    room.winner_index = None
                    room.last_log = []
                    for s in room.slots:
                        s.hp = START_HP
                        s.skill_ready_at = {}
                        s.defend_until_mono = 0.0
                        s.windup_until_mono = 0.0
                    if room.slots[other].is_ai:
                        room.slots[other].avatar_url = room.slots[slot_index].avatar_url
                    await room.push_state("rematch")
                    room.start_ai_brain()
                continue

    except WebSocketDisconnect:
        pass
    finally:
        if slot_index is not None and room.slots[slot_index].ws is ws:
            room.slots[slot_index].ws = None
            room.slots[slot_index].skill_ready_at = {}
            humans_left = sum(1 for s in room.slots if s.ws is not None and not s.is_ai)
            if humans_left == 0:
                room._cancel_ai_wait()
                room._stop_ai_brain()
            await room.push_state("state")
            room.schedule_ai_fallback()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
