import { mkdir, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const patcher = resolve(process.argv[2]);
const { getDesktopPackage } = await import(
    pathToFileURL(`${patcher}/src/desktop/download.ts`)
);
const info = await getDesktopPackage('linux', 'x64', AbortSignal.timeout(60_000));
const version = info.filename.match(/^discord-phoenix-([0-9.]+)-linux-x64\.zip$/)?.[1];
if (!version) throw new Error('Invalid Phoenix version in manifest');
console.log(`Downloading Discord Phoenix ${version} from ${info.url}`);
const cache = resolve(process.argv[3] ?? '.phoenix-downloads');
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
const result = spawnSync(process.execPath, [
    `${patcher}/scripts/patchDesktop.ts`,
    '--platform', 'linux', '--architecture', 'x64', '--no-experiments',
    '--input', archive, '--sha256', info.sha256,
    '--output', resolve('phoenix'), '--force'
], { stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) throw new Error(`Phoenix patcher failed (${result.status})`);
const verification = spawnSync(process.execPath, [
    resolve('verify-phoenix.mjs'), patcher,
    resolve('phoenix/bin/discord-phoenix'), resolve('phoenix-patch-report.json')
], { stdio: 'inherit' });
if (verification.error) throw verification.error;
if (verification.status !== 0) throw new Error('Phoenix access patch verification failed');
await writeFile('phoenix-version', `${version}\n`);
await writeFile('phoenix-source.json', JSON.stringify({
    version, url: String(info.url), sha256: info.sha256, size: info.size
}, null, 2) + '\n');
