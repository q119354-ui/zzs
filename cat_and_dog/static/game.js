(() => {
  const $ = (id) => document.getElementById(id);

  function getApiRoot() {
    const w = window;
    if (typeof w.__PET_BATTLE_API__ === "string" && w.__PET_BATTLE_API__.trim()) {
      return w.__PET_BATTLE_API__.trim().replace(/\/$/, "");
    }
    const host = location.hostname;
    if (!host || location.protocol === "file:") {
      return "http://127.0.0.1:8001";
    }
    return "";
  }

  const API_ROOT = getApiRoot();

  function apiPath(path) {
    const p = path.startsWith("/") ? path : `/${path}`;
    return `${API_ROOT}${p}`;
  }

  function assetUrl(path) {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    return apiPath(path);
  }

  function wsUrl(roomId) {
    if (API_ROOT) {
      try {
        const u = new URL(API_ROOT);
        const wsProto = u.protocol === "https:" ? "wss:" : "ws:";
        return `${wsProto}//${u.host}/ws/${encodeURIComponent(roomId)}`;
      } catch {
        /* ignore */
      }
    }
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${location.host}/ws/${encodeURIComponent(roomId)}`;
  }

  const lobby = $("lobby");
  const battle = $("battle");
  const lobbyMsg = $("lobby-msg");
  const uploadHint = $("upload-hint");
  const roomRow = $("room-row");
  const connPill = $("conn-pill");
  const waitLine = $("wait-line");
  const actionPanel = $("action-panel");
  const logEl = $("log");
  const btnRematch = $("btn-rematch");
  const fxLayer = $("fx-layer");

  let avatarUrl = "";
  let ws = null;
  let pendingRoom = "";
  let lastState = null;
  let mySlotIndex = 0;
  let waitAiDeadline = 0;
  let waitAiInterval = null;
  /** 与房间 ai_fallback_sec 同步（毫秒） */
  let roomAiWaitMs = 30000;
  /** 技能冷却倒计时用的 interval */
  let cdInterval = null;

  function clearWaitAiTimer() {
    if (waitAiInterval) {
      clearInterval(waitAiInterval);
      waitAiInterval = null;
    }
    waitAiDeadline = 0;
  }

  function startCooldownTicker() {
    stopCooldownTicker();
    cdInterval = setInterval(() => {
      if (!lastState) return;
      const now = Date.now();
      const windupLeft = lastState.you.windup_left || 0;
      document.querySelectorAll(".skill").forEach((btn) => {
        const sk = btn.getAttribute("data-skill");
        if (!sk) return;
        const cdEnd = lastState.you.cooldowns?.[`${sk}_end_ms`] || 0;
        const remaining = cdEnd > 0 ? Math.max(0, cdEnd - now) : 0;

        // 前摇期间攻击不可用
        const onWindup = sk === "attack" && windupLeft > 0.05;

        if (remaining > 80 || onWindup) {
          btn.disabled = true;
          btn.classList.add("skill-cooling");
          const lab = btn.querySelector(`[data-cd-for="${sk}"]`);
          if (lab) lab.textContent = onWindup ? `${windupLeft.toFixed(1)}s` : `${(remaining / 1000).toFixed(1)}s`;
        } else {
          btn.classList.remove("skill-cooling");
          const lab = btn.querySelector(`[data-cd-for="${sk}"]`);
          if (lab) lab.textContent = "就绪";
        }
      });
    }, 80);
  }

  function stopCooldownTicker() {
    if (cdInterval) {
      clearInterval(cdInterval);
      cdInterval = null;
    }
  }

  function ensureWaitAiTimer() {
    if (waitAiDeadline) return;
    waitAiDeadline = Date.now() + roomAiWaitMs;
    waitAiInterval = setInterval(() => {
      if (!lastState) return;
      const matched =
        lastState.opponent.connected &&
        (lastState.opponent.avatar_url || lastState.opponent.is_ai);
      if (matched) {
        clearWaitAiTimer();
        return;
      }
      const sec = Math.max(0, Math.ceil((waitAiDeadline - Date.now()) / 1000));
      const total = Math.max(1, Math.round(roomAiWaitMs / 1000));
      $("wait-line").textContent = `等待真人对手… 还剩 ${sec} 秒（本房 ${total} 秒内无人则由电脑出战）`;
    }, 250);
  }

  function setMsg(el, text, isError = true) {
    el.textContent = text || "";
    el.style.color = isError ? "var(--warn)" : "var(--muted)";
  }

  function slotIsYou(slot, youIdx) {
    return youIdx === 0 ? slot === 0 : slot === 1;
  }

  function actorForSlot(slot, youIdx) {
    return slotIsYou(slot, youIdx) ? $("actor-you") : $("actor-op");
  }

  function floatForSlot(slot, youIdx) {
    return slotIsYou(slot, youIdx) ? $("float-you") : $("float-op");
  }

  function addClawFx() {
    const d = document.createElement("div");
    d.className = "fx-claw";
    d.style.left = "12%";
    d.style.top = "52%";
    fxLayer.appendChild(d);
    setTimeout(() => d.remove(), 400);
  }

  function popDamage(anchor, text, cls) {
    const el = document.createElement("span");
    el.className = `dmg-pop ${cls}`;
    el.textContent = text;
    anchor.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  function addHealSparks(actorEl) {
    for (let i = 0; i < 6; i++) {
      const sp = document.createElement("div");
      sp.className = "fx-heal-spark";
      sp.style.left = `${24 + (i % 4) * 30}px`;
      sp.style.top = `${48 + (i % 3) * 12}px`;
      actorEl.appendChild(sp);
      setTimeout(() => sp.remove(), 750);
    }
  }

  function handleFx(fx, youIdx) {
    if (!fx || !fx.kind) return;
    if (fx.kind === "attack") {
      addClawFx();
      const fromEl = actorForSlot(fx.from_slot, youIdx);
      const toEl = actorForSlot(fx.to_slot, youIdx);
      fromEl.classList.remove("is-windup", "is-lunge");
      void fromEl.offsetWidth;
      fromEl.classList.add("is-windup");
      setTimeout(() => {
        fromEl.classList.remove("is-windup");
        void fromEl.offsetWidth;
        fromEl.classList.add("is-lunge");
        setTimeout(() => fromEl.classList.remove("is-lunge"), 320);
      }, 1500);

      toEl.classList.remove("is-hit-shake");
      void toEl.offsetWidth;
      toEl.classList.add("is-hit-shake");
      setTimeout(() => toEl.classList.remove("is-hit-shake"), 400);

      const anchor = floatForSlot(fx.to_slot, youIdx);
      if (fx.damage !== 0) {
        popDamage(anchor, `-${fx.damage}`, "is-hit");
      }
    } else if (fx.kind === "heal") {
      const actor = actorForSlot(fx.slot, youIdx);
      actor.classList.remove("is-heal-glow");
      void actor.offsetWidth;
      actor.classList.add("is-heal-glow");
      setTimeout(() => actor.classList.remove("is-heal-glow"), 600);
      addHealSparks(actor);
      const anchor = floatForSlot(fx.slot, youIdx);
      popDamage(anchor, `+${fx.amount}`, "is-heal");
    } else if (fx.kind === "defend") {
      const sh = slotIsYou(fx.slot, youIdx) ? $("shield-you") : $("shield-op");
      sh.classList.remove("hidden");
    } else if (fx.kind === "reflect") {
      const actor = actorForSlot(fx.to_slot, youIdx);
      actor.classList.remove("is-hit-shake");
      void actor.offsetWidth;
      actor.classList.add("is-hit-shake");
      setTimeout(() => actor.classList.remove("is-hit-shake"), 400);
      const anchor = floatForSlot(fx.to_slot, youIdx);
      popDamage(anchor, `-${fx.damage}`, "is-hit");
    }
  }

  async function uploadFile(file) {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(apiPath("/api/upload"), { method: "POST", body: fd });
    if (!res.ok) {
      const t = await res.text();
      throw new Error(t || "上传失败");
    }
    const data = await res.json();
    avatarUrl = data.url;
    uploadHint.textContent = "已上传，可以创建或加入房间";
  }

  $("avatar").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    setMsg(lobbyMsg, "");
    uploadHint.textContent = "上传中…";
    try {
      await uploadFile(f);
    } catch (err) {
      avatarUrl = "";
      uploadHint.textContent = "请先选择图片并等待上传完成";
      setMsg(lobbyMsg, err.message || String(err));
    }
  });

  $("btn-create").addEventListener("click", async () => {
    setMsg(lobbyMsg, "");
    if (!avatarUrl) {
      setMsg(lobbyMsg, "请先选择并上传宠物图片");
      return;
    }
    let waitSec = parseInt($("ai-wait-sec").value, 10);
    if (Number.isNaN(waitSec)) waitSec = 30;
    waitSec = Math.max(5, Math.min(300, waitSec));
    const res = await fetch(apiPath("/api/room"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ai_wait_sec: waitSec }),
    });
    if (!res.ok) {
      setMsg(lobbyMsg, "创建房间失败");
      return;
    }
    const data = await res.json();
    pendingRoom = data.room_id;
    if (typeof data.ai_wait_sec === "number") {
      roomAiWaitMs = Math.max(5000, Math.min(300000, data.ai_wait_sec * 1000));
    }
    $("room-id").value = pendingRoom;
    roomRow.classList.remove("hidden");
    setMsg(
      lobbyMsg,
      `房间已创建：${pendingRoom}（${data.ai_wait_sec ?? waitSec} 秒无真人则由电脑出战）。把房间号发给好友后点「进入对战」。`,
      false
    );
  });

  $("btn-join").addEventListener("click", () => {
    roomRow.classList.remove("hidden");
    $("room-id").focus();
    setMsg(lobbyMsg, "输入好友给你的房间号，再点「进入对战」", false);
  });

  function renderState(st) {
    lastState = st;
    mySlotIndex = st.you_index;
    if (typeof st.ai_fallback_sec === "number" && st.ai_fallback_sec > 0) {
      roomAiWaitMs = Math.max(5000, Math.min(300000, st.ai_fallback_sec * 1000));
    }
    $("disp-room").textContent = st.room_id;

    $("you-name").textContent = st.you.name || "你";
    $("op-name").textContent = st.opponent.name || "等待对手";
    $("you-hp").textContent = String(st.you.hp);
    $("op-hp").textContent = String(st.opponent.hp);
    $("you-hp-fill").style.width = `${Math.max(0, Math.min(100, st.you.hp))}%`;
    $("op-hp-fill").style.width = `${Math.max(0, Math.min(100, st.opponent.hp))}%`;

    const yi = $("you-img");
    const oi = $("op-img");
    if (st.you.avatar_url) {
      const yu = assetUrl(st.you.avatar_url);
      if (yi.src !== yu) yi.src = yu;
    }
    /* 电脑对手必须与玩家同图：不依赖服务端旧缓存/未重启进程里的 opponent.avatar_url */
    const opPic =
      st.opponent.is_ai && st.you.avatar_url
        ? st.you.avatar_url
        : st.opponent.avatar_url;
    if (opPic) {
      const u = assetUrl(opPic);
      /* 先清空再赋值，避免浏览器沿用上一局电脑占位图的解码缓存 */
      oi.removeAttribute("src");
      oi.src = u;
    } else {
      oi.removeAttribute("src");
    }

    const yDef = (st.you.defend_left || 0) > 0.05;
    const oDef = (st.opponent.defend_left || 0) > 0.05;
    $("shield-you").classList.toggle("hidden", !yDef);
    $("shield-op").classList.toggle("hidden", !oDef);

    const ready =
      st.opponent.connected &&
      st.you.avatar_url &&
      (st.opponent.avatar_url || (st.opponent.is_ai && st.you.avatar_url));
    waitLine.classList.toggle("hidden", !!ready);
    actionPanel.classList.toggle("hidden", !ready);

    if (!ready && !(st.winner_index !== null && st.winner_index !== undefined)) {
      ensureWaitAiTimer();
      const sec = Math.max(0, Math.ceil((waitAiDeadline - Date.now()) / 1000));
      const total = st.ai_fallback_sec || Math.round(roomAiWaitMs / 1000);
      $("wait-line").textContent = `等待真人对手… 还剩 ${sec} 秒（本房 ${total} 秒内无人则由电脑出战）`;
    } else {
      clearWaitAiTimer();
    }

    const ended = st.winner_index !== null && st.winner_index !== undefined;
    const youDead = st.you.hp <= 0;

    // 更新技能按钮状态
    document.querySelectorAll(".skill").forEach((btn) => {
      const sk = btn.getAttribute("data-skill");
      if (!sk) return;
      const lab = btn.querySelector(`[data-cd-for="${sk}"]`);
      // 服务器返回的冷却数据: attack_end_ms, attack_total 等
      const cdEnd = st.you.cooldowns?.[`${sk}_end_ms`] || 0;
      const cdTotal = st.you.cooldowns?.[`${sk}_total`] || (sk === "attack" ? 1150 : sk === "defend" ? 2000 : 2750);
      const now = Date.now();
      const remaining = cdEnd > 0 ? Math.max(0, cdEnd - now) : 0;

      // 前摇期间攻击不可用
      const windupLeft = st.you.windup_left || 0;
      const onWindup = sk === "attack" && windupLeft > 0.05;

      if (remaining > 80 || onWindup) {
        // 冷却中或前摇中
        btn.disabled = true;
        btn.classList.add("skill-cooling");
        if (lab) lab.textContent = onWindup ? `${windupLeft.toFixed(1)}s` : `${(remaining / 1000).toFixed(1)}s`;
      } else {
        // 可以使用
        btn.disabled = !ready || ended || youDead;
        btn.classList.remove("skill-cooling");
        if (lab) lab.textContent = "就绪";
      }
    });

    startCooldownTicker();

    if (st.opponent.is_ai) {
      connPill.textContent = "对手：电脑（与你的宠物图相同）";
      connPill.classList.remove("muted");
    } else {
      connPill.textContent = st.opponent.connected ? "对手已连接" : "等待真人对手";
      connPill.classList.toggle("muted", !st.opponent.connected);
    }

    btnRematch.classList.toggle("hidden", !ended);


    logEl.innerHTML = "";
    (st.last_log || []).forEach((line) => {
      const li = document.createElement("li");
      li.textContent = line;
      logEl.appendChild(li);
    });

    if (ended) {
      const w = st.winner_index;
      let title = "";
      if (w === -1) title = "平局";
      else if (w === st.you_index) title = "你赢了！";
      else title = "你输了…";
      const li = document.createElement("li");
      li.style.color = "var(--accent)";
      li.style.fontWeight = "700";
      li.textContent = title;
      logEl.appendChild(li);
    }
  }

  function connectBattle(roomId) {
    const name = ($("name").value || "").trim() || "玩家";
    if (!avatarUrl) {
      setMsg(lobbyMsg, "请先上传宠物图片");
      return;
    }
    pendingRoom = roomId.trim().toUpperCase();
    if (pendingRoom.length < 4) {
      setMsg(lobbyMsg, "房间号无效");
      return;
    }

    clearWaitAiTimer();

    lobby.classList.add("hidden");
    battle.classList.remove("hidden");
    connPill.textContent = "连接中…";

    ws = new WebSocket(wsUrl(pendingRoom));
    ws.addEventListener("open", () => {
      ws.send(JSON.stringify({ type: "join", name, avatar_url: avatarUrl }));
    });
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === "error") {
        connPill.textContent = msg.message || "错误";
        return;
      }
      if (msg.type === "joined" && msg.state) {
        mySlotIndex = msg.you_index;
        renderState(msg.state);
        return;
      }
      if (msg.type === "fx" && msg.fx) {
        handleFx(msg.fx, mySlotIndex);
        return;
      }
      if (msg.state) {
        renderState(msg.state);
        return;
      }
    });
    ws.addEventListener("close", () => {
      clearWaitAiTimer();
      stopCooldownTicker();
      connPill.textContent = "已断开";
    });
  }

  $("btn-connect").addEventListener("click", () => {
    setMsg(lobbyMsg, "");
    connectBattle($("room-id").value || "");
  });

  document.querySelectorAll(".skill").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      const skill = btn.getAttribute("data-skill");
      ws.send(JSON.stringify({ type: "skill", skill }));
    });
  });

  btnRematch.addEventListener("click", () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: "rematch" }));
  });

  $("btn-leave").addEventListener("click", () => {
    clearWaitAiTimer();
    stopCooldownTicker();
    if (ws) ws.close();
    ws = null;
    battle.classList.add("hidden");
    lobby.classList.remove("hidden");
    logEl.innerHTML = "";
    setMsg(lobbyMsg, "", false);
    refreshShareLine();
  });

  function refreshShareLine() {
    const el = $("share-url-line");
    if (!el) return;
    if (location.protocol === "http:" || location.protocol === "https:") {
      el.textContent = `手机与电脑同场对战：在手机浏览器打开 ${location.origin}/（手机与电脑须连同一 WiFi；电脑端需已运行本程序并允许防火墙访问 8000 端口）`;
      el.classList.remove("hidden");
    } else {
      el.classList.add("hidden");
    }
  }

  refreshShareLine();
})();
