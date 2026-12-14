# Discord Phoenix — Arch Linux

An Arch Linux x86_64 package builder for `discord-phoenix`.
It downloads the latest development build from Discord's servers, verifies its
SHA-256 against the official manifest, and applies [DiscordPhoenixPatcher](https://github.com/Vendicated/DiscordPhoenixPatcher).
The patcher is pinned to a specific revision; the upstream client is downloaded afresh for each build.

The build includes the desktop access fix discussed in
[upstream PR #23](https://github.com/Vendicated/DiscordPhoenixPatcher/pull/23),
plus Linux x86_64 GOT reference handling. Both November and December access
experiments are patched. A present experiment with no recognized references
fails the build. `phoenix-patch-report.json` records verification results,
patched function offsets, and the executable's SHA-256.

## Installation

Download the `.pkg.tar.zst` asset from [Releases](https://github.com/meizfl/discord-phoenix-arch/releases/latest):

```bash
sudo pacman -U ./discord-phoenix-*.pkg.tar.zst
```

Each release includes `SHA256SUMS` and `phoenix-source.json` with the upstream
version, official download URL, and archive checksum.

## Building locally

Requires Arch Linux, `base-devel`, Node.js 24 or newer, and `aria2`:

```bash
git clone https://github.com/meizfl/discord-phoenix-arch.git
cd discord-phoenix-arch
sudo pacman -S --needed base-devel nodejs aria2
makepkg -sf
```

Run the build as a regular user with internet access.
Downloads use aria2 with up to 16 connections and progress updates every five seconds.
Archives are cached by version and SHA-256 in `.cache/phoenix`, allowing interrupted
downloads to resume and verified archives to be reused, including with clean builds.
To build and install the package, use `makepkg -sfi`.
The package version comes from Discord's manifest. `epoch=1` allows upgrades
from earlier packages that used date-based versions. The optional Experiments settings patch is disabled (`--no-experiments`); the binary access patch remains enabled.

## Daily releases

GitHub Actions builds the package daily at **06:17, Europe/Tallinn**,
when builder files change on `main`, or manually through **Actions → Daily Arch package → Run workflow**.
Release titles and tags use the `DDMMYYYY` format, for example `08122026`.
Rerunning the workflow on the same day updates the assets of the existing release.
The release date is captured at the start of the job; GitHub may delay scheduled runs.

Builds run in an `archlinux:base-devel` container, with `makepkg` running as a non-root user.
After a successful release, the bot commits `build-info.json` to the repository.
This also keeps the repository active so GitHub does not disable the schedule

## ⭐ Star this project!

If you like it, hit that star button — it means the world! 🌟

## For donations
[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V61YY60F)
after 60 days without commits. No additional secrets are required: the workflow uses `GITHUB_TOKEN`.

The Wayland window icon is associated with `com.discord.libdiscord.desktop`.
This is unofficial Discord packaging; the client and logo belong to their respective owners.
