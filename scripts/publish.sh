#!/usr/bin/env bash
# 推送到 GitHub：GH_TOKEN=xxx bash scripts/publish.sh <账号>/<仓库>
# 用 Basic 认证头推送，避免把 token 写进 .git/config 或命令行 URL
set -euo pipefail

REPO="${1:-}"
if [ -z "$REPO" ]; then
  echo "用法: GH_TOKEN=<个人访问令牌> bash scripts/publish.sh <账号>/<仓库>"
  exit 1
fi

TOKEN="${GH_TOKEN:-}"
if [ -z "$TOKEN" ]; then
  echo "缺少 GH_TOKEN（token 需要 Contents: Read and write 权限）"
  exit 1
fi

cd "$(dirname "$0")/.."
BRANCH="$(git branch --show-current)"
OWNER="${REPO%%/*}"

if command -v base64 >/dev/null 2>&1; then
  BASIC="$(printf '%s:%s' "$OWNER" "$TOKEN" | base64 | tr -d '\n')"
else
  BASIC="$(printf '%s:%s' "$OWNER" "$TOKEN" | openssl base64 | tr -d '\n')"
fi

echo "==> 推送 $BRANCH -> github.com/$REPO"
GIT_TERMINAL_PROMPT=0 git \
  -c credential.helper= \
  -c http.extraHeader="Authorization: Basic ${BASIC}" \
  -c http.version=HTTP/1.1 \
  push "https://github.com/${REPO}.git" "HEAD:refs/heads/${BRANCH}"

git remote set-url origin "https://github.com/${REPO}.git"
echo "==> 完成：https://github.com/$REPO"
