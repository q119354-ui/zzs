#!/usr/bin/env bash
# Codespaces / devcontainer 首次创建时执行：装依赖、准备环境变量、生成并同步数据库
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> 安装依赖"
npm install --legacy-peer-deps

echo "==> 准备 .env"
[ -f .env ] || cp .env.example .env

echo "==> 生成 Prisma Client 并同步 SQLite 结构"
npx prisma generate
npx prisma db push --skip-generate

echo "==> 完成，站点会在 3000 端口自动启动"
