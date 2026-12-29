const $=s=>document.querySelector(s),g=id=>$('#'+id).value.trim(),say=m=>$('#msg').textContent=m;
let db;
['owner','repo'].forEach(k=>$('#'+k).value=localStorage.getItem('gh_'+k)||'');$('#token').value=sessionStorage.getItem('gh_token')||'';
async function api(path,body){
 const r=await fetch(`https://api.github.com/repos/${g('owner')}/${g('repo')}/contents/${path}`,{method:body?'PUT':'GET',cache:'no-store',headers:{Authorization:'Bearer '+g('token'),Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});
 if(!r.ok)throw Error('GitHub respondió '+r.status+'. Revisá usuario, repositorio y token.');return r.json();
}
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s)));
async function read(){const j=await api('content.json');return{sha:j.sha,db:JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g,'')),c=>c.charCodeAt(0))))}}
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
const F=['title_en','title_es','section','cat','desc_en','desc_es'];
function load(id){const x=db.items.find(i=>i.id===id)||{section:'series',cat:'action',videos:[]};F.forEach(k=>$('#'+k).value=x[k]||'');$('#vids').innerHTML='';x.videos.forEach(addVideo);$('#pick').value=x.id||''}
function refresh(){
 $('#pick').innerHTML='<option value="">+ Nuevo título</option>'+db.items.map(x=>`<option value="${esc(x.id)}">${esc(x.title_en)}</option>`).join('');
 $('#sname').value=db.site.name;$('#ten').value=db.site.tag_en;$('#tes').value=db.site.tag_es;
 $('#nlist').innerHTML='';db.news.forEach((n,k)=>{const b=document.createElement('button');b.textContent='✕ '+n.text_en;b.onclick=()=>run(async()=>{await change(d=>d.news=d.news.filter(m=>m.text_en!==n.text_en));refresh()});$('#nlist').append(b)});
}
let busy=false;
async function run(fn){if(busy)return;busy=true;say('Guardando...');try{await fn();say('Listo. La web se actualiza en 1 o 2 minutos.')}catch(e){say(e.message)}busy=false}
$('#section').innerHTML=Object.entries(SECTIONS).filter(([k])=>k!=='home').map(([k,v])=>`<option value="${k}">${v[1]}</option>`).join('');
$('#cat').innerHTML=Object.entries(CATS).map(([k,v])=>`<option value="${k}">${v[1]}</option>`).join('');
$('#con').onclick=async()=>{try{db=(await read()).db;['owner','repo'].forEach(k=>localStorage.setItem('gh_'+k,g(k)));sessionStorage.setItem('gh_token',g('token'));$('#panel').hidden=false;refresh();load('');say('Conectado.')}catch(e){say(e.message)}};
$('#pick').onchange=e=>load(e.target.value);$('#addV').onclick=()=>addVideo();
$('#save').onclick=()=>run(async()=>{
 if(!g('title_en'))throw Error('Falta el título en inglés.');
 const id=$('#pick').value||'t'+Date.now(),img=await upload($('#cover'));
 const x=Object.fromEntries(F.map(k=>[k,g(k)]));x.id=id;
 x.videos=[...document.querySelectorAll('.v')].map(d=>({label:d.querySelector('.l').value.trim(),url:d.querySelector('.u').value.trim(),embed:d.querySelector('.e').value.trim()}));
 await change(d=>{const n=d.items.findIndex(i=>i.id===id);x.cover=img||d.items[n]?.cover||'';n<0?d.items.unshift(x):d.items[n]=x});refresh();load(id)});
$('#del').onclick=()=>{const id=$('#pick').value,b=$('#del');if(!id)return;if(b.textContent!=='Confirmar borrado'){b.textContent='Confirmar borrado';return}b.textContent='Borrar título';run(async()=>{await change(d=>d.items=d.items.filter(i=>i.id!==id));refresh();load('')})};
$('#saveSite').onclick=()=>run(async()=>{const h=await upload($('#hero'));await change(d=>{Object.assign(d.site,{name:g('sname'),tag_en:g('ten'),tag_es:g('tes')});if(h)d.site.hero=h});refresh()});
$('#addNews').onclick=()=>run(async()=>{if(!g('nen'))throw Error('Falta la noticia en inglés.');await change(d=>d.news.unshift({text_en:g('nen'),text_es:g('nes')}));$('#nen').value=$('#nes').value='';refresh()});
