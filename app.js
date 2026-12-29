let db,cat='',shot=0;
const $=s=>document.querySelector(s);
const newest=l=>[...l].sort((a,b)=>(b.added||0)-(a.added||0));
function card(x){
 const g=db.genres.find(g=>g.id===x.cat)||{name:'',color:''};
 return `<a class="card" style="--g:${color(g.color)}" href="#id=${encodeURIComponent(x.id)}">${x.cover?`<img src="${esc(x.cover)}" alt="" loading="lazy">`:''}<span><b>${esc(x.title_en)}</b><small>${esc(g.name)}</small></span></a>`;
}
const cards=l=>l.map(card).join('')||'<p>Nothing here yet.</p>';
function draw(){
 const q=new URLSearchParams(location.hash.slice(1)),it=db.items.find(x=>x.id===q.get('id')),sec=it?it.section:q.get('s')||'home',s=db.site;
 $('#name').textContent=document.title=s.name;$('#tag').textContent=s.tag_en;
 if(s.hero)$('.hero').style.backgroundImage=`url("${encodeURI(s.hero)}")`;
 $('#nav').innerHTML=[{id:'home',name:'Home'},...db.sections].map(x=>`<a class="${x.id===sec?'on':''}" href="#s=${esc(x.id)}">${esc(x.name)}</a>`).join('');
 $('#cats').innerHTML='<h3>Genres</h3>'+[{id:'',name:'All',color:'#6fe3ff'},...db.genres].map(g=>`<button style="--g:${color(g.color)}" class="${g.id===cat?'on':''}" data-c="${esc(g.id)}">${esc(g.name)}</button>`).join('');
 $('#news').innerHTML='<h3>News</h3>'+db.news.slice(0,4).map(n=>`<p>${esc(n.text_en)}</p>`).join('');
 const term=$('#q').value.toLowerCase(),home=sec==='home'&&!cat&&!term&&!it;
 $('#home').hidden=!home;$('#list').hidden=home||!!it;$('#watch').hidden=!it;$('#watch').innerHTML='';
 if(it)return watch(it);
 if(home){
  $('#recent').innerHTML=cards(newest(db.items).slice(0,10));
  $('#featured').innerHTML=cards(newest(db.items.filter(x=>x.featured)).slice(0,10));
  $('#shots').innerHTML=db.gallery.map((p,i)=>`<button data-shot="${i}"><img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy"></button>`).join('')||'<p>Photos coming soon.</p>';
 }else{
  $('#h').textContent=db.sections.find(x=>x.id===sec)?.name||'Browse';
  $('#grid').innerHTML=cards(newest(db.items).filter(x=>(sec==='home'||x.section===sec)&&(!cat||x.cat===cat)&&x.title_en.toLowerCase().includes(term)));
 }
 $('#social').innerHTML=['instagram','facebook','twitter'].map(k=>`<a ${link(s[k])?`href="${link(s[k])}" target="_blank" rel="noopener"`:''}>${k==='twitter'?'Twitter / X':k[0].toUpperCase()+k.slice(1)}</a>`).join('');
}
function zoom(i){
 const n=db.gallery.length;shot=(i+n)%n;const p=db.gallery[shot];
 $('#zimg').src=p.image;$('#zimg').alt=p.title||'';$('#ztitle').textContent=p.title||'';
 $('#zopts').innerHTML=(p.options||[]).filter(o=>link(o.url)).map(o=>`<a class="btn" href="${link(o.url)}">${esc(o.label)}</a>`).join('');
 if(!$('#zoom').open)$('#zoom').showModal();
}
function watch(it){
 $('#watch').innerHTML=`<a href="#s=${esc(it.section)}">Back</a><h2>${esc(it.title_en)}</h2><div class="row" id="eps"></div><div class="row" id="srv"></div><div class="frame" id="fr"></div><p>${esc(it.desc_en)}</p>`;
 const play=v=>{
  const src=[toPlayer(v.url),fromEmbed(v.embed)].filter(Boolean);
  const show=n=>{const p=src[n],fr=$('#fr');fr.innerHTML='';
   if(!p){fr.textContent='No video yet.';return}
   const e=document.createElement(p.type);
   if(p.type==='iframe'){e.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation');e.allow='fullscreen; encrypted-media; picture-in-picture'}else e.controls=true;
   if(p.src.includes('.m3u8')&&!e.canPlayType('application/vnd.apple.mpegurl')){const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js';s.onload=()=>{const h=new Hls();h.loadSource(p.src);h.attachMedia(e)};document.body.append(s)}else e.src=p.src;
   fr.append(e)};
  $('#srv').innerHTML='';if(src.length>1)src.forEach((_,n)=>{const b=document.createElement('button');b.textContent='Server '+(n+1);b.onclick=()=>show(n);$('#srv').append(b)});
  show(0)};
 it.videos.forEach(v=>{const b=document.createElement('button');b.textContent=v.label||'▶';b.onclick=()=>play(v);$('#eps').append(b)});
 play(it.videos[0]||{});
}
document.addEventListener('click',e=>{
 const d=e.target.closest('[data-c],[data-shot]');
 if(d?.dataset.shot)zoom(+d.dataset.shot);
 else if(d){cat=d.dataset.c;if(location.hash.includes('id='))location.hash='s=home';draw()}
 if(e.target.closest('#zopts a,#zclose'))$('#zoom').close();
});
$('#prev').onclick=()=>zoom(shot-1);$('#next').onclick=()=>zoom(shot+1);
$('#q').oninput=draw;onhashchange=()=>{draw();scrollTo(0,0)};
if(!localStorage.getItem('adult'))$('#age').hidden=false;
$('#yes').onclick=()=>{localStorage.setItem('adult','1');$('#age').hidden=true};
fetch('content.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{db=normalize(d);draw()}).catch(()=>$('#name').textContent='Could not load content.json');
