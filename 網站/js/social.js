/* 社群連結：網址、帳號都在這裡改；順序就是畫面上由左到右的順序 */
(()=>{
'use strict';
const SOCIAL=[
  {name:'YouTube',  account:'獨雷',                    url:'https://www.youtube.com/channel/UCM-c1jcg7TzPNfhkrd5s8Qw',icon:'youtube'},
  {name:'Instagram',account:'@solothundergame',       url:'https://www.instagram.com/solothundergame/',icon:'instagram'},
  {name:'Threads',  account:'@solothundergamestudio', url:'https://www.threads.com/@solothundergamestudio',icon:'threads'},
];
const ICONS={
  youtube:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M5.5 4.6C9.6 4.2 14.4 4.2 18.5 4.6 21.4 4.9 22.5 6 22.8 8.6 23.1 10.9 23.1 13.1 22.8 15.4 22.5 18 21.4 19.1 18.5 19.4 14.4 19.8 9.6 19.8 5.5 19.4 2.6 19.1 1.5 18 1.2 15.4.9 13.1.9 10.9 1.2 8.6 1.5 6 2.6 4.9 5.5 4.6ZM9.8 8.3V15.7L16.1 12Z"/>',
  instagram:'<rect x="2.4" y="2.4" width="19.2" height="19.2" rx="5.6"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.5" cy="6.5" r="1.4" fill="currentColor" stroke="none"/>',
  threads:'<path d="M19.2 8.4C18.3 4.6 15.9 2.4 12.1 2.4 7 2.4 4.4 6 4.4 12s2.6 9.6 7.7 9.6c4.4 0 7.4-2.5 7.4-5.6 0-3.4-3-5-7-5-2.9 0-4.5 1.2-4.5 3 0 1.7 1.5 2.7 3.4 2.7 2.7 0 4.2-1.7 4.2-4.9 0-3-1.3-4.5-3.5-4.5-1.5 0-2.6.6-3.3 1.8"/>',
};
window.IG_URL=SOCIAL.find(s=>s.icon==='instagram').url; // 「遊戲作者」的留言區也用這一個（js/site.js）
document.querySelector('.social').append(...SOCIAL.map(s=>{
  const li=document.createElement('li'),a=document.createElement('a');
  a.href=s.url;a.target='_blank';a.rel='noopener';a.title=`${s.name} ${s.account}`;a.setAttribute('aria-label',`${s.name} ${s.account}（開新分頁）`);
  a.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[s.icon]}</svg>`;li.append(a);return li;
}));
})();
