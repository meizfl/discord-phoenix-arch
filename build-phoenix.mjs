import { createWriteStream } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const patcher = resolve(process.argv[2]);
const { getDesktopPackage, downloadDesktopPackage } = await import(
    pathToFileURL(`${patcher}/src/desktop/download.ts`)
);
const info = await getDesktopPackage('linux', 'x64');
const version = info.filename.match(/^discord-phoenix-([0-9.]+)-linux-x64\.zip$/)?.[1];
if (!version) throw new Error('Invalid Phoenix version in manifest');
console.log(`Downloading Discord Phoenix ${version} from ${info.url}`);
const { body } = await downloadDesktopPackage(info);
await pipeline(body, createWriteStream('full.distro'));
const result = spawnSync(process.execPath, [
    `${patcher}/scripts/patchDesktop.ts`,
    '--platform', 'linux', '--architecture', 'x64',
    '--input', resolve('full.distro'), '--sha256', info.sha256,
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
