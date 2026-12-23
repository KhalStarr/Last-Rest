#!/usr/bin/env bash
set -euo pipefail

NEW_VERSION="${1:-}"
MSG="${2:-Update Last Rest}"

if [[ -z "$NEW_VERSION" ]]; then
  echo "Usage: ./scripts/bump_and_push.sh <new-version> [commit message]"
  echo "Example: ./scripts/bump_and_push.sh 0.3.1 \"Add grave digging\""
  exit 1
fi

TODAY="$(date +%Y-%m-%d)"
cat > version.json <<EOF
{
  "version": "${NEW_VERSION}",
  "updated": "${TODAY}"
}
EOF

# Update ?v= query strings in index.html and src/main.js so browsers bypass cache
sed -i '' -E "s/\?v=[0-9]+\.[0-9]+\.[0-9]+/?v=${NEW_VERSION}/g" index.html
sed -i '' -E "s/const GAME_VERSION = '[0-9]+\.[0-9]+\.[0-9]+';/const GAME_VERSION = '${NEW_VERSION}';/" src/main.js

git add -A
git commit -m "v${NEW_VERSION}: ${MSG}"
git push origin main
echo "Pushed v${NEW_VERSION} to GitHub!"
