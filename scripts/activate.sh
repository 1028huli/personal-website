#!/usr/bin/env bash
# 由 deploy.sh 在云主机执行
set -euo pipefail
staging=$1
digest=$2
base=/srv/huli-portfolio
[[ $staging =~ ^/srv/huli-portfolio/\.upload\.[a-zA-Z0-9]+$ && $digest =~ ^[a-f0-9]{64}$ ]]
cd "$staging"
printf '%s  site.zip\n' "$digest" | sha256sum -c -
umask 022
mkdir site
unzip -q site.zip -d site
test -s site/index.html
exec 9>"$base/.deploy.lock"
flock 9
if [[ ! -d "$base/releases/$digest" ]]; then
  mv site "$base/releases/$digest"
fi
ln -s "releases/$digest" live
mv -Tf live "$base/current"
echo "已发布版本 $digest"
