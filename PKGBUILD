pkgname=discord-phoenix
# Updated by pkgver() from Discord's manifest during prepare().
pkgver=2.0.102043
pkgrel=1
# Upstream 2.x versions must upgrade the earlier date-versioned local packages.
epoch=1
pkgdesc='Discord Phoenix development desktop client'
arch=('x86_64')
url='https://discord.com'
license=('custom')
depends=('glibc' 'gcc-libs' 'alsa-lib' 'libxkbcommon' 'libxkbcommon-x11'
         'libpulse' 'gstreamer' 'gst-plugins-base' 'gst-plugins-good'
         'gst-plugins-bad' 'gst-libav' 'mesa' 'libsecret')
optdepends=('xdg-utils: opening links in the default browser')
options=('!strip' '!debug')
makedepends=('nodejs>=24' 'aria2')
_patcher_commit=3dd5e3de52927803ab9c45e96e53b2ee399b73a5
source=("phoenix-patcher-${_patcher_commit}.tar.gz::https://codeload.github.com/Vendicated/DiscordPhoenixPatcher/tar.gz/${_patcher_commit}"
        'build-phoenix.mjs'
        'verify-phoenix.mjs'
        'discord-phoenix.desktop'
        'discord-round-color-icon.svg')
sha256sums=('7ff17be5bcc657572ac63ce0b09e02f90e25b56d8234be23cb32a81142569c17'
            'fee6f830425ac81eb0d915c5c7ce0814eea4db3ff32df649fedeb92da811be87'
            'a9fbbed1eabdd8723c427611c84c139907408b3acb8e8987d430a973482f4ff3'
            'dce14206806bf1435f7cc08503e4e2ada726959ae52b47eeea4a9d7f090c74ee'
            '7d56ff3e1af37f18399a7db514c09384a056770f0db7d8211c35a4ce2d6f90c1')

prepare() {
    cd "$srcdir"
    node build-phoenix.mjs "DiscordPhoenixPatcher-${_patcher_commit}" "$startdir/.cache/phoenix"
}

pkgver() {
    cat "$srcdir/phoenix-version"
}

package() {
    # Keep the original bundle layout and its relative library lookup paths.
    install -d "$pkgdir/opt/$pkgname" "$pkgdir/usr/bin"
    cp -r --preserve=mode,timestamps,links "$srcdir/phoenix/." "$pkgdir/opt/$pkgname/"
    ln -s "/opt/$pkgname/bin/$pkgname" "$pkgdir/usr/bin/$pkgname"
    install -Dm644 "$srcdir/discord-phoenix.desktop" \
        "$pkgdir/usr/share/applications/com.discord.libdiscord.desktop"
    install -Dm644 "$srcdir/discord-round-color-icon.svg" \
        "$pkgdir/usr/share/icons/hicolor/scalable/apps/discord-phoenix.svg"
    install -Dm644 "$srcdir/phoenix/share/doc/discord-phoenix/ThirdPartyNotices.html" \
        "$pkgdir/usr/share/licenses/$pkgname/ThirdPartyNotices.html"
    install -Dm644 "$srcdir/phoenix-source.json" \
        "$pkgdir/usr/share/doc/$pkgname/phoenix-source.json"
    install -Dm644 "$srcdir/phoenix-patch-report.json" \
        "$pkgdir/usr/share/doc/$pkgname/phoenix-patch-report.json"
}
