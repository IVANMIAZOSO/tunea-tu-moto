
const S=window.CFG; const $=id=>document.getElementById(id);
const svg=document.querySelector('#stage svg');
let st={};
S.options.forEach(o=>{ st[o.id]= o.type==='variant'? o.choices[0][0] : (o.type==='text'? (o.def||'') : o.palette[0]); });
try{ const h=decodeURIComponent(location.hash.slice(1)); if(h.startsWith('{')) Object.assign(st,JSON.parse(h)); }catch(e){}
function apply(){
  S.options.forEach(o=>{
    const v=st[o.id];
    if(o.type==='color') svg.querySelectorAll('[data-part~="'+o.id+'"]').forEach(el=>{ if(el.dataset.stroke!==undefined) el.setAttribute('stroke',v); else el.setAttribute('fill',v); });
    if(o.type==='variant') svg.querySelectorAll('[data-g="'+o.id+'"]').forEach(el=>{ el.style.display = (el.dataset.v===v)?'':'none'; });
    if(o.type==='text') svg.querySelectorAll('[data-text="'+o.id+'"]').forEach(el=>{ el.textContent=v; });
  });
  document.querySelectorAll('[data-opt]').forEach(b=>b.classList.toggle('on', st[b.dataset.opt]===b.dataset.val));
  const sc=$('score'); if(sc){ const n=Object.keys(st).reduce((a,k)=>a+String(st[k]).length*7+k.length,0)%41+60; sc.textContent=S.scoreLabel+': '+n+'/100 '+(n>90?'🔥 Leyenda':n>80?'😎 Brutal':n>70?'👍 Con estilo':'🙂 Clásico'); }
  history.replaceState(null,'','#'+encodeURIComponent(JSON.stringify(st)));
}
function build(){
  const box=$('controls');
  S.options.forEach(o=>{
    const d=document.createElement('div'); d.className='opt'; d.innerHTML='<h3>'+o.label+'</h3>';
    if(o.type==='color'){ const w=document.createElement('div'); w.className='sw';
      o.palette.forEach(c=>{ const b=document.createElement('button'); b.type='button'; b.style.background=c.startsWith('url(')?'linear-gradient(90deg,#f0c,#33f,#0fc)':c; b.title=c; b.dataset.opt=o.id; b.dataset.val=c; b.setAttribute('aria-label',o.label+' '+c); b.onclick=()=>{st[o.id]=c;apply();}; w.appendChild(b); });
      const ci=document.createElement('input'); ci.type='color'; ci.value=/^#[0-9a-f]{6}$/i.test(o.palette[0])?o.palette[0]:'#ff0000'; ci.setAttribute('aria-label',o.label+' personalizado'); ci.oninput=()=>{st[o.id]=ci.value;apply();}; w.appendChild(ci); d.appendChild(w); }
    if(o.type==='variant'){ const w=document.createElement('div'); w.className='chips';
      o.choices.forEach(([id,lab])=>{ const b=document.createElement('button'); b.type='button'; b.textContent=lab; b.dataset.opt=o.id; b.dataset.val=id; b.onclick=()=>{st[o.id]=id;apply();}; w.appendChild(b); }); d.appendChild(w); }
    if(o.type==='text'){ const i=document.createElement('input'); i.maxLength=o.max||10; i.value=st[o.id]; i.setAttribute('aria-label',o.label); i.oninput=()=>{st[o.id]=i.value;apply();}; d.appendChild(i); }
    box.appendChild(d);
  });
}
function rnd(a){return a[Math.floor(Math.random()*a.length)];}
$('random').onclick=()=>{ S.options.forEach(o=>{ if(o.type==='color') st[o.id]=rnd(o.palette); if(o.type==='variant') st[o.id]=rnd(o.choices)[0]; }); apply(); window.siteTrack&&siteTrack('random'); };
$('download').onclick=()=>{
  const clone=svg.cloneNode(true); clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const vb=svg.viewBox.baseVal, W=1200, H=Math.round(1200*vb.height/vb.width);
  const t=document.createElementNS('http://www.w3.org/2000/svg','text'); t.setAttribute('x',vb.x+vb.width-6); t.setAttribute('y',vb.y+vb.height-6); t.setAttribute('text-anchor','end'); t.setAttribute('font-size',vb.width/40); t.setAttribute('fill','#667'); t.setAttribute('font-family','Arial,sans-serif'); t.textContent=location.host+location.pathname; clone.appendChild(t);
  const data='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone));
  const img=new Image(); img.onload=()=>{ const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.drawImage(img,0,0,W,H);
    const a=document.createElement('a'); a.download=S.file+'.png'; a.href=c.toDataURL('image/png'); a.click(); }; img.src=data; window.siteTrack&&siteTrack('download'); };
$('share').onclick=async()=>{ const u=location.href; const txt=S.shareText;
  try{ if(navigator.share){ await navigator.share({title:document.title,text:txt,url:u}); } else { await navigator.clipboard.writeText(txt+' '+u); $('share').textContent='¡Enlace copiado!'; } }catch(e){}
  window.siteTrack&&siteTrack('share'); };
build(); apply();
