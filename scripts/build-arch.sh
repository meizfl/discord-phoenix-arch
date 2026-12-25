#!/usr/bin/env bash
set -euo pipefail

# Run inside an Arch Linux container as root. makepkg itself runs unprivileged.
cd /work
pacman -Syu --noconfirm --needed base-devel nodejs git sudo
scripts/update-upstream.sh
useradd --create-home builder
printf 'builder ALL=(ALL) NOPASSWD: /usr/bin/pacman\n' > /etc/sudoers.d/builder
chmod 440 /etc/sudoers.d/builder
chown -R builder:builder /work
sudo -u builder makepkg --syncdeps --noconfirm --cleanbuild --force

install -d dist
mapfile -t packages < <(sudo -u builder makepkg --packagelist)
for package in "${packages[@]}"; do
    # GitHub release assets use portable filenames; epoch stays in .PKGINFO.
    name=${package##*/}
    cp "$package" "dist/${name//:/_}"
    pacman -Qip "$package"
    zstd --test "$package"
    actual=$(bsdtar -xOf "$package" opt/discord-phoenix/bin/discord-phoenix | sha256sum | cut -d ' ' -f1)
    expected=$(node -p 'JSON.parse(require("fs").readFileSync("src/phoenix-patch-report.json", "utf8")).sha256')
    [[ "$actual" == "$expected" ]] || { echo 'Packaged executable differs from verified executable' >&2; exit 1; }
done
cp src/phoenix-source.json dist/phoenix-source.json
cp src/phoenix-patch-report.json dist/phoenix-patch-report.json
cd dist
sha256sum -- *.pkg.tar.zst phoenix-source.json phoenix-patch-report.json > SHA256SUMS
