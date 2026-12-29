// 讓每個公開、有開 GitHub Pages 的倉庫在推送或合併時通知 Cloudflare，之後就會自動更新網站。
// 新專案公開並開好 Pages 之後執行一次：node 同步/connect.mjs（可重複執行，接過的會跳過）
// 通知網址等同金鑰，不寫進檔案也不顯示：從已經接好的倉庫讀出來用；第一次才用環境變數 HOOK_URL 給。
import {execFileSync} from 'node:child_process';
const OWNER = 'thortsui', SITE_REPO = 'solothunder-site', PREFIX = 'https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/';
const api = (args, input) => JSON.parse(execFileSync('gh', ['api', ...args], {input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe']}) || 'null');

const repos = api([`users/${OWNER}/repos?type=owner&per_page=100`]).filter(r => !r.private && r.has_pages && r.name !== SITE_REPO).map(r => r.name);
const found = Object.fromEntries(repos.map(n => [n, api([`repos/${OWNER}/${n}/hooks`]).find(h => h.config.url?.startsWith(PREFIX))]));
const url = process.env.HOOK_URL?.trim() || Object.values(found).find(Boolean)?.config.url;
if (!url?.startsWith(PREFIX)) {console.error('沒有可用的通知網址：到 Cloudflare 的 solothunder-site → Settings → Builds → Deploy Hooks 複製，放進環境變數 HOOK_URL 再執行'); process.exit(1)}
for (const n of repos) {
  if (found[n]?.config.url === url) {console.log(`${n}：已經接好`); continue}
  const body = JSON.stringify({name: 'web', active: true, events: ['push'], config: {url, content_type: 'json', insecure_ssl: '0'}});
  try {
    if (found[n]) api(['-X', 'PATCH', `repos/${OWNER}/${n}/hooks/${found[n].id}`, '--input', '-'], body);
    else api(['-X', 'POST', `repos/${OWNER}/${n}/hooks`, '--input', '-'], body);
    console.log(`${n}：${found[n] ? '換成新的通知網址' : '接好了'}`);
  } catch {console.log(`${n}：失敗，請確認 gh 有登入`); process.exitCode = 1}
}
