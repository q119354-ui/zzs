#!/usr/bin/env bash
# 推送到 GitHub：GH_TOKEN=xxx bash scripts/publish.sh <账号>/<仓库>
set -euo pipefail
REPO="${1:-}"
if [ -z "$REPO" ]; then
  echo "用法: GH_TOKEN=<个人访问令牌> bash scripts/publish.sh <账号>/<仓库>"
  exit 1
fi
TOKEN="${GH_TOKEN:-}"
if [ -z "$TOKEN" ]; then
  echo "缺少 GH_TOKEN（GitHub Fine-grained token，需要 Contents: Read and write 权限）"
  exit 1
fi

cd "$(dirname "$0")/.."
BRANCH="$(git branch --show-current)"

echo "==> 推送 $BRANCH 到 github.com/$REPO"
git push "https://x-access-token:${TOKEN}@github.com/${REPO}.git" "HEAD:refs/heads/${BRANCH}"

echo "==> 设置 origin 为 https://github.com/$REPO.git"
git remote set-url origin "https://github.com/${REPO}.git"

echo "==> 完成：https://github.com/$REPO"
