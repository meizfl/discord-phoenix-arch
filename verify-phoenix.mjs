import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [patcher, executable, report] = process.argv.slice(2).map(p => resolve(p));
const { patchPhoenixHost } = await import(pathToFileURL(`${patcher}/src/native/host.ts`));
const bytes = await readFile(executable);
const original = Buffer.from(bytes);
const { offsets, length } = patchPhoenixHost(bytes, 'x86_64');
if (!offsets.length || !original.equals(bytes)) {
    throw new Error('Access patch verification failed: executable still needs patching');
}
const details = {
    sha256: createHash('sha256').update(original).digest('hex'),
    offsets, length, verified: true
};
await writeFile(report, JSON.stringify(details, null, 2) + '\n');
console.log(`Verified ${offsets.length} access functions: ${offsets.map(o => `0x${o.toString(16)}`).join(', ')}`);
