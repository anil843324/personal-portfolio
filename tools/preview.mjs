import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript',
  '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png',
  '.xml':'application/xml', '.txt':'text/plain', '.woff2':'font/woff2' };
createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? 'index.html' : path.slice(1);
  const type = types[extname(file)];
  if (type && /^(fonts\/)?[\w.-]+$/.test(file)) {
    try {
      const body = await readFile('dist/' + file);
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length });
      return res.end(body);
    } catch {}
  }
  res.writeHead(404).end();
}).listen(4173, '127.0.0.1', () => console.log('Preview http://127.0.0.1:4173'));
