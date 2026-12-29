let db,lang=localStorage.getItem('lang')||'en',cat='';
const $=s=>document.querySelector(s),i=()=>lang==='es'?1:0,t=(en,es)=>i()?es:en,tx=(o,k)=>esc(o[k+'_'+lang]||o[k+'_en']);
function draw(){
 const q=new URLSearchParams(location.hash.slice(1)),sec=q.get('s')||'home',it=db.items.find(x=>x.id===q.get('id'));
 document.documentElement.lang=lang;$('#name').textContent=db.site.name;$('#tag').textContent=db.site['tag_'+lang];
 if(db.site.hero)$('.hero').style.backgroundImage=`url("${encodeURI(db.site.hero)}")`;
 $('#ageT').textContent=t('This site is for adults. Are you 18 or older?','Este sitio es para adultos. ¿Tenés 18 años o más?');$('#yes').textContent=t('Yes, enter','Sí, entrar');$('#no').textContent=t('Leave','Salir');
 $('#nav').innerHTML=Object.entries(SECTIONS).map(([k,v])=>`<a class="${k===sec?'on':''}" href="#s=${k}">${v[i()]}</a>`).join('');
 $('#news').innerHTML=`<b>${t('News','Noticias')}</b>`+db.news.slice(0,4).map(n=>`<p>${tx(n,'text')}</p>`).join('');
 $('#cats').innerHTML=`<h4>${t('Categories','Categorías')}</h4>`+[['',['All','Todas']],...Object.entries(CATS)].map(([k,v])=>`<button class="${k===cat?'on':''}" data-c="${k}">${v[i()]}</button>`).join('');
 document.querySelectorAll('[data-l]').forEach(b=>b.classList.toggle('on',b.dataset.l===lang));
 $('#list').hidden=!!it;$('#watch').hidden=!it;$('#watch').innerHTML='';
 if(it)return watch(it);
 $('#h').textContent=sec==='home'?t('Recently added','Recién agregados'):SECTIONS[sec]?.[i()];$('#q').placeholder=t('Search...','Buscar...');grid(sec);
}
function grid(sec){
 const s=$('#q').value.toLowerCase();
 const l=db.items.filter(x=>(sec==='home'||x.section===sec)&&(!cat||x.cat===cat)&&(x.title_en+' '+x.title_es).toLowerCase().includes(s));
 $('#grid').innerHTML=l.map(x=>`<a class="card" href="#s=${sec}&id=${encodeURIComponent(x.id)}">${x.cover?`<img src="${esc(x.cover)}" alt="" loading="lazy">`:'<div class="ph"></div>'}<b>${tx(x,'title')}</b><small>${CATS[x.cat]?.[i()]||''}</small></a>`).join('')||`<p>${t('Nothing here yet.','Todavía no hay nada.')}</p>`;
}
function watch(it){
 $('#watch').innerHTML=`<a href="#s=${it.section}">← ${t('Back','Volver')}</a><h2>${tx(it,'title')}</h2><div class="row" id="eps"></div><div class="row" id="srv"></div><div class="frame" id="fr"></div><p>${tx(it,'desc')}</p>`;
 const play=v=>{
  const src=[toPlayer(v.url),fromEmbed(v.embed)].filter(Boolean);
  const show=n=>{const p=src[n],fr=$('#fr');fr.innerHTML='';
   if(!p){fr.textContent=t('No video yet.','Todavía no hay video.');return}
   const e=document.createElement(p.type);
   if(p.type==='iframe'){e.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation');e.allow='fullscreen; encrypted-media; picture-in-picture'}else e.controls=true;
   if(p.src.includes('.m3u8')&&!e.canPlayType('application/vnd.apple.mpegurl')){const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js';s.onload=()=>{const h=new Hls();h.loadSource(p.src);h.attachMedia(e)};document.body.append(s)}else e.src=p.src;
   fr.append(e)};
  $('#srv').innerHTML='';if(src.length>1)src.forEach((_,n)=>{const b=document.createElement('button');b.textContent=t('Server ','Servidor ')+(n+1);b.onclick=()=>show(n);$('#srv').append(b)});
  show(0)};
 it.videos.forEach(v=>{const b=document.createElement('button');b.textContent=v.label||'▶';b.onclick=()=>play(v);$('#eps').append(b)});
 play(it.videos[0]||{});
}
document.addEventListener('click',e=>{const d=e.target.dataset;if(d.l){lang=d.l;localStorage.setItem('lang',lang);draw()}if(d.c!==undefined){cat=d.c;draw()}});
$('#q').oninput=()=>grid(new URLSearchParams(location.hash.slice(1)).get('s')||'home');
$('#age').hidden=!!localStorage.getItem('adult');$('#yes').onclick=()=>{localStorage.setItem('adult','1');$('#age').hidden=true};
fetch('content.json?t='+Date.now()).then(r=>r.json()).then(j=>{db=j;draw();onhashchange=draw});
