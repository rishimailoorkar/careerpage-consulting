import path from 'node:path';
import { execFileSync } from 'node:child_process';
import esbuild from 'esbuild';
import { createHeroWrapperPlugin } from './esbuild-config.mjs';

const rootDir = process.cwd();

await esbuild.build({
  entryPoints: [path.join(rootDir, 'app.tsx')],
  bundle: true,
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: path.join(rootDir, 'main.js'),
  plugins: [createHeroWrapperPlugin(rootDir)],
});

const tailwindCli = path.join(rootDir, 'node_modules', 'tailwindcss', 'lib', 'cli.js');
execFileSync(
  process.execPath,
  [tailwindCli, '-i', path.join('styles', 'pages.css'), '-o', 'styles.css', '--minify'],
  { cwd: rootDir, stdio: 'inherit' }
);
