#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"
python3 -m pip install -q -r "$SCRIPT_DIR/requirements.txt"

echo "============================================================"
echo "本机:     http://127.0.0.1:8000/"
LAN=""
if command -v hostname >/dev/null 2>&1; then
  LAN=$(hostname -I 2>/dev/null | awk '{print $1}')
fi
if [ -z "$LAN" ] && command -v ipconfig >/dev/null 2>&1; then
  LAN=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)
fi
if [ -n "$LAN" ]; then
  echo "手机/同网: http://${LAN}:8000/"
else
  echo "手机请用本机局域网 IP + 端口 8000（与电脑同一 WiFi）"
fi
echo "============================================================"

(
  sleep 1
  if command -v xdg-open >/dev/null 2>&1; then xdg-open "http://127.0.0.1:8000/" || true; fi
  if command -v open >/dev/null 2>&1; then open "http://127.0.0.1:8000/" || true; fi
) &

exec python3 -m uvicorn main:app --host 0.0.0.0 --port 8000
