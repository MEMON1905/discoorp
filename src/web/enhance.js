// Small progressive-enhancement script inlined into every page. It works without React,
// so theme, favorites and recently viewed also run before hydration and in static previews.
const themeInit = `(function(){try{var t=localStorage.getItem('discoorp-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;}catch(e){}})();`;

const enhance = `(function(){
var KEY_FAV='discoorp-favorites',KEY_RECENT='discoorp-recent';
function read(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(v){return String(v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function hrefFor(id){var a=document.querySelector('[data-server-id="'+CSS.escape(id)+'"] h2 a, [data-server-id="'+CSS.escape(id)+'"] h3 a');return a?a.getAttribute('href'):'/server/'+encodeURIComponent(id)}
function syncFavButtons(){var favs=read(KEY_FAV).map(function(f){return f.id});document.querySelectorAll('[data-fav]').forEach(function(b){var on=favs.indexOf(b.dataset.fav)>-1;b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('is-on',on)})}
function renderRow(name,items){var row=document.querySelector('[data-list="'+name+'"]');if(!row)return 0;var box=row.querySelector('.personal-items');box.innerHTML=items.map(function(s){var onPage=document.querySelector('[data-server-id="'+CSS.escape(s.id)+'"] .server-avatar');var icon=onPage?onPage.outerHTML:s.icon?'<img class="server-avatar" src="'+esc(s.icon)+'" alt="" width="24" height="24">':'<span class="server-avatar">'+esc((s.name||'?').charAt(0).toUpperCase())+'</span>';return '<a class="live-item" href="'+esc(hrefFor(s.id))+'">'+icon+'<span>'+esc(s.name)+'</span></a>'}).join('');row.hidden=!items.length;return items.length}
function renderPersonal(){var wrap=document.querySelector('[data-personal]');if(!wrap)return;var n=renderRow('fav',read(KEY_FAV))+renderRow('recent',read(KEY_RECENT));wrap.hidden=!n}
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-theme-toggle]');
  if(t){var cur=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=cur;try{localStorage.setItem('discoorp-theme',cur)}catch(x){}return}
  var f=e.target.closest&&e.target.closest('[data-fav]');
  if(f){e.preventDefault();var favs=read(KEY_FAV),i=favs.findIndex(function(x){return x.id===f.dataset.fav});if(i>-1)favs.splice(i,1);else favs.unshift({id:f.dataset.fav,name:f.dataset.favName,icon:f.dataset.favIcon});write(KEY_FAV,favs.slice(0,12));syncFavButtons();renderPersonal()}
});
var viewed=document.querySelector('[data-viewed]');
if(viewed){var r=read(KEY_RECENT).filter(function(x){return x.id!==viewed.dataset.viewed});r.unshift({id:viewed.dataset.viewed,name:viewed.dataset.viewedName,icon:viewed.dataset.viewedIcon});write(KEY_RECENT,r.slice(0,8))}
// Wait for React to hydrate before touching its markup; static pages without the app bundle render at once.
function start(){syncFavButtons();renderPersonal()}
if(document.getElementById('app-data')&&!window.__discoorpHydrated)window.addEventListener('discoorp:hydrated',start,{once:true});else start();
})();`;

module.exports = { themeInit, enhance };
