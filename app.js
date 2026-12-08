
const P=window.PCFG, $=id=>document.getElementById(id);
const cv=$('cv'), ctx=cv.getContext('2d',{willReadFrequently:true});
const FONTS={impact:'Impact,"Arial Narrow Bold",Haettenschweiler,sans-serif',black:'"Arial Black","Arial Bold",Arial,sans-serif',serif:'Georgia,"Times New Roman",serif',mono:'"Courier New",Courier,monospace',script:'"Brush Script MT","Segoe Script",cursive',emoji:'"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'};
const AMB={orig:null,atardecer:{m:[1.1,.94,.76],b:1.0,s:1.1,c:1.05},noche:{m:[.72,.85,1.18],b:.62,s:1.0,c:1.12},byn:{m:[1,1,1],b:1,s:0,c:1.18},neon:{m:[1.08,.88,1.2],b:.88,s:1.6,c:1.15},vintage:{m:[1.1,1.0,.8],b:1.03,s:.55,c:.92},invierno:{m:[.9,.98,1.12],b:1.05,s:.8,c:1.0}};
const FIN={brillante:{g:1.0,floor:.07},satinado:{g:.5,floor:.1},mate:{g:.12,floor:.14}};
let M=null, st={m:0,b:null,s:null,f:'brillante',a:'orig',L:[]}, sel=-1, bgc=document.createElement('canvas'), busy=false, dirty=true;
const imgs={};
function hex2rgb(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];}
function clone(o){return JSON.parse(JSON.stringify(o));}
function loadModel(i,keep){
  const m=P.models[i]; st.m=i;
  if(!keep){ st.b=null; st.s=null; st.L=clone(m.layers); sel=st.L.length?0:-1; }
  $('credit').innerHTML='Foto: <a href="'+m.page+'" target="_blank" rel="noopener nofollow">'+m.name+'</a> · '+m.author+' · '+(m.licurl?'<a href="'+m.licurl+'" target="_blank" rel="noopener nofollow">'+m.lic+'</a>':m.lic)+' · Wikimedia Commons. Modificada (color y capas).';
  const go=()=>{ const o=imgs[m.id]; cv.width=o.w; cv.height=o.h; bgc.width=o.w; bgc.height=o.h; M=o; dirty=true; refreshUI(); draw(); };
  if(imgs[m.id]) return go();
  const a=new Image(), b=new Image(); let n=0;
  const done=()=>{ if(++n<2) return;
    const w=a.naturalWidth,h=a.naturalHeight, c1=document.createElement('canvas'); c1.width=w;c1.height=h; const x1=c1.getContext('2d',{willReadFrequently:true}); x1.drawImage(a,0,0);
    const c2=document.createElement('canvas'); c2.width=w;c2.height=h; const x2=c2.getContext('2d',{willReadFrequently:true}); x2.drawImage(b,0,0);
    const src=x1.getImageData(0,0,w,h), mk=x2.getImageData(0,0,w,h), N=w*h, L=new Float32Array(N);
    const vals=[];
    for(let i=0,p=0;i<N;i++,p+=4){ L[i]=(0.299*src.data[p]+0.587*src.data[p+1]+0.114*src.data[p+2])/255; if(mk.data[p]>200 && (i&7)===0) vals.push(L[i]); }
    vals.sort((x,y)=>x-y); const ref=vals.length? vals[Math.floor(vals.length*.8)] : .5;
    const v2=[]; for(let i=0,p=0;i<N;i++,p+=4){ if(mk.data[p+1]>200 && (i&7)===0) v2.push(L[i]); } v2.sort((x,y)=>x-y);
    imgs[m.id]={w,h,src:src.data,mk:mk.data,L,ref:Math.max(ref,.12),ref2:v2.length? Math.max(v2[Math.floor(v2.length*.8)],.12):.5,img:a};
    go(); };
  a.onload=done; b.onload=done; a.src=m.photo; b.src=m.mask;
}
function recolor(){
  if(!M) return; const {w,h,src,mk,L}=M, out=ctx.createImageData(w,h), d=out.data, N=w*h;
  const c1=st.b?hex2rgb(st.b):null, c2=st.s?hex2rgb(st.s):null, fin=FIN[st.f]||FIN.brillante, amb=AMB[st.a];
  for(let i=0,p=0;i<N;i++,p+=4){
    let r=src[p],g=src[p+1],b=src[p+2];
    const a1=c1? mk[p]/255:0, a2=c2? mk[p+1]/255:0;
    if(a1>0.01||a2>0.01){
      const l=L[i];
      if(a1>0){ const q=l/M.ref, sh=fin.floor+(1-fin.floor)*Math.min(q,1.05), sp=Math.max(0,q-1)*fin.g*2.2;
        const nr=Math.min(255,(c1[0]*sh+sp)*255), ng=Math.min(255,(c1[1]*sh+sp)*255), nb=Math.min(255,(c1[2]*sh+sp)*255);
        r=r+(nr-r)*a1; g=g+(ng-g)*a1; b=b+(nb-b)*a1; }
      if(a2>0){ const q=l/M.ref2, sh=fin.floor+(1-fin.floor)*Math.min(q,1.05), sp=Math.max(0,q-1)*fin.g*2.2;
        const nr=Math.min(255,(c2[0]*sh+sp)*255), ng=Math.min(255,(c2[1]*sh+sp)*255), nb=Math.min(255,(c2[2]*sh+sp)*255);
        r=r+(nr-r)*a2; g=g+(ng-g)*a2; b=b+(nb-b)*a2; }
    }
    if(amb){ let R=r/255,G=g/255,B=b/255; R=(R-.5)*amb.c+.5; G=(G-.5)*amb.c+.5; B=(B-.5)*amb.c+.5;
      const gy=.299*R+.587*G+.114*B; R=gy+(R-gy)*amb.s; G=gy+(G-gy)*amb.s; B=gy+(B-gy)*amb.s;
      r=Math.max(0,Math.min(255,R*amb.m[0]*amb.b*255)); g=Math.max(0,Math.min(255,G*amb.m[1]*amb.b*255)); b=Math.max(0,Math.min(255,B*amb.m[2]*amb.b*255)); }
    d[p]=r; d[p+1]=g; d[p+2]=b; d[p+3]=255;
  }
  bgc.getContext('2d').putImageData(out,0,0); dirty=false;
}
function layerBox(l){
  const W=cv.width, px=l.size*W; ctx.font=(l.bold===false?'500 ':'800 ')+px+'px '+(FONTS[l.font]||FONTS.black);
  const tw=ctx.measureText(l.text||' ').width, th=px, pad=l.bg?px*.32:px*.1;
  let bw=tw+pad*2, bh=th*1.0+pad*1.0; if(l.shape==='circle'){ bw=bh=Math.max(bw,bh); }
  return {tw,th,bw,bh,px,pad};
}
function drawLayer(c,l,W,H){
  c.save(); c.translate(l.x*W,l.y*H); c.rotate((l.rot||0)*Math.PI/180);
  const px=l.size*W; c.font=(l.bold===false?'500 ':'800 ')+px+'px '+(FONTS[l.font]||FONTS.black);
  const tw=c.measureText(l.text||' ').width, pad=l.bg?px*.32:px*.1; let bw=tw+pad*2, bh=px+pad;
  if(l.shape==='circle'){ bw=bh=Math.max(bw,bh); }
  if(l.bg){ c.fillStyle=l.bg; c.beginPath();
    if(l.shape==='circle'){ c.arc(0,0,bw/2,0,7); }
    else if(l.shape==='pill'){ const r=bh/2; c.moveTo(-bw/2+r,-bh/2); c.lineTo(bw/2-r,-bh/2); c.arc(bw/2-r,0,r,-1.5708,1.5708); c.lineTo(-bw/2+r,bh/2); c.arc(-bw/2+r,0,r,1.5708,4.7124); }
    else { c.rect(-bw/2,-bh/2,bw,bh); }
    c.fill(); }
  c.textAlign='center'; c.textBaseline='middle';
  if(l.stroke){ c.lineWidth=px*.12; c.strokeStyle=l.stroke; c.lineJoin='round'; c.strokeText(l.text,0,px*.04); }
  c.fillStyle=l.color||'#fff'; c.fillText(l.text,0,px*.04);
  c.restore();
}
function draw(showSel=true){
  if(!M) return; if(dirty) recolor();
  ctx.drawImage(bgc,0,0);
  const W=cv.width,H=cv.height;
  st.L.forEach(l=>drawLayer(ctx,l,W,H));
  if(showSel && sel>=0 && st.L[sel]){ const l=st.L[sel], B=layerBox(l);
    ctx.save(); ctx.translate(l.x*W,l.y*H); ctx.rotate((l.rot||0)*Math.PI/180);
    ctx.setLineDash([W*.008,W*.006]); ctx.lineWidth=W*.0025; ctx.strokeStyle='#fff'; ctx.shadowColor='#000'; ctx.shadowBlur=3; ctx.strokeRect(-B.bw/2,-B.bh/2,B.bw,B.bh);
    ctx.setLineDash([]); ctx.fillStyle='#0b6bcb'; ctx.strokeStyle='#fff'; ctx.lineWidth=W*.003; ctx.beginPath(); ctx.arc(B.bw/2+W*.014,B.bh/2+W*.014,W*.014,0,7); ctx.fill(); ctx.stroke(); ctx.restore(); }
}
function req(){ if(busy) return; busy=true; requestAnimationFrame(()=>{busy=false; draw(); save();}); }
function save(){ try{ history.replaceState(null,'','#'+encodeURIComponent(JSON.stringify(st))); }catch(e){} }
/* ---- puntero ---- */
let drag=null;
function pt(e){ const r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*cv.width, y:(e.clientY-r.top)/r.height*cv.height}; }
function local(l,p){ const dx=p.x-l.x*cv.width, dy=p.y-l.y*cv.height, a=-(l.rot||0)*Math.PI/180; return {x:dx*Math.cos(a)-dy*Math.sin(a), y:dx*Math.sin(a)+dy*Math.cos(a), dx, dy}; }
cv.addEventListener('pointerdown',e=>{
  const p=pt(e);
  if(sel>=0&&st.L[sel]){ const l=st.L[sel], B=layerBox(l), q=local(l,p);
    if(Math.hypot(q.x-(B.bw/2+cv.width*.014),q.y-(B.bh/2+cv.width*.014))<cv.width*.024){ drag={k:'h',l,d0:Math.hypot(q.dx,q.dy),a0:Math.atan2(q.dy,q.dx),s0:l.size,r0:l.rot||0}; cv.setPointerCapture(e.pointerId); e.preventDefault(); return; } }
  for(let i=st.L.length-1;i>=0;i--){ const l=st.L[i], B=layerBox(l), q=local(l,p);
    if(Math.abs(q.x)<=B.bw/2+8&&Math.abs(q.y)<=B.bh/2+8){ sel=i; drag={k:'m',l,ox:p.x-l.x*cv.width,oy:p.y-l.y*cv.height}; cv.setPointerCapture(e.pointerId); e.preventDefault(); refreshLayerUI(); req(); return; } }
  sel=-1; refreshLayerUI(); req();
});
cv.addEventListener('pointermove',e=>{ if(!drag) return; const p=pt(e), l=drag.l;
  if(drag.k==='m'){ l.x=Math.max(0,Math.min(1,(p.x-drag.ox)/cv.width)); l.y=Math.max(0,Math.min(1,(p.y-drag.oy)/cv.height)); }
  else { const q=local({x:l.x,y:l.y,rot:0},p), d=Math.hypot(q.dx,q.dy), a=Math.atan2(q.dy,q.dx); l.size=Math.max(.01,Math.min(.4,drag.s0*d/drag.d0)); l.rot=Math.round((drag.r0+(a-drag.a0)*180/Math.PI)%360); syncLayerInputs(); }
  req(); e.preventDefault(); });
