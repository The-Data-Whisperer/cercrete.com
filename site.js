(function(){
  'use strict';
  var hdr=document.getElementById('hdr');
  function onS(){ if(hdr) hdr.classList.toggle('scrolled', window.scrollY>8); }
  window.addEventListener('scroll',onS,{passive:true}); onS();

  var b=document.getElementById('menuBtn'), m=document.getElementById('mnav');
  if(b&&m){
    var set=function(o){ m.classList.toggle('open',o); b.setAttribute('aria-expanded',o); document.body.style.overflow=o?'hidden':''; };
    b.addEventListener('click',function(){ set(!m.classList.contains('open')); });
    m.addEventListener('click',function(e){ if(e.target.closest('a')) set(false); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') set(false); });
    window.addEventListener('resize',function(){ if(window.innerWidth>1060) set(false); });
  }

  // reveal
  var els=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }); },{threshold:.08,rootMargin:'0px 0px -30px 0px'});
    els.forEach(function(el){ io.observe(el); });
  } else els.forEach(function(el){ el.classList.add('in'); });

  // slideshows
  document.querySelectorAll('[data-slides]').forEach(function(root){
    var s=[].slice.call(root.querySelectorAll('.s')), dots=root.parentNode.querySelector('.slides-dots'), cnt=root.parentNode.querySelector('[data-count]'), cap=root.parentNode.querySelector('.slides-bar [data-cap]');
    var i=0, t;
    if(dots){ s.forEach(function(_,k){ var d=document.createElement('button'); d.setAttribute('aria-label','Slide '+(k+1)); d.addEventListener('click',function(){go(k,true);}); dots.appendChild(d); }); }
    function go(n,man){ i=(n+s.length)%s.length; s.forEach(function(x,k){ x.classList.toggle('on',k===i); if(k===i){ var im=x.querySelector('img'); if(im&&im.dataset.src){ im.src=im.dataset.src; delete im.dataset.src; } var nx=s[(i+1)%s.length].querySelector('img'); if(nx&&nx.dataset.src){ nx.src=nx.dataset.src; delete nx.dataset.src; } } });
      if(dots) [].forEach.call(dots.children,function(d,k){ d.classList.toggle('on',k===i); });
      if(cnt) cnt.textContent=String(i+1).padStart(2,'0')+' / '+String(s.length).padStart(2,'0');
      if(cap) cap.textContent=s[i].getAttribute('data-cap')||'';
      if(man){ clearInterval(t); t=setInterval(function(){go(i+1);},root.dataset.slides|0||5200); } }
    go(0); if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches) t=setInterval(function(){go(i+1);},root.dataset.slides|0||5200);
  });

  // tabs
  document.querySelectorAll('[data-tabs]').forEach(function(root){
    var btns=root.querySelectorAll('[data-tab]'), panels=root.querySelectorAll('.tab-panel');
    btns.forEach(function(bn){ bn.addEventListener('click',function(){
      btns.forEach(function(x){x.classList.toggle('on',x===bn);}); panels.forEach(function(p){p.classList.toggle('on',p.id===bn.dataset.tab);});
      window.dispatchEvent(new Event('tabchange'));
    }); });
  });

  // sub-nav scrollspy
  var sn=document.querySelectorAll('.subnav a[href^="#"]');
  if(sn.length&&'IntersectionObserver' in window){
    var map={}; sn.forEach(function(a){ var t=document.querySelector(a.getAttribute('href')); if(t) map[t.id]=a; });
    var so=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ sn.forEach(function(a){a.classList.remove('on');}); if(map[e.target.id]) map[e.target.id].classList.add('on'); } }); },{rootMargin:'-30% 0px -60% 0px'});
    Object.keys(map).forEach(function(id){ so.observe(document.getElementById(id)); });
  }
})();

/* Visit context (session only): where the visitor came from, for the contact form. No cookies. */
(function(){
  try{
    var k='cgs_visit', v=JSON.parse(sessionStorage.getItem(k)||'null'), q=new URLSearchParams(location.search);
    if(!v){ v={landing:location.pathname, ref:document.referrer||'direct', t:new Date().toISOString(), pages:[]};
      ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'].forEach(function(p){ if(q.get(p)) v[p]=q.get(p); }); }
    if(v.pages.length<30) v.pages.push(location.pathname.replace(/^\//,'')||'index.html');
    sessionStorage.setItem(k,JSON.stringify(v));
  }catch(e){}
})();

/* Label AI-generated / rendered visuals as illustrative */
(function(){
  var L=['nuclear-containment','offshore-wind','industrial-facility','nuclear-pour','hero-nuclear-pour','lab-testing'];
  document.querySelectorAll('img').forEach(function(im){
    var s=(im.getAttribute('src')||''); if(!L.some(function(n){return s.indexOf(n+'.')>-1;})) return;
    var p=im.closest('figure,.ph,.mk-img')||im.parentElement; if(!p||p.querySelector('.ill')) return;
    if(getComputedStyle(p).position==='static') p.style.position='relative';
    var b=document.createElement('span'); b.className='ill'; b.textContent='Illustrative'; p.appendChild(b);
  });
})();
