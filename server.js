const http = require('http');
const port = Number(process.env.PORT || 3000);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function info(req) {
  const fwd = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(fwd) ? fwd[0] : fwd || '').split(',')[0].trim() || req.socket.remoteAddress || '';
  return { ip, forwardedFor: fwd || null, remoteAddress: req.socket.remoteAddress || null, host: req.headers.host || null, userAgent: req.headers['user-agent'] || null, time: new Date().toISOString() };
}
http.createServer((req, res) => {
  const data = info(req);
  if (req.url === '/api/ip' || req.url === '/health') {
    res.writeHead(200, {'Content-Type':'application/json; charset=utf-8'});
    res.end(JSON.stringify({ok:true, ...data}, null, 2));
    return;
  }
  res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
  res.end(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>IP 查询演示</title><style>body{font-family:system-ui,sans-serif;margin:40px;line-height:1.6;color:#111}code{background:#f3f4f6;padding:2px 6px;border-radius:6px}.card{max-width:720px;border:1px solid #e5e7eb;border-radius:16px;padding:24px}h1{margin-top:0}.ip{font-size:32px;font-weight:700}</style></head><body><main class="card"><h1>IP 查询演示</h1><p>DeployVera 免费版演示页已运行，端口 ${port}。</p><p>您的 IP：<span class="ip">${esc(data.ip)}</span></p><p>X-Forwarded-For：<code>${esc(data.forwardedFor || '-')}</code></p><p>Remote Address：<code>${esc(data.remoteAddress || '-')}</code></p><p>Host：<code>${esc(data.host || '-')}</code></p><p>时间：<code>${esc(data.time)}</code></p><p><a href="/api/ip">/api/ip JSON</a></p></main></body></html>`);
}).listen(port, '0.0.0.0', () => console.log(`listening on ${port}`));
