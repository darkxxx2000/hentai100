const $=s=>document.querySelector(s),g=id=>$('#'+id).value.trim(),say=m=>$('#msg').textContent=m;
let db;
['owner','repo'].forEach(k=>$('#'+k).value=localStorage.getItem('gh_'+k)||'');$('#token').value=sessionStorage.getItem('gh_token')||'';
async function api(path,body){
 const r=await fetch(`https://api.github.com/repos/${g('owner')}/${g('repo')}/contents/${path}`,{method:body?'PUT':'GET',cache:'no-store',headers:{Authorization:'Bearer '+g('token'),Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});
 if(!r.ok)throw Error('GitHub respondió '+r.status+'. Revisá usuario, repositorio y token.');return r.json();
}
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s)));
async function read(){const j=await api('content.json');return{sha:j.sha,db:normalize(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g,'')),c=>c.charCodeAt(0)))))}}
async function change(fn){const r=await read();fn(r.db);await api('content.json',{message:'admin update',sha:r.sha,content:b64(JSON.stringify(r.db,null,1))});db=r.db}
async function upload(input){
 const f=input.files[0];if(!f)return'';
 const bm=await createImageBitmap(f),k=Math.min(1,1600/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=bm.width*k;c.height=bm.height*k;c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
 const path=`images/${Date.now()}.jpg`;await api(path,{message:'image',content:c.toDataURL('image/jpeg',.82).split(',')[1]});input.value='';return path;
}
function addVideo(v={}){
 const d=document.createElement('div');d.className='v';
 d.innerHTML=`<input class="l" placeholder="Nombre (Episode 1, Español...)"><input class="u" placeholder="URL del video"><textarea class="e" placeholder="Código embed (opcional, si la URL no funciona)"></textarea><button>Quitar</button>`;
 d.querySelector('.l').value=v.label||'';d.querySelector('.u').value=v.url||'';d.querySelector('.e').value=v.embed||'';d.querySelector('button').onclick=()=>d.remove();$('#vids').append(d);
}
const F=['title_en','section','cat','desc_en'],S=['name','tag_en','instagram','facebook','twitter'];
const opts=(sel,l,first)=>$(sel).innerHTML=(first?`<option value="">${first}</option>`:'')+l.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');
const lines=id=>g(id).split('\n').map(l=>l.split('|').map(p=>p.trim())).filter(p=>p[0]);
function load(id){const x=db.items.find(i=>i.id===id)||{section:db.sections[0]?.id,cat:db.genres[0]?.id,videos:[]};F.forEach(k=>$('#'+k).value=x[k]||'');$('#featured').checked=!!x.featured;$('#vids').innerHTML='';x.videos.forEach(addVideo);$('#pick').value=x.id||''}
function loadShot(id){const p=db.gallery.find(p=>p.id===id);$('#gtitle').value=p?.title||'';$('#gopts').value=(p?.options||[]).map(o=>o.label+' | '+o.url).join('\n');$('#gpick').value=p?.id||''}
function refresh(){
 S.forEach(k=>$('#s_'+k).value=db.site[k]||'');
 $('#sections').value=db.sections.map(x=>x.name).join('\n');$('#genres').value=db.genres.map(x=>x.name+' | '+x.color).join('\n');
 opts('#section',db.sections);opts('#cat',db.genres);
 opts('#pick',db.items.map(x=>({id:x.id,name:x.title_en})),'Nuevo título');
 opts('#gpick',db.gallery.map(p=>({id:p.id,name:p.title||p.id})),'Nueva foto');
 $('#nlist').innerHTML='';db.news.forEach(n=>{const b=document.createElement('button');b.textContent='Borrar: '+n.text_en;b.onclick=()=>act(d=>d.news=d.news.filter(m=>m.text_en!==n.text_en));$('#nlist').append(b)});
}
let busy=false;
async function run(fn){if(busy)return;busy=true;say('Guardando...');try{await fn();say('Listo. La web se actualiza en 1 o 2 minutos.')}catch(e){say(e.message)}busy=false}
const act=fn=>run(async()=>{await change(fn);refresh();load('');loadShot('')});
/* Keeps each id when a line is renamed in place, so titles stay assigned */
function relist(old,rows,extra){const names=rows.map(r=>r[0]);return rows.map((r,i)=>{const same=old.find(o=>o.name===r[0]),pos=old[i]&&!names.includes(old[i].name)?old[i]:null;return{id:(same||pos)?.id||'x'+Date.now()+i,name:r[0],...extra(r)}})}
$('#con').onclick=async()=>{try{db=(await read()).db;['owner','repo'].forEach(k=>localStorage.setItem('gh_'+k,g(k)));sessionStorage.setItem('gh_token',g('token'));$('#panel').hidden=false;refresh();load('');loadShot('');say('Conectado.')}catch(e){say(e.message)}};
$('#pick').onchange=e=>load(e.target.value);$('#gpick').onchange=e=>loadShot(e.target.value);$('#addV').onclick=()=>addVideo();
$('#saveSite').onclick=()=>run(async()=>{const hero=await upload($('#hero'));await change(d=>{S.forEach(k=>d.site[k]=g('s_'+k));if(hero)d.site.hero=hero});refresh()});
$('#saveLists').onclick=()=>act(d=>{d.sections=relist(d.sections,lines('sections'),()=>({}));d.genres=relist(d.genres,lines('genres'),r=>({color:color(r[1])}))});
$('#save').onclick=()=>run(async()=>{if(!g('title_en'))throw Error('Falta el título.');const cover=await upload($('#cover')),id=$('#pick').value||'t'+Date.now();
 const videos=[...document.querySelectorAll('.v')].map(v=>({label:v.querySelector('.l').value.trim(),url:v.querySelector('.u').value.trim(),embed:v.querySelector('.e').value.trim()}));
 await change(d=>{let x=d.items.find(i=>i.id===id);if(!x)d.items.push(x={id,added:Date.now()});F.forEach(k=>x[k]=g(k));x.featured=$('#featured').checked;x.videos=videos;if(cover)x.cover=cover});refresh();load(id)});
$('#del').onclick=()=>{const id=$('#pick').value;if(id&&confirm('¿Eliminar este título?'))act(d=>d.items=d.items.filter(i=>i.id!==id))};
$('#gsave').onclick=()=>run(async()=>{const image=await upload($('#gimg')),id=$('#gpick').value||'g'+Date.now();if(!image&&!$('#gpick').value)throw Error('Elige una foto.');
 await change(d=>{let p=d.gallery.find(p=>p.id===id);if(!p)d.gallery.push(p={id});p.title=g('gtitle');p.options=lines('gopts').filter(r=>r[1]).map(([label,url])=>({label,url}));if(image)p.image=image});refresh();loadShot(id)});
$('#gdel').onclick=()=>{const id=$('#gpick').value;if(id&&confirm('¿Eliminar esta foto?'))act(d=>d.gallery=d.gallery.filter(p=>p.id!==id))};
$('#addNews').onclick=()=>{const text_en=g('nen');if(text_en){$('#nen').value='';act(d=>d.news.unshift({text_en}))}};
