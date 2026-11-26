#!/usr/bin/env bash
# 每次容器启动时执行：如果 3000 端口没有站点，就在后台启动开发服务器
set -euo pipefail
cd "$(dirname "$0")/.."

if node -e 'fetch("http://127.0.0.1:3000/api").then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))' >/dev/null 2>&1; then
  echo "PawPal 已经在 3000 端口运行"
  exit 0
fi

nohup npm run dev:forward > /tmp/pawpal-dev.log 2>&1 &
echo "PawPal 开发服务器正在后台启动，稍等几秒后打开 3000 端口的预览"
