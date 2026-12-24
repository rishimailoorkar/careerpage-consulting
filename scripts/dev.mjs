import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import esbuild from 'esbuild';
import { createHeroWrapperPlugin } from './esbuild-config.mjs';

const rootDir = process.cwd();
const port = Number(process.env.PORT) || 5173;

const ROOT_ASSETS = new Set([
  'styles.css',
  'main.js',
  'stellar-hero.mp4',
  'careerpage-logo.png',
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
};

const esbuildCtx = await esbuild.context({
  entryPoints: [path.join(rootDir, 'app.tsx')],
  bundle: true,
  define: { 'process.env.NODE_ENV': '"development"' },
  outfile: path.join(rootDir, 'main.js'),
  plugins: [createHeroWrapperPlugin(rootDir)],
});

await esbuildCtx.watch();

const tailwindCli = path.join(rootDir, 'node_modules', 'tailwindcss', 'lib', 'cli.js');
const tailwindProc = spawn(
  process.execPath,
  [tailwindCli, '-i', path.join('styles', 'pages.css'), '-o', 'styles.css', '--watch'],
  { cwd: rootDir, stdio: 'inherit', shell: false }
);

function sendFile(res, req, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const stat = fs.statSync(filePath);
  const range = req.headers.range;

  if (range && ext === '.mp4') {
    const [startRaw, endRaw] = range.replace(/bytes=/, '').split('-');
    const start = Number(startRaw) || 0;
    const end = endRaw ? Number(endRaw) : stat.size - 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': contentType,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    'Content-Length': stat.size,
    'Content-Type': contentType,
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const basename = path.posix.basename(urlPath);

  if (ROOT_ASSETS.has(basename)) {
    const rootAsset = path.join(rootDir, basename);
    if (fs.existsSync(rootAsset) && fs.statSync(rootAsset).isFile()) {
      sendFile(res, req, rootAsset);
      return;
    }
  }

  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  const targetPath = path.join(rootDir, safePath === '/' ? 'index.html' : safePath);

  if (
    targetPath.startsWith(rootDir) &&
    fs.existsSync(targetPath) &&
    fs.statSync(targetPath).isFile()
  ) {
    sendFile(res, req, targetPath);
    return;
  }

  sendFile(res, req, path.join(rootDir, 'index.html'));
});

server.listen({ port, exclusive: true }, () => {
  console.log(`Dev SPA server running at http://localhost:${port}/ (and http://127.0.0.1:${port}/)`);
});

function shutdown() {
  tailwindProc.kill();
  esbuildCtx.dispose().finally(() => {
    server.close(() => process.exit(0));
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