['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>{drag=null; save();}));
cv.addEventListener('wheel',e=>{ if(sel<0||!st.L[sel]) return; e.preventDefault(); const l=st.L[sel]; l.size=Math.max(.01,Math.min(.4,l.size*(e.deltaY<0?1.06:.94))); syncLayerInputs(); req(); },{passive:false});
/* ---- UI ---- */
function swatches(box,pal,key,withOrig){
  box.innerHTML='';
  if(withOrig){ const b=document.createElement('button'); b.type='button'; b.className='orig'; b.title='Color original de la foto'; b.setAttribute('aria-label','Color original'); b.dataset.k=key; b.dataset.v=''; b.onclick=()=>{st[key]=null; dirty=true; refreshUI(); req();}; box.appendChild(b); }
  pal.forEach(c=>{ const b=document.createElement('button'); b.type='button'; b.style.background=c; b.title=c; b.setAttribute('aria-label','Color '+c); b.dataset.k=key; b.dataset.v=c; b.onclick=()=>{st[key]=c; dirty=true; refreshUI(); req();}; box.appendChild(b); });
  const ci=document.createElement('input'); ci.type='color'; ci.value='#ff0044'; ci.setAttribute('aria-label','Color personalizado'); ci.oninput=()=>{st[key]=ci.value; dirty=true; refreshUI(); req();}; box.appendChild(ci);
}
function chips(box,items,get,set){ box.innerHTML=''; items.forEach(([id,lab])=>{ const b=document.createElement('button'); b.type='button'; b.textContent=lab; b.dataset.id=id; b.onclick=()=>{set(id); refreshUI(); req();}; box.appendChild(b); }); box._get=get; }
function refreshUI(){
  document.querySelectorAll('.sw button[data-k]').forEach(b=>{ const v=st[b.dataset.k]; b.classList.toggle('on',(v||'')===b.dataset.v); });
  document.querySelectorAll('.chips').forEach(c=>{ if(!c._get) return; const cur=c._get(); c.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.id===String(cur))); });
  $('secBox').style.display=P.models[st.m].sec?'':'none';
  refreshLayerUI();
}
function refreshLayerUI(){
  const box=$('layerChips'); box.innerHTML='';
  st.L.forEach((l,i)=>{ const b=document.createElement('button'); b.type='button'; b.textContent=(l.text||'·').slice(0,14); b.className=i===sel?'on':''; b.onclick=()=>{sel=i; refreshLayerUI(); req();}; box.appendChild(b); });
  const l=st.L[sel]; $('layerEd').style.display=l?'':'none'; if(l) syncLayerInputs();
}
function syncLayerInputs(){ const l=st.L[sel]; if(!l) return;
  $('lt').value=l.text; $('lc').value=l.color||'#ffffff'; $('lf').value=l.font||'black'; $('ls').value=Math.round(l.size*1000); $('lr').value=l.rot||0; $('lbOn').checked=!!l.bg; if(l.bg) $('lb').value=l.bg; $('lsh').value=l.shape||'rect'; $('lso').checked=!!l.stroke; }
