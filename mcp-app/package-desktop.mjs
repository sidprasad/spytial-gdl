import { execFile } from 'node:child_process';
import { copyFile, cp, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { packagePlugin } from './package-plugin.mjs';

const run = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, '..', 'dist');

export async function packageDesktop(output = dist) {
  const staging = await mkdtemp(join(tmpdir(), 'spytial-desktop-'));
  try {
    const codex = join(staging, 'spytial-codex');
    const claude = join(staging, 'spytial-claude');
    const plugin = await packagePlugin(codex);

    await mkdir(claude);
    await Promise.all([
      ...['mcp-app', 'playground', 'LICENSE'].map(path => cp(join(plugin, path), join(claude, path), { recursive: true })),
      copyFile(join(here, 'claude', 'manifest.json'), join(claude, 'manifest.json')),
    ]);

    const codexArchive = join(staging, 'spytial-codex.zip');
    const claudeBundle = join(staging, 'spytial-gdl.mcpb');
    await Promise.all([
      run('zip', ['-qr', codexArchive, 'spytial-codex'], { cwd: staging }),
      run('zip', ['-qr', claudeBundle, '.'], { cwd: claude }),
    ]);

    const archives = {
      codex: join(output, 'spytial-codex.zip'),
      claude: join(output, 'spytial-gdl.mcpb'),
    };
    await mkdir(output, { recursive: true });
    await Promise.all([
      copyFile(codexArchive, archives.codex),
      copyFile(claudeBundle, archives.claude),
    ]);
    return archives;
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const archives = await packageDesktop();
  console.log(archives.codex);
  console.log(archives.claude);
}
