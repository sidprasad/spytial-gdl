import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);

export async function buildWidget() {
  const [html, engine, app] = await Promise.all([
    readFile(new URL('./widget.html', import.meta.url), 'utf8'),
    readFile(require.resolve('spytial-core/global'), 'utf8'),
    build({
      entryPoints: [fileURLToPath(new URL('./widget.js', import.meta.url))],
      bundle: true, format: 'iife', write: false, minify: true, legalComments: 'inline',
    }),
  ]);
  const script = `${engine}\n${app.outputFiles[0].text}`.replace(/<\/script/gi, '<\\/script');
  return html.replace('<!-- WIDGET SCRIPT -->', () => `<script>\n${script}</script>`);
}
