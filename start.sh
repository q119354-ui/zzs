#!/usr/bin/env bash
# PawPal 一键启动：装依赖 → 生成 Prisma Client → 同步库 → 构建 → 启动
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  cp .env.example .env
  echo "已根据 .env.example 生成 .env"
fi

if [ ! -d node_modules ]; then
  echo "==> 安装依赖"
  npm install --legacy-peer-deps
fi

echo "==> 生成 Prisma Client"
npx prisma generate >/dev/null

echo "==> 同步数据库结构"
npx prisma db push --skip-generate

if [ "${SKIP_BUILD:-0}" != "1" ]; then
  echo "==> 生产构建"
  npm run build
fi

PORT="${PORT:-3000}"
echo "==> 启动 http://0.0.0.0:${PORT}"
exec npx next start -H 0.0.0.0 -p "${PORT}"
