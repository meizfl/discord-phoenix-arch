#!/usr/bin/env bash
set -euo pipefail

repo_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
cd "$repo_root"

commit=$(git ls-remote https://github.com/Vendicated/DiscordPhoenixPatcher.git refs/heads/main | cut -f1)
[[ "$commit" =~ ^[0-9a-f]{40}$ ]] || { echo 'Invalid upstream commit' >&2; exit 1; }

archive="$(mktemp --tmpdir="${TMPDIR:-/tmp}" phoenix-patcher.XXXXXX.tar.gz)"
trap 'rm -f "$archive"' EXIT
curl --fail --location --silent --show-error \
    "https://codeload.github.com/Vendicated/DiscordPhoenixPatcher/tar.gz/$commit" \
    -o "$archive"
checksum=$(sha256sum "$archive" | cut -d ' ' -f1)

sed -i -E "s/^_patcher_commit=.*/_patcher_commit=$commit/; s/^sha256sums=\('\''[^'\'' ]+'\''/sha256sums=('\''$checksum'\''/" PKGBUILD
echo "Pinned DiscordPhoenixPatcher $commit ($checksum)"
