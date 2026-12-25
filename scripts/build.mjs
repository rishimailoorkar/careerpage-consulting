import fs from 'node:fs';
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

const distDir = path.join(rootDir, 'dist');
const STATIC_ASSETS = [
  'index.html',
  'main.js',
  'styles.css',
  'stellar-hero.mp4',
  'careerpage-logo.png',
];

if (fs.existsSync(distDir)) {
  for (const entry of fs.readdirSync(distDir)) {
    fs.rmSync(path.join(distDir, entry), { recursive: true, force: true });
  }
}
fs.mkdirSync(distDir, { recursive: true });
for (const file of STATIC_ASSETS) {
  fs.copyFileSync(path.join(rootDir, file), path.join(distDir, file));
}
fs.cpSync(path.join(rootDir, 'assets'), path.join(distDir, 'assets'), { recursive: true });
