import { copyFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appRoot = path.join(repositoryRoot, 'apps', 'web');
const vectorIconsRoot = path.dirname(require.resolve('@expo/vector-icons/package.json'));
const fontRoot = path.join(vectorIconsRoot, 'build', 'vendor', 'react-native-vector-icons', 'Fonts');
const destination = path.join(appRoot, 'public', 'fonts');

await mkdir(destination, { recursive: true });
for (const font of ['Feather.ttf', 'MaterialCommunityIcons.ttf']) {
  await copyFile(path.join(fontRoot, font), path.join(destination, font));
}
