#!/usr/bin/env bash
# Stops only what up.sh started.
cd "$(dirname "$0")"
docker rm -f nmp-db nmp-auth nmp-rest nmp-store >/dev/null 2>&1
[ -f .gateway.pid ] && kill "$(cat .gateway.pid)" 2>/dev/null
rm -f .gateway.pid
exit 0
