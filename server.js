import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.tsx': 'text/javascript',
  '.ts': 'text/javascript',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  if (req.method === 'POST' || req.url === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      service: 'aideatext',
      version: '2.2.4',
      status: 'active',
      timestamp: new Date().toISOString()
    }));
    return;
  }

  let urlPath = req.url.split('?')[0];
  let filePath = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath);

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        const indexPath = path.join(__dirname, 'index.html');
        fs.readFile(indexPath, (err, htmlContent) => {
          if (err) { res.writeHead(500); res.end('Error'); }
          else { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(htmlContent, 'utf-8'); }
        });
      } else {
        res.writeHead(500); res.end(`Error: ${error.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`AIdeaText v2.2.4 — Escuchando en el puerto ${PORT} (Servicio: aideatext)`);
});