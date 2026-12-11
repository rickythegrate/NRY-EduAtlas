'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8'
};

let port = Number(process.env.PORT || process.env.npm_config_port) || 3000;
let host = process.env.HOST || process.env.npm_config_host || '0.0.0.0';
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a === '--port' && process.argv[i + 1]) port = Number(process.argv[++i]) || port;
  else if (a.startsWith('--port=')) port = Number(a.slice(7)) || port;
  else if (/^\d{2,5}$/.test(a)) port = Number(a);
  else if (a === '--host' && process.argv[i + 1]) host = process.argv[++i];
  else if (a.startsWith('--host=')) host = a.slice(7);
}

const server = http.createServer((req, res) => {
  let urlPath = '/';
  try {
    urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end('Bad Request');
    return;
  }

  if (urlPath === '/log/manifest.json') {
    const logDir = path.join(ROOT, 'log');
    let files = [];
    if (fs.existsSync(logDir)) {
      files = fs
        .readdirSync(logDir)
        .filter((f) => f.endsWith('.json') && f !== 'manifest.json')
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    }
    res.writeHead(200, {
      'Content-Type': MIME['.json'],
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ files }));
    return;
  }

  if (urlPath === '/build.json') {
    res.writeHead(200, {
      'Content-Type': MIME['.json'],
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ sha: 'dev', time: new Date().toISOString() }));
    return;
  }

  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const resolved = path.resolve(ROOT, rel);
  if (!resolved.startsWith(ROOT + path.sep) && resolved !== ROOT) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end('Forbidden');
    return;
  }

  let filePath = resolved;
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end('Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store'
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(port, host, () => {
  console.log(`Atlas dev server escuchando en http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
});
