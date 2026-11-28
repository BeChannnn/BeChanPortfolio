// Bước 2 đăng nhập trang /admin: GitHub trả mã về đây, đổi lấy token rồi gửi cho cửa sổ Decap CMS.
// Chỉ tài khoản trong ALLOWED_GITHUB_USERS (mặc định: BeChannnn) được vào.
export default async function handler(req, res) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const origin = `https://${host}`;
  const url = new URL(req.url, origin);
  const code = url.searchParams.get('code'), state = url.searchParams.get('state');
  const cookie = ((req.headers.cookie || '').match(/(?:^|;\s*)oauth_state=([a-f0-9]+)/) || [])[1];
  const allowed = (process.env.ALLOWED_GITHUB_USERS || 'BeChannnn').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

  let status = 'error', content = { error: 'Phiên đăng nhập không hợp lệ, hãy thử lại.' };
  try {
    if (code && state && cookie && cookie === state) {
      const r = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: process.env.OAUTH_GITHUB_CLIENT_ID, client_secret: process.env.OAUTH_GITHUB_CLIENT_SECRET, code }),
      });
      const tok = await r.json();
      if (tok.access_token) {
        const u = await fetch('https://api.github.com/user', { headers: { Authorization: `Bearer ${tok.access_token}`, 'User-Agent': 'portfolio-admin' } }).then(x => x.json());
        if (u && allowed.includes(String(u.login).toLowerCase())) { status = 'success'; content = { token: tok.access_token, provider: 'github' }; }
        else content = { error: `Tài khoản ${u && u.login} không có quyền chỉnh sửa trang này.` };
      } else content = { error: tok.error_description || tok.error || 'GitHub không trả về token.' };
    }
  } catch (e) { content = { error: 'Không kết nối được GitHub.' }; }

  const msg = JSON.stringify(`authorization:github:${status}:${JSON.stringify(content)}`).replace(/</g, '\\u003c');
  res.setHeader('Set-Cookie', 'oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(`<!doctype html><meta charset="utf-8"><title>Đang đăng nhập…</title><p style="font-family:system-ui;padding:24px">Đang đăng nhập…</p><script>
(function () {
  var origin = ${JSON.stringify(origin)};
  function receive(e) {
    if (e.origin !== origin) return;
    window.opener.postMessage(${msg}, origin);
    window.removeEventListener('message', receive);
    setTimeout(function () { window.close(); }, 400);
  }
  window.addEventListener('message', receive, false);
  if (window.opener) window.opener.postMessage('authorizing:github', origin);
})();
</script>`);
}
