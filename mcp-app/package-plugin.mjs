import { copyFile, cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { exampleManifest } from '../scripts/example-manifest.mjs';
import { buildWidget } from './build-widget.mjs';

const appDir = dirname(fileURLToPath(import.meta.url));
const repo = dirname(appDir);
const output = join(repo, 'dist', 'spytial-plugins');
const marketplace = {
  name: 'spytial-local',
  interface: { displayName: 'Spytial' },
  plugins: [{
    name: 'spytial-gdl',
    source: { source: 'local', path: './plugins/spytial-gdl' },
    policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
    category: 'Productivity',
  }],
};

export async function packagePlugin(marketplaceRoot = output) {
  const root = join(marketplaceRoot, 'plugins', 'spytial-gdl');
  const serverDir = join(root, 'mcp-app');
  const examplesDir = join(root, 'playground', 'examples');
  const catalogDir = join(marketplaceRoot, '.agents', 'plugins');
  const [examples, widget] = await Promise.all([exampleManifest(), buildWidget()]);
  await Promise.all([serverDir, examplesDir, catalogDir].map(path => mkdir(path, { recursive: true })));

  // Keep the runtime paths used by the development server while shipping a
  // single server bundle and a prebuilt widget. The install only needs Node.
  await Promise.all([
    build({
      entryPoints: [join(appDir, 'server.mjs')],
      outfile: join(serverDir, 'server.mjs'),
      bundle: true, platform: 'node', format: 'esm', target: 'node22', minify: true, legalComments: 'inline',
      banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
    }),
    cp(join(appDir, 'plugin'), root, { recursive: true }),
    writeFile(join(serverDir, 'examples.bundle.json'), JSON.stringify(examples)),
    writeFile(join(serverDir, 'widget.bundle.html'), widget),
    copyFile(join(repo, 'LICENSE'), join(root, 'LICENSE')),
    ...examples.map(name => copyFile(join(repo, 'playground', 'examples', name), join(examplesDir, name))),
  ]);
  await writeFile(join(catalogDir, 'marketplace.json'), `${JSON.stringify(marketplace, null, 2)}\n`);
  return root;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await packagePlugin();
  console.log(`Spytial-GDL plugin marketplace: ${output}`);
}
