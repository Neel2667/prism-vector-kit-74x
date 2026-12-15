/* Standalone static deliverables HTTP server (Neat Downloader Ready).
 * Serves ./index.html at "/" and ./publish/* at "/publish/*" with full HTTP 206 Range requests,
 * Content-Length, and zero SSR build-step binary stripping.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const ROOT = process.cwd();
const PUB = path.join(ROOT, 'publish');
const PORT = parseInt(process.env.PORT || '4173', 10);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.srt': 'application/x-subrip; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

function safePath(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  if (clean === '/' || clean === '/index.html') return path.join(ROOT, 'index.html');
  if (clean.startsWith('/publish/')) {
    const rel = clean.slice('/publish/'.length);
    if (!rel || rel.includes('..') || rel.includes('\\')) return null;
    const target = path.join(PUB, rel);
    return target.startsWith(PUB) ? target : null;
  }
  return null;
}

const server = http.createServer((req, res) => {
  const fp = safePath(req.url || '/');
  if (!fp || !fs.existsSync(fp) || !fs.statSync(fp).isFile()) {
    res.writeHead(404); res.end('Not found'); return;
  }
  const st = fs.statSync(fp);
  const ext = path.extname(fp).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  const dl = new URL(req.url, 'http://localhost').searchParams.has('dl');
  const disp = dl ? `attachment; filename="${path.basename(fp)}"` : `inline; filename="${path.basename(fp)}"`;
  const range = req.headers.range;

  if (req.method === 'HEAD') {
    res.writeHead(200, { 'Content-Type': mime, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Content-Disposition': disp });
    res.end(); return;
  }
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m) {
      let start = m[1] ? parseInt(m[1], 10) : st.size - parseInt(m[2], 10);
      let end = m[1] && m[2] ? parseInt(m[2], 10) : st.size - 1;
      start = Math.max(0, start); end = Math.min(st.size - 1, end);
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); res.end(); return; }
      res.writeHead(206, {
        'Content-Type': mime,
        'Content-Length': end - start + 1,
        'Content-Range': `bytes ${start}-${end}/${st.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Disposition': disp,
      });
      fs.createReadStream(fp, { start, end }).pipe(res); return;
    }
  }
  res.writeHead(200, { 'Content-Type': mime, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Content-Disposition': disp });
  fs.createReadStream(fp).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => console.log(`Deliverables server listening on http://127.0.0.1:${PORT}/`));
