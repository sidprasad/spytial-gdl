import { copyFile, cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { buildWidget } from './build-widget.mjs';

const appDir = dirname(fileURLToPath(import.meta.url));
const repo = dirname(appDir);
const output = join(repo, 'dist', 'spytial-plugins');
const codexMarketplace = {
  name: 'spytial-local',
  interface: { displayName: 'Spytial' },
  plugins: [{
    name: 'spytial-gdl',
    source: { source: 'local', path: './plugins/spytial-gdl' },
    policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
    category: 'Productivity',
  }],
};

const claudeMarketplace = {
  name: codexMarketplace.name,
  owner: { name: 'Siddhartha Prasad' },
  metadata: { description: 'Interactive Spytial-GDL diagrams for agent conversations' },
  plugins: [{ name: 'spytial-gdl', source: './plugins/spytial-gdl' }],
};

export async function packagePlugin(marketplaceRoot = output) {
  const root = join(marketplaceRoot, 'plugins', 'spytial-gdl');
  const serverDir = join(root, 'mcp-app');
  const skillDir = join(root, 'skills', 'spytial-gdl');
  const codexCatalog = join(marketplaceRoot, '.agents', 'plugins');
  const claudeCatalog = join(marketplaceRoot, '.claude-plugin');
  const widget = await buildWidget();
  await Promise.all([serverDir, codexCatalog, claudeCatalog].map(path => mkdir(path, { recursive: true })));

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
    cp(join(repo, 'skills', 'spytial-gdl'), skillDir, {
      recursive: true,
      filter: path => !['node_modules', 'package-lock.json'].includes(basename(path)),
    }),
    writeFile(join(serverDir, 'widget.bundle.html'), widget),
    copyFile(join(repo, 'LICENSE'), join(root, 'LICENSE')),
  ]);
  // Remove the provisional reply-only skill from older unpacked builds.
  await rm(join(root, 'skills', 'spytial-diagrams'), { recursive: true, force: true });
  await Promise.all([
    writeFile(join(codexCatalog, 'marketplace.json'), `${JSON.stringify(codexMarketplace, null, 2)}\n`),
    writeFile(join(claudeCatalog, 'marketplace.json'), `${JSON.stringify(claudeMarketplace, null, 2)}\n`),
  ]);
  return root;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await packagePlugin();
  console.log(`Spytial-GDL plugin marketplace: ${output}`);
}
