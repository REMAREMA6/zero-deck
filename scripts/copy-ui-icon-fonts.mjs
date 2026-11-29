import { copyFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appRoot = path.join(repositoryRoot, 'apps', 'web');
const appRequire = createRequire(path.join(appRoot, 'package.json'));
const vectorIconsEntry = appRequire.resolve('@expo/vector-icons');
const vectorIconsRoot = path.resolve(path.dirname(vectorIconsEntry), '..');
const fontRoot = path.join(vectorIconsRoot, 'build', 'vendor', 'react-native-vector-icons', 'Fonts');
const destination = path.join(appRoot, 'public', 'fonts');

await mkdir(destination, { recursive: true });
for (const font of ['Feather.ttf', 'MaterialCommunityIcons.ttf']) {
  await copyFile(path.join(fontRoot, font), path.join(destination, font));
}
