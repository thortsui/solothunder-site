// 只有在 Cloudflare 上找不到檔案時才會跑到這裡：
// 改去原本的 GitHub Pages 拿（超過 25 MiB 的模型）。只限首頁列出的遊戲，其他一律 404。
import released from './released.json';
const ORIGIN = 'https://thortsui.github.io';
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method Not Allowed', {status: 405});
    if (!released.includes(url.pathname.split('/')[1])) return new Response('找不到這個頁面', {status: 404, headers: {'content-type': 'text/plain; charset=utf-8'}});
    const headers = new Headers();
    for (const h of ['range', 'if-none-match', 'if-modified-since', 'accept']) if (request.headers.has(h)) headers.set(h, request.headers.get(h));
    const res = await fetch(ORIGIN + url.pathname + url.search, {method: request.method, headers, redirect: 'manual'});
    const to = res.headers.get('location');
    if (!to) return res;
    const target = new URL(to, ORIGIN), h = new Headers(res.headers);   // 轉址留在自己的網域
    if (target.host === new URL(ORIGIN).host) h.set('location', target.pathname + target.search);
    return new Response(null, {status: res.status, headers: h});
  },
};
