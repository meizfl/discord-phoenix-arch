import { mkdir, mkdtemp, rename, rm, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createBrotliDecompress } from 'node:zlib';

const manifest = new URL('https://updates.discord.com/distributions/phoenix/manifests/latest');
manifest.search = new URLSearchParams({ platform: 'linux', arch: 'x64', channel: 'development' });
const response = await fetch(manifest, { signal: AbortSignal.timeout(60_000) });
if (!response.ok) throw new Error(`Discord manifest returned HTTP ${response.status}`);
const { full } = await response.json();
if (!Array.isArray(full?.host_version) || !full.host_version.length ||
    !full.host_version.every(part => Number.isSafeInteger(part) && part >= 0) ||
    !/^[a-f0-9]{64}$/.test(full.package_sha256) ||
    !Number.isSafeInteger(full.package_size) || full.package_size <= 0) {
    throw new Error('Invalid Phoenix download metadata');
}
const version = full.host_version.join('.');
const url = `https://development.dl2.discordapp.net/distro/phoenix/development/linux/x64/${version}/full.distro`;
if (full.url !== url) throw new Error('Unexpected Phoenix download URL');
const info = { url, sha256: full.package_sha256, size: full.package_size };
console.log(`Downloading Discord Phoenix ${version} from ${info.url}`);
const cache = resolve(process.argv[2] ?? '.phoenix-downloads');
await mkdir(cache, { recursive: true });
// Separate archives by checksum so a partial older build is never resumed as a new one.
const archiveName = `phoenix-${version}-${info.sha256}.distro`;
const archive = resolve(cache, archiveName);
const download = spawnSync('aria2c', [
    '--no-conf=true', '--max-connection-per-server=16', '--split=16',
    '--min-split-size=4M', '--continue=true', '--file-allocation=none',
    '--auto-file-renaming=false', '--allow-overwrite=true',
    '--check-integrity=true', `--checksum=sha-256=${info.sha256}`,
    '--connect-timeout=20', '--timeout=30', '--max-tries=5', '--retry-wait=3',
    '--summary-interval=5', '--console-log-level=notice', '--download-result=full',
    `--dir=${cache}`, `--out=${archiveName}`, String(info.url)
], { stdio: 'inherit' });
if (download.error) throw download.error;
if (download.status !== 0) throw new Error(`Phoenix download failed (${download.status})`);
if ((await stat(archive)).size !== info.size) throw new Error('Downloaded archive size differs from manifest');
const staging = await mkdtemp(resolve('.phoenix-extract-'));
try {
    const tar = resolve(staging, 'full.tar');
    const bundle = resolve(staging, 'bundle');
    await mkdir(bundle);
    await pipeline(createReadStream(archive), createBrotliDecompress(), createWriteStream(tar));
    const result = spawnSync('bsdtar', [
        '-xf', tar, '-C', bundle, '--strip-components', '1',
        '--no-same-owner', '--no-same-permissions', 'files/*'
    ], { stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`Phoenix extraction failed (${result.status})`);
    await stat(resolve(bundle, 'bin/discord-phoenix'));
    await rm('phoenix', { recursive: true, force: true });
    await rename(bundle, 'phoenix');
} finally {
    await rm(staging, { recursive: true, force: true });
}
await writeFile('phoenix-version', `${version}\n`);
await writeFile('phoenix-source.json', JSON.stringify({
    version, url: String(info.url), sha256: info.sha256, size: info.size
}, null, 2) + '\n');