function upd(fn){ const l=st.L[sel]; if(!l) return; fn(l); req(); const ch=$('layerChips').children[sel]; if(ch) ch.textContent=(l.text||'·').slice(0,14); }
$('lt').oninput=e=>upd(l=>l.text=e.target.value);
$('lc').oninput=e=>upd(l=>l.color=e.target.value);
$('lf').onchange=e=>upd(l=>l.font=e.target.value);
$('ls').oninput=e=>upd(l=>l.size=e.target.value/1000);
$('lr').oninput=e=>upd(l=>l.rot=+e.target.value);
$('lbOn').onchange=e=>upd(l=>{ l.bg=e.target.checked? $('lb').value:''; });
$('lb').oninput=e=>upd(l=>{ if(l.bg||$('lbOn').checked){ l.bg=e.target.value; $('lbOn').checked=true; } });
$('lsh').onchange=e=>upd(l=>l.shape=e.target.value);
$('lso').onchange=e=>upd(l=>l.stroke=e.target.checked?'#000000':'');
$('ldel').onclick=()=>{ if(sel<0) return; st.L.splice(sel,1); sel=st.L.length?Math.min(sel,st.L.length-1):-1; refreshLayerUI(); req(); };
function addLayer(o){ st.L.push(Object.assign({text:'TEXTO',x:.5,y:.5,size:.05,rot:0,color:'#ffffff',bg:'',shape:'rect',font:'black'},o)); sel=st.L.length-1; refreshLayerUI(); req(); }
$('addText').onclick=()=>addLayer({text:P.brands[Math.floor(Math.random()*P.brands.length)],bg:'#111111',shape:'pill',size:.05});
const emo=$('emo'); P.emojis.forEach(e=>{ const b=document.createElement('button'); b.type='button'; b.textContent=e; b.onclick=()=>addLayer({text:e,font:'emoji',size:.09,color:'#000000'}); emo.appendChild(b); });
const br=$('brands'); P.brands.forEach(t=>{ const b=document.createElement('button'); b.type='button'; b.textContent=t; b.onclick=()=>{ if(sel<0||!st.L[sel]) addLayer({text:t,bg:'#111111',shape:'pill'}); else { upd(l=>l.text=t); syncLayerInputs(); } }; br.appendChild(b); });
/* init */
chips($('models'),P.models.map((m,i)=>[i,m.name]),()=>st.m,i=>{ loadModel(+i); });
chips($('fin'),[['brillante','Brillante'],['satinado','Satinado'],['mate','Mate']],()=>st.f,v=>{st.f=v; dirty=true;});
chips($('amb'),P.ambients,()=>st.a,v=>{st.a=v; dirty=true;});
swatches($('bodyBox'),P.palette,'b',true); swatches($('secBox2'),P.palette2||P.palette,'s',true);
try{ const h=decodeURIComponent(location.hash.slice(1)); if(h.startsWith('{')){ const o=JSON.parse(h); if(o.L&&P.models[o.m]){ st=Object.assign(st,o); sel=st.L.length?0:-1; } } }catch(e){}
loadModel(st.m,st.L&&st.L.length>0&&location.hash.length>2);
function rnd(a){return a[Math.floor(Math.random()*a.length)];}
$('random').onclick=()=>{ st.b=rnd(P.palette); if(P.models[st.m].sec) st.s=rnd(P.palette2||P.palette); st.f=rnd(['brillante','satinado','mate']); st.a=rnd(P.ambients.map(a=>a[0])); dirty=true; refreshUI(); req(); window.siteTrack&&siteTrack('random'); };
$('reset').onclick=()=>{ st.b=null; st.s=null; st.a='orig'; st.f='brillante'; st.L=clone(P.models[st.m].layers); sel=st.L.length?0:-1; dirty=true; refreshUI(); req(); };
$('download').onclick=()=>{ draw(false); const bar=Math.round(cv.width*.035), c=document.createElement('canvas'); c.width=cv.width; c.height=cv.height+bar; const x=c.getContext('2d');
  x.drawImage(cv,0,0); x.fillStyle='#0f1522'; x.fillRect(0,cv.height,c.width,bar); x.fillStyle='#d5def0'; x.font=Math.round(bar*.5)+'px Arial,sans-serif'; x.textBaseline='middle';
  const m=P.models[st.m]; x.fillText('Foto: '+m.author+' · '+m.lic+' · Wikimedia Commons — editada en '+location.host+location.pathname,bar*.4,cv.height+bar/2);
  const a=document.createElement('a'); a.download=P.file+'.png'; a.href=c.toDataURL('image/png'); a.click(); draw(); window.siteTrack&&siteTrack('download'); };
$('share').onclick=async()=>{ save(); const u=location.href, txt=P.shareText;
  try{ if(navigator.share){ await navigator.share({title:document.title,text:txt,url:u}); } else { await navigator.clipboard.writeText(txt+' '+u); $('share').textContent='¡Enlace copiado!'; } }catch(e){}
  window.siteTrack&&siteTrack('share'); };
