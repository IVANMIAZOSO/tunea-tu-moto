
/* Monetización y analítica: todo se activa SOLO si se rellena config.js */
(function(){
  var C = window.SITE_CONFIG || {};
  function track(name){ try{ if(window.goatcounter && window.goatcounter.count){ window.goatcounter.count({path:name,title:name,event:true}); } }catch(e){} }
  window.siteTrack = track;
  // Contador de visitas gratuito sin cuenta (abacus.jasoncameron.dev). Lectura: /get/<ns>/<key>
  if(C.counter && C.counter.key && !/^(localhost|127\.)/.test(location.hostname)){
    var ck='cnt-'+C.counter.key, now=Date.now(), last=+(sessionStorage.getItem(ck)||0);
    var verb = (now-last>30*60*1000) ? 'hit' : 'get';
    fetch('https://abacus.jasoncameron.dev/'+verb+'/'+C.counter.ns+'/'+C.counter.key).then(function(r){return r.json();}).then(function(d){
      if(verb==='hit') sessionStorage.setItem(ck,String(now));
      var el=document.getElementById('visit-count');
      if(el && d && d.value>=100){ el.textContent='👀 '+d.value.toLocaleString('es-ES')+' visitas'; el.classList.remove('hidden'); }
    }).catch(function(){});
  }
  // Analítica GoatCounter (gratis, sin cookies)
  if(C.goatcounter){
    var s=document.createElement('script'); s.async=true; s.src='https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter','https://'+C.goatcounter+'.goatcounter.com/count');
    document.head.appendChild(s);
  }
  // Publicidad display (AdSense u otra red). Sin cliente configurado, los huecos quedan ocultos.
  if(C.adsenseClient){
    var a=document.createElement('script'); a.async=true; a.crossOrigin='anonymous';
    a.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(C.adsenseClient);
    document.head.appendChild(a);
    document.querySelectorAll('.ad-slot').forEach(function(el){
      var ins=document.createElement('ins'); ins.className='adsbygoogle'; ins.style.display='block';
      ins.setAttribute('data-ad-client',C.adsenseClient); ins.setAttribute('data-ad-format','auto'); ins.setAttribute('data-full-width-responsive','true');
      if(el.dataset.slot && C.adsenseSlots && C.adsenseSlots[el.dataset.slot]) ins.setAttribute('data-ad-slot',C.adsenseSlots[el.dataset.slot]);
      el.appendChild(ins); try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}
    });
  }
  // Enlaces de afiliado: data-aff="clave" toma la URL de config.js; si no hay URL, se ocultan.
  var anyAff=false;
  document.querySelectorAll('[data-aff]').forEach(function(el){
    var url=(C.affiliateLinks||{})[el.dataset.aff];
    if(url){ el.href=url; el.rel='sponsored nofollow noopener'; el.target='_blank'; anyAff=true; el.addEventListener('click',function(){track('aff-'+el.dataset.aff);}); }
    else { var li=el.closest('li')||el; li.classList.add('hidden'); }
  });
  document.querySelectorAll('[data-aff-block]').forEach(function(b){ if(!anyAff) b.classList.add('hidden'); });
  // Amazon: añade la etiqueta de afiliado a los enlaces data-amazon="búsqueda"
  document.querySelectorAll('[data-amazon]').forEach(function(el){
    var u='https://www.amazon.es/s?k='+encodeURIComponent(el.dataset.amazon);
    if(C.amazonTag){ u+='&tag='+encodeURIComponent(C.amazonTag); el.rel='sponsored nofollow noopener'; }
    else { el.rel='nofollow noopener'; }
    el.href=u; el.target='_blank'; el.addEventListener('click',function(){track('amazon-'+el.dataset.amazon);});
  });
  document.querySelectorAll('[data-amazon-disclosure]').forEach(function(d){ if(!C.amazonTag) d.classList.add('hidden'); });
  // Formulario de contacto/leads: solo visible si hay endpoint (p.ej. FormSubmit o Formspree gratis)
  document.querySelectorAll('form[data-lead]').forEach(function(f){
    var box=f.closest('[data-lead-box]')||f;
    if(!C.formEndpoint){ box.classList.add('hidden'); return; }
    f.action=C.formEndpoint; f.method='POST';
    var next=document.createElement('input'); next.type='hidden'; next.name='_next'; next.value=location.href.split('#')[0]+'#gracias'; f.appendChild(next);
    var subj=document.createElement('input'); subj.type='hidden'; subj.name='_subject'; subj.value='Nuevo contacto desde '+document.title; f.appendChild(subj);
    var hp=document.createElement('input'); hp.type='text'; hp.name='_honey'; hp.style.display='none'; f.appendChild(hp);
    f.addEventListener('submit',function(){track('lead-submit');});
  });
  if(location.hash==='#gracias'){ var g=document.getElementById('gracias'); if(g) g.classList.remove('hidden'); }
})();
