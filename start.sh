#!/usr/bin/env bash
# Remnant 2 Run Compass: installs what it needs the first time, then starts the site.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Get the LTS version from https://nodejs.org and run this again."
  exit 1
fi
if [ ! -d node_modules ]; then
  echo "First start: installing what Run Compass needs..."
  npm install --omit=dev || exit 1
fi
echo "Run Compass is running at http://localhost:${PORT:-3000}  (Ctrl+C to stop)"
( sleep 1; (command -v xdg-open >/dev/null && xdg-open "http://localhost:${PORT:-3000}") || (command -v open >/dev/null && open "http://localhost:${PORT:-3000}") ) >/dev/null 2>&1 &
exec node server.js
