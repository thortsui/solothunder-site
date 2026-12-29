// 有做出新的 dist 才發布；沒有變動就跳過，省 Cloudflare 的建置時間。
import {existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
if (!existsSync('dist/index.html')) {console.log('沒有變動，跳過發布'); process.exit(0)}
process.exit(spawnSync('npx --yes wrangler@4.177.0 deploy', {stdio: 'inherit', shell: true}).status ?? 1);
