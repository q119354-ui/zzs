#!/usr/bin/env bash
# 本地守护进程：托管 next start，异常退出自动重启
# 后台启动：setsid nohup bash scripts/serve-local.sh >/tmp/pawpal-serve.out 2>&1 </dev/null &
set -uo pipefail
cd "$(dirname "$0")/.."

PORT="${PORT:-3000}"
LOG="${PAWPAL_LOG:-/tmp/pawpal-serve.log}"
PIDFILE="${PAWPAL_PID:-/tmp/pawpal-serve.pid}"
NEXT_BIN="node_modules/next/dist/bin/next"

if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
  echo "守护进程已在运行（PID $(cat "$PIDFILE")）"
  exit 0
fi

# 清理本项目遗留的 next 进程（用 inode 比较目录，跳过 shell 自身）
node -e '
const fs = require("fs");
const repoIno = fs.statSync(process.cwd()).ino;
const self = process.pid;
for (const pid of fs.readdirSync("/proc").filter((d) => /^\d+$/.test(d))) {
  if (Number(pid) === self) continue;
  try {
    if (fs.statSync(`/proc/${pid}/cwd`).ino !== repoIno) continue;
    const argv = fs.readFileSync(`/proc/${pid}/cmdline`, "utf8").split("\0").filter(Boolean);
    if (!argv.length) continue;
    if (/(^|\/)(bash|sh|dash|zsh)$/.test(argv[0])) continue;
    const cmd = argv.join(" ");
    if (!/next\/dist\/bin\/next|next start/.test(cmd)) continue;
    process.kill(Number(pid), "SIGTERM");
    console.log("[preflight] 清理残留进程", pid);
  } catch (e) {}
}
' || true
sleep 1

echo $$ > "$PIDFILE"
child=""
cleanup() {
  [ -n "$child" ] && kill "$child" 2>/dev/null
  rm -f "$PIDFILE"
}
trap cleanup EXIT
trap 'cleanup; exit 0' INT TERM

while true; do
  if [ ! -d .next ]; then
    echo "[$(date '+%F %T')] 缺少构建产物，先执行 build" >> "$LOG"
    npm run build >> "$LOG" 2>&1 || { sleep 10; continue; }
  fi

  echo "[$(date '+%F %T')] 启动 next start :$PORT" >> "$LOG"
  node "$NEXT_BIN" start -H 0.0.0.0 -p "$PORT" >> "$LOG" 2>&1 &
  child=$!
  wait "$child"
  code=$?
  echo "[$(date '+%F %T')] 服务退出（code $code），10 秒后重启" >> "$LOG"
  sleep 10
done
