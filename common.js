const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* Turns any video link into a player: {type:'iframe'|'video', src} or null */
function toPlayer(raw){
 let u;try{u=new URL(String(raw||'').trim())}catch{return null}
 if(u.protocol!=='https:'||u.host===location.host)return null;
 const h=u.hostname.replace(/^(www|m)\./,''),p=u.pathname,f=src=>({type:'iframe',src});let m;
 if(/\.(mp4|webm|ogg|m3u8)$/i.test(p))return{type:'video',src:u.href};
 if(h==='youtu.be')return f('https://www.youtube-nocookie.com/embed/'+p.slice(1));
 if(h==='youtube.com'&&(m=u.searchParams.get('v')||(p.match(/\/(?:shorts|live|embed)\/([\w-]+)/)||[])[1]))return f('https://www.youtube-nocookie.com/embed/'+m);
 if(h==='vimeo.com'&&(m=p.match(/^\/(\d+)(?:\/(\w+))?/)))return f('https://player.vimeo.com/video/'+m[1]+(m[2]?'?h='+m[2]:''));
 if((h==='dailymotion.com'&&(m=p.match(/\/video\/(\w+)/)))||(h==='dai.ly'&&(m=p.match(/\/(\w+)/))))return f('https://www.dailymotion.com/embed/video/'+m[1]);
 if(h==='ok.ru'&&(m=p.match(/\/video\/(\d+)/)))return f('https://ok.ru/videoembed/'+m[1]);
 if(h==='drive.google.com'&&(m=p.match(/\/d\/([\w-]+)/)))return f(`https://drive.google.com/file/d/${m[1]}/preview`);
 if(h==='archive.org'&&(m=p.match(/\/(?:details|embed)\/(.+)/)))return f('https://archive.org/embed/'+m[1]);
 if(h==='streamable.com')return f('https://streamable.com/e/'+p.split('/').pop());
 if(h==='facebook.com'||h==='fb.watch')return f('https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(u.href));
 if(h==='bilibili.com'&&(m=p.match(/\/video\/(BV\w+)/)))return f('https://player.bilibili.com/player.html?bvid='+m[1]);
 if((h==='vk.com'||h==='vkvideo.ru')&&(m=p.match(/video(-?\d+)_(\d+)/)))return f(`https://vk.com/video_ext.php?oid=${m[1]}&id=${m[2]}`);
 return f(u.href);
}
/* Only the iframe address is taken from the pasted code; scripts are ignored */
function fromEmbed(code){const m=/<iframe[^>]*\ssrc=["']([^"']+)/i.exec(code||'');if(!m)return null;let s=m[1].replace(/&amp;/g,'&');if(s.startsWith('//'))s='https:'+s;try{const u=new URL(s);return u.protocol==='https:'&&u.host!==location.host?{type:'iframe',src:u.href}:null}catch{return null}}

const link=u=>/^(https:\/\/|#)/.test(u||'')?esc(u):'';
const color=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#a7adba';
/* Fills in anything missing, so an older content.json still works */
function normalize(d){
 const base={sections:[['series','Series'],['movies','Movies'],['shorts','Shorts'],['specials','Specials'],['soon','Coming Soon']].map(([id,name])=>({id,name})),
 genres:[['isekai','Isekai','#ffc83d'],['tentacle','Tentacle','#39e75f'],['milfs','MILFs','#b45cff'],['orcs','Orcs','#2f7bff'],['various','Various','#a7adba']].map(([id,name,color])=>({id,name,color})),news:[],gallery:[],items:[]};
 for(const k in base)d[k]=d[k]||base[k];return d;
}
