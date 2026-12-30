#!/bin/bash
# Fetches Microsoft's Georgia (core fonts for the web) and embeds a Latin subset in src/georgia.local.json, which is git-ignored: this repository is public.
set -e; cd "$(dirname "$0")/.."; T=$(mktemp -d); command -v cabextract >/dev/null || (apt-get update -q; apt-get install -y -q cabextract) >/dev/null
curl -sSL -o "$T/g.exe" https://downloads.sourceforge.net/corefonts/georgi32.exe; echo "2c2c7dcda6606ea5cf08918fb7cd3f3359e9e84338dc690013f20cd42e930301  $T/g.exe" | sha256sum -c --quiet; cabextract -q -L -d "$T" "$T/g.exe"
for n in georgia georgiai; do pyftsubset "$T/$n.ttf" --unicodes=U+0020-007E,U+2018-201D,U+2026 --flavor=woff2 --layout-features='*' --output-file="$T/$n.woff2"; done
python3 - "$T" <<'P'
import base64,json,sys; b=lambda n:base64.b64encode(open(f'{sys.argv[1]}/{n}.woff2','rb').read()).decode()
json.dump([['Georgia Real',b('georgia'),{'style':'normal'}],['Georgia Real',b('georgiai'),{'style':'italic'}]],open('src/georgia.local.json','w'))
P
rm -rf "$T"; ls -l src/georgia.local.json
