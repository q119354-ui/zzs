#!/usr/bin/env bash
# 停止本地守护进程及其拉起的 next 服务
set -uo pipefail
PIDFILE="${PAWPAL_PID:-/tmp/pawpal-serve.pid}"
cd "$(dirname "$0")/.."

if [ -f "$PIDFILE" ]; then
  PID="$(cat "$PIDFILE")"
  kill "$PID" 2>/dev/null && echo "正在停止守护进程 $PID…"
  sleep 2
  rm -f "$PIDFILE"
fi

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
    console.log("清理 next 进程", pid);
  } catch (e) {}
}
' || true

sleep 1
if node -e 'fetch("http://127.0.0.1:3000/api").then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))' 2>/dev/null; then
  echo "警告：3000 端口仍有服务在响应"
else
  echo "已停止，3000 端口已释放"
fi
