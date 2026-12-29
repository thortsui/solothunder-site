// 開啟次數和目前在線人數。全站共用一個 Durable Object（Stats），免費方案可用。
// 連著的 WebSocket ＝ 在線的人；閒置時 Cloudflare 會讓它休眠，不計費。
// 不存 IP、不用 cookie；瀏覽器給的隨機代號只跟著連線走，斷線就消失，不寫進資料庫。
// 網頁那一頭在 網站/js/stats.js。
import {DurableObject} from 'cloudflare:workers';
import released from './released.json';

const DEAD = 100000;    // 網頁每 40 秒報到一次；這麼久沒報到就當作斷線（手機斷網不會通知）
const SWEEP = 60000;    // 有人在線時，每分鐘清一次斷線的
const GATHER = 2000;    // 人數變動先集中 2 秒，再一次通知正在看官網的人

export class Stats extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS opens(page TEXT PRIMARY KEY, n INTEGER NOT NULL) WITHOUT ROWID');
    this.opens = new Map(this.sql.exec('SELECT page, n FROM opens').toArray().map(r => [r.page, r.n]));
    this.timer = 0; this.last = '';
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));   // 自動回答，不用叫醒
  }

  // 只會從下面的 stats() 進來，網址已經檢查過
  async fetch(request) {
    const url = new URL(request.url), page = pageOf(url), [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [page]);
    server.serializeAttachment({id: url.searchParams.get('id'), page, at: Date.now()});
    if (url.searchParams.get('new') === '1') this.count(page);
    if (page === 'site') server.send(this.report());   // 剛進官網的人馬上看到數字，其他人等下一次集中通知
    this.soon();
    if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(Date.now() + SWEEP);
    return new Response(null, {status: 101, webSocket: client});
  }

  count(page) {
    try {
      this.sql.exec('INSERT INTO opens(page, n) VALUES(?, 1) ON CONFLICT(page) DO UPDATE SET n = n + 1', page);
      this.opens.set(page, (this.opens.get(page) || 0) + 1);
    } catch (e) {console.error('開啟次數沒有記到', e)}   // 當天額度用完時，在線人數照常
  }

  // 還活著的連線；太久沒報到的順便切斷
  live(tag) {
    const now = Date.now();
    return this.ctx.getWebSockets(tag).filter(ws => {
      if (ws.readyState !== WebSocket.OPEN) return false;
      const seen = Math.max(ws.deserializeAttachment().at, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() || 0);
      if (now - seen <= DEAD) return true;
      try {ws.close(1001, 'timeout')} catch {}
      return false;
    });
  }

  // 同一個瀏覽器開很多分頁，只算一個人
  report() {
    const all = new Set(), games = Object.fromEntries(released.map(n => [n, new Set()]));
    for (const ws of this.live()) {
      const {id, page} = ws.deserializeAttachment();
      all.add(id); games[page.slice(5)]?.add(id);
    }
    return JSON.stringify({
      online: all.size, opens: this.opens.get('site') || 0,
      games: Object.fromEntries(released.map(n => [n, {opens: this.opens.get('game/' + n) || 0, playing: games[n].size}])),
    });
  }

  soon() {this.timer ||= setTimeout(() => {this.timer = 0; this.tell()}, GATHER)}
  tell() {
    const viewers = this.live('site');
    if (!viewers.length) return;
    const text = this.report();
    if (text === this.last) return;
    this.last = text;
    for (const ws of viewers) try {ws.send(text)} catch {}
  }

  async alarm() {
    this.tell();
    if (this.live().length) await this.ctx.storage.setAlarm(Date.now() + SWEEP);
  }
  webSocketMessage() {}   // 網頁只會送 ping，已經自動回答
  webSocketClose() {this.soon()}
  webSocketError() {this.soon()}
}

// /_stats/site 或 /_stats/game/<倉庫名>；不在發布清單的回空字串
function pageOf(url) {
  const page = url.pathname.slice('/_stats/'.length);
  return page === 'site' || page.startsWith('game/') && released.includes(page.slice(5)) ? page : '';
}

export async function stats(request, env, url) {
  const no = status => new Response(null, {status});
  if (!pageOf(url)) return no(404);
  if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket') return no(426);
  if (request.headers.get('origin') !== url.origin) return no(403);   // 只收自己網站的網頁
  if (!/^[a-z0-9]{16,40}$/.test(url.searchParams.get('id') || '')) return no(400);
  try {return await env.STATS.get(env.STATS.idFromName('all'), {locationHint: 'apac'}).fetch(request)}
  catch {return no(503)}   // 額度用完或故障：網頁會自己把數字藏起來
}
