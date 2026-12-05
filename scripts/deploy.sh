#!/usr/bin/env bash
set -euo pipefail
base=$(cd "$(dirname "$0")/.." && pwd)
host=${DEPLOY_HOST:-root@117.72.121.24}
workspace=$(mktemp -d /tmp/huli-publish.XXXXXXXX)
socket=${SSH_CONTROL_PATH:-$workspace/ssh}
upload=
remote=(ssh -o BatchMode=yes -S "$socket" "$host")

cleanup() {
  if [[ $upload =~ ^/srv/huli-portfolio/\.upload\.[a-zA-Z0-9]+$ ]]; then
    "${remote[@]}" "rm -rf -- '$upload'" >/dev/null 2>&1 || true
  fi
  if [[ -z ${SSH_CONTROL_PATH:-} && -S $socket ]]; then
    ssh -S "$socket" -O exit "$host" >/dev/null 2>&1 || true
  fi
  rm -rf -- "$workspace"
}
trap cleanup EXIT

python3 "$base/scripts/package.py" --output "$workspace/site.zip"
digest=$(shasum -a 256 "$workspace/site.zip" | cut -d ' ' -f 1)
if [[ -z ${SSH_CONTROL_PATH:-} ]]; then
  ssh -o ControlMaster=yes -o ControlPersist=5m -o ConnectTimeout=12 -S "$socket" -fNT "$host"
fi
upload=$("${remote[@]}" 'set -e; mkdir -p /srv/huli-portfolio/releases; mktemp -d /srv/huli-portfolio/.upload.XXXXXXXX')
[[ $upload =~ ^/srv/huli-portfolio/\.upload\.[a-zA-Z0-9]+$ ]]
scp -o BatchMode=yes -o "ControlPath=$socket" "$workspace/site.zip" "$host:$upload/site.zip"
"${remote[@]}" "bash -s -- '$upload' '$digest'" < "$base/scripts/activate.sh"
