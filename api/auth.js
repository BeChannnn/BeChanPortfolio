// Bước 1 đăng nhập trang /admin: chuyển sang GitHub để bạn đồng ý cho Decap CMS sửa repo.
// Cần biến môi trường trên Vercel: OAUTH_GITHUB_CLIENT_ID (và OAUTH_GITHUB_CLIENT_SECRET cho bước 2).
import crypto from 'node:crypto';

export default function handler(req, res) {
  const id = process.env.OAUTH_GITHUB_CLIENT_ID;
  if (!id) {
    res.status(500).setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Chưa cấu hình OAUTH_GITHUB_CLIENT_ID trên Vercel.');
    return;
  }
  const state = crypto.randomBytes(16).toString('hex');
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const params = new URLSearchParams({
    client_id: id,
    redirect_uri: `https://${host}/api/callback`,
    scope: 'public_repo,read:user',
    state,
  });
  res.setHeader('Set-Cookie', `oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  res.statusCode = 302;
  res.setHeader('Location', `https://github.com/login/oauth/authorize?${params}`);
  res.end();
}
