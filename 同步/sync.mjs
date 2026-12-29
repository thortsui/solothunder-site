// 把首頁和所有「公開、有開 GitHub Pages」的倉庫合成一個資料夾，給 wrangler 上傳到 Cloudflare。
// 新倉庫只要公開並開了 Pages，下一次同步就會自動收進來，不用改這個檔。
// stay-on-github.json 裡的倉庫不搬，維持原本的 github.io 網址（目前沒有）。
// 用法：node 同步/sync.mjs <輸出資料夾>
//   ONLY=repo1,repo2  只處理指定倉庫（本機測試用）
//   FORCE=1           沒有變動也照樣重做
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const run = promisify(execFile);
const OWNER = 'thortsui', SITE_REPO = 'solothunder-site';
const STATE_URLS = (process.env.STATE_URLS || 'https://solothunder.com/sync-state.json').split(',');
const MAX_FILE = 25 * 1024 * 1024, MAX_FILES = 19500;   // Cloudflare 免費版：單檔 25 MiB、總數 20,000
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(process.argv[2] || 'dist');
const STAY = new Set(JSON.parse(await fs.readFile(path.join(root, '同步', 'stay-on-github.json'), 'utf8')));
const git = (args, cwd) => run('git', args, {cwd, maxBuffer: 1 << 26, env: {...process.env, GIT_LFS_SKIP_SMUDGE: '1', GIT_TERMINAL_PROMPT: '0'}});

async function output(changed) {
  if (process.env.GITHUB_OUTPUT) await fs.appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
}

async function listRepos() {
  const headers = {'user-agent': 'site-sync', accept: 'application/vnd.github+json'};
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const all = [];
  for (let page = 1; ; page++) {
    let r;
    for (let i = 0; i < 4; i++) {
      r = await fetch(`https://api.github.com/users/${OWNER}/repos?type=owner&per_page=100&page=${page}`, {headers}).catch(e => ({ok: false, status: e.message}));
      if (r.ok) break;
      await new Promise(ok => setTimeout(ok, 3000));
    }
    if (!r.ok) {   // Cloudflare 的機器和別人共用網路，GitHub 有時會拒絕；改用線上現有的清單，已上線的遊戲照樣能更新
      const live = JSON.parse(await liveState() || '{}').games;
      if (!live) throw new Error(`讀不到倉庫清單：${r.status}`);
      console.log(`GitHub 清單暫時讀不到（${r.status}），先更新已上線的遊戲；新倉庫等下一次`);
      return Object.keys(live).filter(n => !STAY.has(n)).map(name => ({name, url: `https://github.com/${OWNER}/${name}.git`}));
    }
    const list = await r.json();
    all.push(...list);
    if (list.length < 100) break;
  }
  const only = process.env.ONLY?.split(',');
  return all.filter(r => !r.private && r.has_pages && r.name !== SITE_REPO && !STAY.has(r.name) && (!only || only.includes(r.name)))
    .map(r => ({name: r.name, url: r.clone_url}));
}

// 需要先建置的專案（例如單字魂）會把成品放在 gh-pages，有就用它；沒有就用 main
async function resolve(repo) {
  const {stdout} = await git(['ls-remote', '--symref', repo.url, 'HEAD', 'refs/heads/gh-pages']);
  const main = stdout.match(/^ref: refs\/heads\/(\S+)\tHEAD$/m)?.[1], sha = ref => stdout.match(new RegExp(`^([0-9a-f]{40})\\t${ref}$`, 'm'))?.[1];
  const pages = sha('refs/heads/gh-pages'), branch = pages ? 'gh-pages' : main;
  if (!branch || !(pages || sha('HEAD'))) throw new Error(`${repo.name} 找不到可以發布的分支`);
  return {...repo, branch, sha: pages || sha('HEAD')};
}

async function liveState() {
  for (const u of STATE_URLS) {
    try {const r = await fetch(u, {cache: 'no-store'}); if (r.ok) return await r.text()} catch {}
  }
  return '';
}

// 拿掉不該公開或放不下的檔案，回傳 [檔案數, 太大的檔案]
async function clean(dir, rel = '') {
  let count = 0; const big = [];
  for (const e of await fs.readdir(dir, {withFileTypes: true})) {
    const p = path.join(dir, e.name), r = rel + e.name;
    if (e.name.startsWith('.') || e.name === 'node_modules' || e.isSymbolicLink()) {await fs.rm(p, {recursive: true, force: true}); continue}
    if (e.isDirectory()) {const [n, b] = await clean(p, r + '/'); count += n; big.push(...b); continue}
    if ((await fs.stat(p)).size > MAX_FILE) {big.push(r); await fs.rm(p); continue}
    count++;
  }
  return [count, big];
}

