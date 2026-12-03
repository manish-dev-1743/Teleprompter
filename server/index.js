// Minimal production server: serves the `build` folder and /api/health.
// Usage: pnpm build && pnpm serve
const http = require('http');
const fs = require('fs');
const path = require('path');
const { handleHealth } = require('./health');

const BUILD_DIR = path.resolve(__dirname, '..', 'build');
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function sendFile(res, filePath) {
  const type = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': type });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');

  if (pathname === '/api/health') {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      return res.end();
    }
    return handleHealth(req, res);
  }

  let filePath;
  try {
    filePath = path.join(BUILD_DIR, decodeURIComponent(pathname));
  } catch {
    res.writeHead(400);
    return res.end('Bad request');
  }
  // Refuse anything that resolves outside the build folder.
  if (filePath !== BUILD_DIR && !filePath.startsWith(BUILD_DIR + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stat) => {
    if (!err && stat.isFile()) return sendFile(res, filePath);
    // Single-page app fallback.
    sendFile(res, path.join(BUILD_DIR, 'index.html'));
  });
});

server.listen(PORT, () => {
  console.log(`Teleprompter running at http://localhost:${PORT}`);
});
