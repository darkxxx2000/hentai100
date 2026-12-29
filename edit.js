(()=>{
const owner=localStorage.getItem('gh_owner'),repo=localStorage.getItem('gh_repo');
if(!owner&&!location.search.includes('admin'))return; /* visitors never see the button */
let on=false,dirty=false,sha='';
document.head.insertAdjacentHTML('beforeend',`<style>#eb{position:fixed;right:14px;bottom:14px;left:14px;z-index:8;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;pointer-events:none}#eb>*{pointer-events:auto}#eb .main{background:#0d6b8a;border-color:var(--c)}.pen{position:absolute;top:6px;right:6px;z-index:2;background:#000c;border:1px solid var(--c);border-radius:6px;padding:4px 9px;color:#fff;cursor:pointer}.shots button{position:relative}body.editing{padding-bottom:140px}#ed{width:min(520px,94vw);max-height:90vh;text-align:left}#ed label{display:grid;gap:4px;margin:8px 0}#ed textarea{min-height:90px}</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="eb"></div><dialog id="ed"></dialog>');
const bar=document.querySelector('#eb'),dlg=document.querySelector('#ed');

function form(title,fields,done,remove){
 dlg.innerHTML=`<h3>${title}</h3>`+fields.map(([k,label,val,type,list])=>`<label>${label}${
  type==='area'?`<textarea name="${k}">${esc(val)}</textarea>`:
  type==='list'?`<select name="${k}">${list.map(o=>`<option value="${esc(o.id)}" ${o.id===val?'selected':''}>${esc(o.name)}</option>`).join('')}</select>`:
  type==='check'?`<input type="checkbox" name="${k}" ${val?'checked':''}>`:
  type==='file'?`<input type="file" name="${k}" accept="image/*">`:
  `<input name="${k}" type="${type||'text'}" value="${esc(val)}">`}</label>`).join('')+
  `<div class="row"><button data-a="ok">Aceptar</button>${remove?'<button data-a="del">Eliminar</button>':''}<button data-a="no">Cancelar</button></div>`;
 dlg.onclick=async e=>{const a=e.target.dataset.a;if(!a)return;
  if(a==='no')return dlg.close();
  if(a==='del'){if(!confirm('¿Eliminar?'))return;remove()}
  else{const v={};for(const el of dlg.querySelectorAll('[name]'))v[el.name]=el.type==='checkbox'?el.checked:el.type==='file'?await shrink(el.files[0]):el.value.trim();
   if(done(v)===false)return}
  dlg.close();if(on){dirty=true;draw()}};
 dlg.showModal();
}
async function shrink(f){
 if(!f)return'';const bm=await createImageBitmap(f),k=Math.min(1,1600/Math.max(bm.width,bm.height)),c=document.createElement('canvas');
 c.width=bm.width*k;c.height=bm.height*k;c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82);
}
const rows=t=>t.split('\n').map(l=>l.split('|').map(p=>p.trim())).filter(p=>p[0]);
function relist(old,list,extra){const names=list.map(r=>r[0]);return list.map((r,i)=>{const same=old.find(o=>o.name===r[0]),pos=old[i]&&!names.includes(old[i].name)?old[i]:null;return{id:(same||pos)?.id||'x'+Date.now()+i,name:r[0],...extra(r)}})}

function editItem(id){
 const x=db.items.find(i=>i.id===id),y=x||{section:db.sections[0]?.id,cat:db.genres[0]?.id,videos:[]};
 form(x?'Editar título':'Nuevo título',[['title_en','Título (en inglés)',y.title_en||''],['section','Sección',y.section,'list',db.sections],['cat','Género',y.cat,'list',db.genres],['desc_en','Descripción (en inglés)',y.desc_en||'','area'],['featured','Mostrar en Featured',y.featured,'check'],['cover','Cambiar portada (vertical)','','file']],
  v=>{if(!v.title_en){alert('Falta el título.');return false}
   const t=x||{id:'t'+Date.now(),added:Date.now(),videos:[]};if(!x)db.items.push(t);
   const {cover,...rest}=v;Object.assign(t,rest);if(cover)t.cover=cover},
  x&&(()=>{db.items=db.items.filter(i=>i!==x);location.hash='s=home'}));
}
function editShot(i){
 const p=db.gallery[i];
 form(p?'Editar foto':'Nueva foto',[['title','Título',p?.title||''],['image','Foto','','file'],['options','Opciones, una por línea: Texto | #s=series o https://...',(p?.options||[]).map(o=>o.label+' | '+o.url).join('\n'),'area']],
  v=>{if(!p&&!v.image){alert('Elige una foto.');return false}
   const t=p||{id:'g'+Date.now()};if(!p)db.gallery.push(t);t.title=v.title;if(v.image)t.image=v.image;
   t.options=rows(v.options).filter(r=>r[1]).map(([label,url])=>({label,url}))},
  p&&(()=>db.gallery.splice(i,1)));
}
function editDetail(key){
 const x=db.items.find(i=>i.id===new URLSearchParams(location.hash.slice(1)).get('id')),[kind,val]=key.split(':');
 if(kind==='ficha')return form('Ficha',[['title_en','Título',x.title_en],['info','Ficha técnica, un dato por línea',x.info||'Studio: \nYear: \nEpisodes: \nStatus: ','area'],['desc_en','Descripción (en inglés)',x.desc_en||'','area']],v=>{Object.assign(x,v)});
 if(kind==='pic'){const i=+val,has=x.shots?.[i];return form('Imagen de la galería',[['img','Imagen','','file']],v=>{if(!v.img)return;x.shots=x.shots||[];if(has)x.shots[i]=v.img;else x.shots.push(v.img)},has&&(()=>x.shots.splice(i,1)))}
 const list=episodes(x),ep=kind==='ep'?list.find(e=>e.id===val):null;
 form(ep?'Editar episodio':'Nuevo episodio',[['name','Nombre del episodio',ep?.name||''],['lang','Hilera',ep?.lang||val,'list',[{id:'en',name:'Sub English'},{id:'es',name:'Sub Español'}]],['url','URL del video',ep?.url||''],['embed','Código embed (opcional)',ep?.embed||'','area'],['thumb','Imagen del episodio','','file']],
  v=>{if(!v.name){alert('Falta el nombre.');return false}const {thumb,...r}=v,t=ep||{id:'e'+Date.now()};if(!ep)list.push(t);Object.assign(t,r);if(thumb)t.thumb=thumb;x.episodes=list},
  ep&&(()=>{x.episodes=list.filter(e=>e!==ep)}));
}
const tools={
 'Nuevo título':()=>editItem(),
 'Nueva foto':()=>editShot(-1),
 'Secciones':()=>form('Secciones (una por línea)',[['l','Renombra, agrega o borra líneas',db.sections.map(s=>s.name).join('\n'),'area']],v=>{db.sections=relist(db.sections,rows(v.l),()=>({}))}),
 'Géneros':()=>form('Géneros',[['l','Nombre | color (#rrggbb)',db.genres.map(g=>g.name+' | '+g.color).join('\n'),'area']],v=>{db.genres=relist(db.genres,rows(v.l),r=>({color:color(r[1])}))}),
 'Noticias':()=>form('Noticias',[['l','Una por línea, en inglés',db.news.map(n=>n.text_en).join('\n'),'area']],v=>{db.news=v.l.split('\n').filter(l=>l.trim()).map(text_en=>({text_en}))}),
 'Sitio y redes':()=>{const s=db.site;form('Sitio y redes',[['name','Título grande',s.name],['tag_en','Frase',s.tag_en],['hero','Imagen de cabecera','','file'],['instagram','Instagram',s.instagram||''],['facebook','Facebook',s.facebook||''],['twitter','Twitter / X',s.twitter||'']],v=>{const {hero,...r}=v;Object.assign(s,r);if(hero)s.hero=hero})},
 'Guardar cambios':save
};

async function api(path,body){
 const r=await fetch(`https://api.github.com/repos/${localStorage.getItem('gh_owner')}/${localStorage.getItem('gh_repo')}/contents/${path}`,{method:body?'PUT':'GET',cache:'no-store',headers:{Authorization:'Bearer '+sessionStorage.getItem('gh_token'),Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});
 if(!r.ok)throw Error(r.status===409?'El contenido cambió en otra ventana. Sal del modo edición y vuelve a entrar.':'GitHub respondió '+r.status+'. Revisa tus datos y el token.');
 return r.json();
}
const b64=s=>{let o='';for(const b of new TextEncoder().encode(s))o+=String.fromCharCode(b);return btoa(o)};
let busy=false;
async function save(){
 if(busy)return;busy=true;document.body.style.cursor='wait';
 try{
  let n=0;const up=async(o,k)=>{if(o[k]?.startsWith('data:')){const path=`images/${Date.now()}-${n++}.jpg`;await api(path,{message:'image',content:o[k].split(',')[1]});o[k]=path}};
  const copy=structuredClone(db);
  await up(copy.site,'hero');for(const x of copy.items){await up(x,'cover');for(const e of x.episodes||[])await up(e,'thumb');for(let i=0;i<(x.shots||[]).length;i++)await up(x.shots,i)}for(const p of copy.gallery)await up(p,'image');
  const r=await api('content.json',{message:'admin edit',sha,content:b64(JSON.stringify(copy,null,1))});
  sha=r.content.sha;dirty=false;db=copy;draw();
  alert('Guardado. La web pública se actualiza en 1 o 2 minutos.');
 }catch(e){alert(e.message)}
 busy=false;document.body.style.cursor='';
}

function login(){
 form('Entrar como admin',[['o','Usuario de GitHub',localStorage.getItem('gh_owner')||''],['r','Repositorio',localStorage.getItem('gh_repo')||''],['t','Token','','password']],
  v=>{localStorage.setItem('gh_owner',v.o);localStorage.setItem('gh_repo',v.r);sessionStorage.setItem('gh_token',v.t);setTimeout(toggle)});
}
async function toggle(){
 if(on){if(dirty&&!confirm('Hay cambios sin guardar. ¿Salir y descartarlos?'))return;on=false;if(dirty){dirty=false;return location.reload()}draw();return}
 if(!sessionStorage.getItem('gh_token'))return login();
 try{const j=await api('content.json');sha=j.sha;db=normalize(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g,'')),c=>c.charCodeAt(0)))));on=true;dirty=false;draw()}
 catch(e){sessionStorage.removeItem('gh_token');alert(e.message)}
}
function button(text,fn,main){const b=document.createElement('button');b.textContent=text;b.onclick=fn;if(main)b.className='main';bar.append(b)}
function decorate(){
 bar.innerHTML='';document.body.classList.toggle('editing',on);
 if(on){
  Object.entries(tools).forEach(([t,fn])=>button(t,fn,t==='Guardar cambios'));
  document.querySelectorAll('.card,.shots [data-shot]').forEach(el=>el.insertAdjacentHTML('beforeend','<i class="pen">Editar</i>'));
 }
 button(on?'Salir de Admin edit':'Admin edit',toggle,true);
}
document.addEventListener('click',e=>{
 const d=e.target.closest('[data-edit]');if(d&&on){e.preventDefault();e.stopPropagation();return editDetail(d.dataset.edit)}
 if(!e.target.classList.contains('pen'))return;e.preventDefault();e.stopPropagation();
 const el=e.target.parentElement;
 if(el.dataset.shot)editShot(+el.dataset.shot);else editItem(new URLSearchParams(el.getAttribute('href').slice(1)).get('id'));
},true);
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});
const original=draw;
draw=()=>{if(!db)return;original();decorate()};
document.querySelector('#q').oninput=draw;
const wait=setInterval(()=>{if(db){clearInterval(wait);decorate()}},100);
})();