// 加入主畫面用：同一個網域的每支遊戲都要有自己的 id，不然手機會把它們當成同一個 App。
// 寫成 "./" 的 id 會被算成網域首頁，所以一律改成 /<倉庫名>/。只改發布的這一份，不動遊戲專案。
async function fixAppId(dir, name) {
  const html = await fs.readFile(path.join(dir, 'index.html'), 'utf8').catch(() => '');
  const href = html.match(/<link[^>]*rel=["']?manifest[^>]*>/i)?.[0].match(/href=["']?([^"'\s>]+)/i)?.[1];
  if (!href) return '沒有 manifest，加入主畫面時只會是一般捷徑';
  const file = path.resolve(dir, href.split(/[?#]/)[0]);
  if (/^[a-z]+:|^\//i.test(href) || !file.startsWith(dir + path.sep)) return `manifest 不在遊戲資料夾裡（${href}），沒有處理`;
  try {
    const m = JSON.parse((await fs.readFile(file, 'utf8')).replace(/^\uFEFF/, ''));
    m.id = `/${name}/`;
    await fs.writeFile(file, JSON.stringify(m, null, 2));
    return '';
  } catch (e) {return `manifest 讀不懂（${e.message}），沒有處理`}
}

async function pool(items, n, fn) {
  const queue = [...items], results = [];
  await Promise.all(Array.from({length: n}, async () => {while (queue.length) results.push(await fn(queue.shift()))}));
  return results;
}

const repos = (await pool(await listRepos(), 6, resolve)).sort((a, b) => a.name.localeCompare(b.name));
if (!repos.length) throw new Error('一個倉庫都沒找到，先不更新，避免把線上的遊戲清掉');
// 用內容算，不管在哪台機器、抓多少歷史紀錄，結果都一樣
const siteSha = (await git(['rev-parse', 'HEAD:網站', 'HEAD:同步', 'HEAD:wrangler.jsonc'], root)).stdout.trim().split('\n').map(s => s.slice(0, 12)).join('-');
const state = JSON.stringify({site: siteSha, games: Object.fromEntries(repos.map(r => [r.name, r.sha]))}, null, 1);
if (!process.env.FORCE && await liveState() === state) {
  console.log('沒有變動，不用更新');
  await output(false);
  process.exit(0);
}

await fs.mkdir(out, {recursive: true});
if ((await fs.readdir(out)).length) throw new Error(`輸出資料夾不是空的：${out}`);
await fs.cp(path.join(root, '網站'), out, {recursive: true});
await fs.rm(path.join(out, 'CNAME'), {force: true});
let total = (await clean(out))[0];
const taken = new Set((await fs.readdir(out)).map(n => n.toLowerCase()));

const done = await pool(repos, 4, async r => {
  if (taken.has(r.name.toLowerCase())) throw new Error(`倉庫名稱 ${r.name} 和首頁的檔案撞名`);
  const dir = path.join(out, r.name);
  await git(['clone', '--quiet', '--depth', '1', '--branch', r.branch, r.url, dir]);
  const sha = (await git(['rev-parse', 'HEAD'], dir)).stdout.trim();
  const [n, big] = await clean(dir);
  return {...r, sha, n, big, dir, note: await fixAppId(dir, r.name)};
});
// 總數超過上限時，先拿掉檔案最多的倉庫；worker.js 會改從 GitHub 讀，遊戲照樣能開
done.sort((a, b) => a.n - b.n);
for (const r of done) {
  const skip = total + r.n > MAX_FILES;
  if (skip) await fs.rm(r.dir, {recursive: true, force: true}); else total += r.n;
  console.log(`${r.name}（${r.branch} ${r.sha.slice(0, 7)}）${r.n} 個檔案${skip ? '，超過總數上限，改從 GitHub 讀' : ''}${r.big.length ? `；超過 25 MiB 改從 GitHub 讀：${r.big.join('、')}` : ''}${r.note ? `；${r.note}` : ''}`);
}
await fs.writeFile(path.join(out, 'sync-state.json'), JSON.stringify({site: siteSha, games: Object.fromEntries(done.sort((a, b) => a.name.localeCompare(b.name)).map(r => [r.name, r.sha]))}, null, 1));
console.log(`共 ${total + 1} 個檔案`);
await output(true);
