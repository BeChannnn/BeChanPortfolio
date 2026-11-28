// Xem thử trên máy: http://localhost:5173 — tự dựng lại khi bạn lưu file.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { build } from './build.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DIST = path.join(ROOT, 'dist');
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const run = () => { try { build(); } catch (e) { console.error('✗ Lỗi khi dựng:', e.message); } };
run(); let timer;
for (const d of ['content', 'src', 'public']) fs.watch(path.join(ROOT, d), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(run, 300); });
http.createServer((req, res) => {
  let p = path.join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(DIST)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  const ok = fs.existsSync(p); if (!ok) p = path.join(DIST, '404.html');
  res.writeHead(ok ? 200 : 404, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(res);
}).listen(5173, () => console.log('Mở trình duyệt: http://localhost:5173  (Ctrl+C để dừng)'));
