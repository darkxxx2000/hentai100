(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>.wrap:has(#watch:not([hidden])){grid-template-columns:minmax(0,1fr)}.wrap:has(#watch:not([hidden])) aside{display:none}
.top3{display:grid;grid-template-columns:230px minmax(0,1fr) 320px;gap:26px;margin:16px 0 26px;align-items:start}.poster{aspect-ratio:2/3;border:2px solid var(--g);border-radius:10px;box-shadow:0 0 14px var(--g);background:#14173a center/cover}
.ficha{background:linear-gradient(160deg,#252b55,#12152e);border:1px solid #39427a;border-radius:10px;padding:18px;box-shadow:0 6px 0 #05060f}.ficha p{padding:7px 0;border-bottom:1px solid #39427a}
.pics{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pics>div{position:relative;aspect-ratio:1;border:1px solid #465090;border-radius:6px;overflow:hidden;cursor:pointer}.pics img,.ep img{width:100%;height:100%;object-fit:cover}
.eps{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;margin:12px 0 28px}.ep{position:relative;border:3px solid var(--l);border-radius:10px;overflow:hidden;cursor:pointer;box-shadow:0 0 10px var(--l);background:var(--p)}.ep .th{aspect-ratio:16/9;background:#05060f}.ep small{display:block;background:var(--l);color:#fff;font-weight:700;padding:3px 8px}.ep b{display:block;padding:8px}
.adm{display:none}body.editing .adm{display:block}.add{min-height:60px;display:grid!important;place-content:center;text-align:center;border:2px dashed var(--c)!important;border-radius:8px;cursor:pointer}body:not(.editing) .add{display:none!important}
#play{width:96vw;height:94vh;max-width:96vw;max-height:94vh;padding:10px}#play[open]{display:flex;flex-direction:column;gap:8px}#screen{flex:1;min-height:0;background:#000;display:grid}#screen>*{width:100%;height:100%;border:0;min-height:0}
@media(max-width:1100px){.top3{grid-template-columns:230px minmax(0,1fr)}.pics{grid-column:1/-1;max-width:420px}}@media(max-width:600px){.top3{grid-template-columns:1fr}.poster{max-width:230px}}</style>`);
document.body.insertAdjacentHTML('beforeend','<dialog id="play"><div class="row"><b id="pname"></b><button id="full">Fullscreen</button><button id="px" aria-label="Close">X</button></div><div id="screen"></div></dialog><dialog id="big"><img alt=""><div class="row"><button>X</button></div></dialog>');
const P=document.querySelector('#play'),S=document.querySelector('#screen'),B=document.querySelector('#big'),W=document.querySelector('#watch');
window.episodes=x=>x.episodes||(x.videos||[]).filter(v=>v.url||v.embed).map((v,i)=>({id:'v'+i,lang:'en',name:v.label||'Episode '+(i+1),url:v.url,embed:v.embed}));
const pen=k=>`<i class="pen adm" data-edit="${k}">Editar</i>`;
watch=it=>{
 const g=db.genres.find(g=>g.id===it.cat)||{name:''},pics=it.shots||[],eps=episodes(it);
 const info=(it.info||'').split('\n').filter(l=>l.trim()).map(l=>`<p>${esc(l)}</p>`).join('');
 const row=(lang,label,c)=>{const l=eps.filter(e=>e.lang===lang);return`<h3>${label}</h3><div class="eps">${l.map(e=>{const t=e.thumb||it.cover;return`<div class="ep" style="--l:${c}" data-play="${esc(e.id)}" tabindex="0" role="button"><small>${label}</small><div class="th">${t?`<img src="${esc(t)}" alt="">`:''}</div><b>${esc(e.name)}</b>${pen('ep:'+e.id)}</div>`}).join('')||'<p>Coming soon.</p>'}<div class="add" data-edit="new:${lang}">Agregar episodio</div></div>`};
 W.innerHTML=`<a href="#s=${esc(it.section)}">Back</a>
 <div class="top3" style="--g:${color(g.color)}"><div class="poster" ${it.cover?`style="background-image:url('${esc(it.cover)}')"`:''}></div>
 <div class="ficha"><h3>Details</h3><p>Genre: ${esc(g.name)}</p>${info}<div class="add" data-edit="ficha">Editar ficha, título y descripción</div></div>
 <div class="pics">${Array.from({length:9},(_,i)=>pics[i]?`<div data-pic="${i}" tabindex="0" role="button"><img src="${esc(pics[i])}" alt="Screenshot ${i+1}">${pen('pic:'+i)}</div>`:`<div class="add" data-edit="pic:${i}">+</div>`).join('')}</div></div>
 <h2>${esc(it.title_en)}</h2><p>${esc(it.desc_en)}</p><br>${row('en','SUB ENGLISH','#e8303f')}${row('es','SUB ESPAÑOL','#2475ff')}`;
};
const current=()=>db.items.find(x=>x.id===new URLSearchParams(location.hash.slice(1)).get('id'));
function open(e){
 const src=toPlayer(e.url)||fromEmbed(e.embed);document.querySelector('#pname').textContent=e.name;S.innerHTML='';
 if(!src)S.textContent='No video yet.';else{const v=document.createElement(src.type);
  if(src.type==='iframe'){v.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation');v.allow='fullscreen; encrypted-media; picture-in-picture';v.allowFullscreen=true}else{v.controls=true}
  if(src.src.includes('.m3u8')&&!v.canPlayType('application/vnd.apple.mpegurl')){const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js';s.onload=()=>{const h=new Hls();h.loadSource(src.src);h.attachMedia(v)};document.body.append(s)}else v.src=src.src;
  S.append(v)}
 P.showModal();
}
W.addEventListener('click',ev=>{const t=ev.target.closest('[data-play],[data-pic]');if(!t||ev.target.closest('[data-edit]'))return;
 if(t.dataset.play)open(episodes(current()).find(e=>e.id===t.dataset.play));
 else{B.querySelector('img').src=current().shots[t.dataset.pic];B.showModal()}});
W.addEventListener('keydown',e=>{if(e.key==='Enter')e.target.click()});
document.querySelector('#px').onclick=()=>P.close();P.addEventListener('close',()=>S.innerHTML='');
document.querySelector('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():P.requestFullscreen();
B.querySelector('button').onclick=()=>B.close();addEventListener('hashchange',()=>{P.close();B.close()});
})();
