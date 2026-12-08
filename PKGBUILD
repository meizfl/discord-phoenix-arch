pkgname=discord-phoenix
# Updated by pkgver() from Discord's manifest during prepare().
pkgver=2.0.101024
pkgrel=2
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
_patcher_commit=d832927885590c29d9d800a48f1cbb631df428ac
source=("phoenix-patcher-${_patcher_commit}.tar.gz::https://codeload.github.com/Vendicated/DiscordPhoenixPatcher/tar.gz/${_patcher_commit}"
        'build-phoenix.mjs'
        'verify-phoenix.mjs'
        'phoenix-access-desktop.patch'
        'discord-phoenix.desktop'
        'discord-round-color-icon.svg')
sha256sums=('9d4c88c0921fa177e82f79adf790fb9bbca10a692e56f52098cad01564617d4a'
            'fa46613f04da7a5c5f3c1381547bc045db13acaf784d4d38904b090df1c1c0d3'
            'a9fbbed1eabdd8723c427611c84c139907408b3acb8e8987d430a973482f4ff3'
            '1dcc09fe92915999d1ac5a89e2892aae44b7b667ce6c09d2ebd13561ed512f10'
            'dce14206806bf1435f7cc08503e4e2ada726959ae52b47eeea4a9d7f090c74ee'
            '7d56ff3e1af37f18399a7db514c09384a056770f0db7d8211c35a4ce2d6f90c1')

prepare() {
    cd "$srcdir"
    patch --directory="DiscordPhoenixPatcher-${_patcher_commit}" -Np1 < phoenix-access-desktop.patch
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
