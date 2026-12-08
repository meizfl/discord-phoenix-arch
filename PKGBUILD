pkgname=discord-phoenix
# Updated by pkgver() from Discord's manifest during prepare().
pkgver=2.0.101024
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
makedepends=('nodejs>=24')
_patcher_commit=d832927885590c29d9d800a48f1cbb631df428ac
source=("phoenix-patcher-${_patcher_commit}.tar.gz::https://codeload.github.com/Vendicated/DiscordPhoenixPatcher/tar.gz/${_patcher_commit}"
        'build-phoenix.mjs'
        'discord-phoenix.desktop'
        'discord-round-color-icon.svg')
sha256sums=('9d4c88c0921fa177e82f79adf790fb9bbca10a692e56f52098cad01564617d4a'
            '3e5c92aa7fb41a58fdd6996e09d608124557df1557d484078d2b83b199f01811'
            'dce14206806bf1435f7cc08503e4e2ada726959ae52b47eeea4a9d7f090c74ee'
            '7d56ff3e1af37f18399a7db514c09384a056770f0db7d8211c35a4ce2d6f90c1')

prepare() {
    cd "$srcdir"
    node build-phoenix.mjs "DiscordPhoenixPatcher-${_patcher_commit}"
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
}
