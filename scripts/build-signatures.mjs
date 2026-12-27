// Turns unpacked ClamAV databases into hash shards the apps can download.
// usage: node scripts/build-signatures.mjs <unpacked-dir> <output-dir>
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error('usage: build-signatures.mjs <input> <output>');

const shards = new Map();
let count = 0;
for (const file of await readdir(input)) {
  if (!/\.(hdb|hsb)$/.test(file)) continue;
  for await (const line of createInterface({ input: createReadStream(join(input, file)) })) {
    const [rawHash = '', size = '', name = ''] = line.split(':');
    const hash = rawHash.toLowerCase();
    const algorithm = /^[0-9a-f]{32}$/.test(hash)
      ? 'md5'
      : /^[0-9a-f]{64}$/.test(hash)
        ? 'sha256'
        : null;
    if (!algorithm || !/^(\d+|\*)$/.test(size) || !name) continue;
    const key = `${algorithm}/${hash.slice(0, 2)}`;
    if (!shards.has(key)) shards.set(key, []);
    shards.get(key).push(`${hash}:${size}:${name}`);
    count += 1;
  }
}
if (count < 100_000) throw new Error(`Only ${count} signatures found; refusing to publish.`);

const manifest = { builtAt: new Date().toISOString(), count, shards: {} };
await mkdir(join(output, 'md5'), { recursive: true });
await mkdir(join(output, 'sha256'), { recursive: true });
for (const [key, lines] of shards) {
  const body = lines.sort().join('\n');
  await writeFile(join(output, `${key}.txt`), body);
  manifest.shards[key] = createHash('sha256').update(body).digest('hex');
}
await writeFile(join(output, 'manifest.json'), JSON.stringify(manifest));
await writeFile(
  join(output, 'NOTICE.txt'),
  'Hash signatures derived from the ClamAV virus database (https://www.clamav.net), GPL-2.0.\n',
);
console.log(`Published ${count} signatures in ${shards.size} shards.`);
