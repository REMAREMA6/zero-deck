import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const repositoryRoot = process.cwd();
const snapshotRoot = path.resolve(
  repositoryRoot,
  'developer-workspace/reference-interface/lordwhitefire-Zerodek',
);
const manifestPath = path.join(snapshotRoot, 'SOURCE-SNAPSHOT.md');
const manifest = readFileSync(manifestPath, 'utf8');
const entries = [
  ...manifest.matchAll(/^- `([^`]+)` — blob `([a-f0-9]{40})`,/gm),
];

if (entries.length !== 51) {
  throw new Error(
    `Expected 51 pinned source entries in SOURCE-SNAPSHOT.md; found ${entries.length}.`,
  );
}

const failures = [];

for (const [, manifestPathname, expectedSha] of entries) {
  const relativePath = manifestPathname.startsWith('download/')
    ? manifestPathname
    : path.posix.join('nextjs-preview', manifestPathname);
  const filePath = path.resolve(snapshotRoot, relativePath);
  const relativeToRoot = path.relative(snapshotRoot, filePath);

  if (
    relativeToRoot === '' ||
    relativeToRoot.startsWith('..') ||
    path.isAbsolute(relativeToRoot)
  ) {
    failures.push(`${manifestPathname}: path escapes the preserved snapshot`);
    continue;
  }

  try {
    const file = readFileSync(filePath);
    const actualSha = createHash('sha1')
      .update(Buffer.from(`blob ${file.length}\0`))
      .update(file)
      .digest('hex');

    if (actualSha !== expectedSha) {
      failures.push(
        `${manifestPathname}: expected ${expectedSha}, received ${actualSha}`,
      );
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    failures.push(`${manifestPathname}: unable to read file (${reason})`);
  }
}

if (failures.length > 0) {
  console.error('Reference interface snapshot integrity check failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(
    `Reference interface snapshot integrity verified: ${entries.length}/${entries.length} files match their pinned Git blob SHAs.`,
  );
}
