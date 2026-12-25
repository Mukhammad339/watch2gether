set -eu
cd "$(dirname "$0")/../.."
work=$(mktemp -d)
npm install --prefix "$work" peerjs@1.5.5 --no-audit --no-fund
python3 scripts/ghpages/build.py
NODE_PATH="$work/node_modules" node_modules/.bin/esbuild scripts/ghpages/entry.tsx --bundle --minify --jsx=automatic --outfile=watch.js
rm scripts/ghpages/generated.ts scripts/ghpages/entry.tsx
