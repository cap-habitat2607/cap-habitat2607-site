// Terrains
const T=[
 ["Romans-sur-Isère","Centre-ville","2 100 m²","139 000 €","Constructible en plein centre, cadre verdoyant et calme, proche commerces, écoles, bus et gare."],
 ["Tournon-sur-Rhône","Sur les hauteurs · 15 min","650 / 1 000 m²","dès 43 000 €","Cadre calme et proche de la nature. 1 000 m² à 59 500 €."],
 ["Romans-sur-Isère","Ouest · Quartier des Ors","440 m²","70 000 €","Proche de tous les commerces. Idéal premier projet ou maison de retraite."],
 ["Saint-Christophe-et-le-Laris","20 min de Romans","567 m²","50 000 €","Terrain plat hors lotissement, parfait pour un premier achat."],
 ["Vion","Entre Sarras et Tournon","809 m²","86 000 €","Hors lotissement, vue sur les collines ardéchoises et drômoises."],
 ["Peyrins","3 min du village","1 125 m²","Prix sur demande","Environnement calme et vue dégagée."]
];
const hills=(i)=>{const h=[["#e9dcbc","#d6bf86","#C29E4E"],["#e4ddd0","#c9b896","#a8843a"],["#efe6d2","#cdb27a","#8a6d33"]][i%3];
 return `<svg viewBox="0 0 400 150" preserveAspectRatio="none"><rect width="400" height="150" fill="${h[0]}"/><circle cx="${300-i*30}" cy="50" r="22" fill="#fff" opacity=".7"/><path d="M0 95 C80 ${70+i*4} 150 100 230 80 C300 62 360 90 400 78 V150 H0Z" fill="${h[1]}"/><path d="M0 125 C100 105 200 128 300 110 C350 101 380 108 400 106 V150 H0Z" fill="${h[2]}"/></svg>`};
const tg=document.getElementById('tgrid'); if(tg) tg.innerHTML=T.map((t,i)=>`<div class="terrain reveal"><div class="top">${hills(i)}<span class="surf">${t[2]}</span></div><div class="b"><h3>${t[0]}</h3><div class="loc">${t[1]}</div><p>${t[4]}</p><div class="price">${t[3]} <small>terrain nu</small></div></div></div>`).join('');

// Partenaires
const ic={
 notaire:'<path d="M5 20h14M7 20V10m5 10V10m5 10V10M4 10h16L12 4z"/>',
 courtier:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
 diag:'<path d="M9 3h6v4l4 12H5L9 7z"/><path d="M8 13h8"/>',
 photo:'<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l2-3h4l2 3"/>',
 archi:'<path d="M12 3l3 18M12 3L9 21M7 14h10"/>',
 moe:'<path d="M3 21h18M5 21V11l7-6 7 6v10"/><path d="M10 21v-6h4v6"/>',
 cuisine:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 10h16M8 6h1M12 6h1M8 14v4"/>',
 moeuvre:'<rect x="3" y="4" width="18" height="14" rx="1"/><path d="M3 9h7v9M10 13h11M14 4v5"/><path d="M6 21h12"/>'
};
const P=[["notaire","Notaire"],["courtier","Courtier"],["diag","Diagnostiqueur"],["photo","Photographe"],["archi","Architecte"],["moe","Constructeur"],["cuisine","Cuisiniste"],["moeuvre","Maître d'œuvre"]];
const pg=document.getElementById('pgrid'); if(pg) pg.innerHTML=P.map(p=>`<div class="p"><svg viewBox="0 0 24 24">${ic[p[0]]}</svg><div>${p[1]}</div></div>`).join('');


// Adresse e-mail reconstituée au chargement : les robots qui aspirent les adresses ne la voient pas
document.querySelectorAll('a.em').forEach(a=>{const m=a.dataset.u+'@'+a.dataset.d;a.href='mailto:'+m;a.textContent=m;});
// Compteur de caractères du message
(()=>{const m=document.getElementById('f-msg'),c=document.getElementById('f-cpt');if(!m)return;
m.addEventListener('input',()=>{const n=m.value.trim().length;c.textContent=n<100?`(encore ${100-n} caractères minimum)`:'✓';c.style.color=n<100?'':'var(--gold-d)';});})();
// Formulaire : envoi vers contact.php (hébergement OVH)
const cf=document.getElementById('cform');
// Anti-robots : temps passé sur la page, mesuré ici (ne dépend pas de l'horloge du visiteur)
const ouverture=performance.now();
if(cf) cf.addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,ok=document.getElementById('cok'),b=f.querySelector('button[type=submit]');
  if(b.disabled)return; b.disabled=true; ok.style.display='none';
  const d=new FormData(f); d.append('duree',Math.round(performance.now()-ouverture));
  try{const r=await fetch(f.action,{method:'POST',body:d});const t=await r.text();
    if(!r.ok||t.trim()!=='OK')throw 0;ok.textContent='Merci, votre message est bien envoyé. Je vous réponds rapidement.';f.reset();document.getElementById('f-cpt').textContent='(100 caractères minimum)';ok.style.display='block';}
  catch(_){document.getElementById('cerr').hidden=false;}
  b.disabled=false;
});
// Les boutons « Demander une estimation », « Proposer mon bien »… présélectionnent le bon projet
document.querySelectorAll('a[data-projet]').forEach(a=>a.addEventListener('click',()=>{const p=document.getElementById('f-projet');if(p)p.value=a.dataset.projet;}));

// Avis Google : lit avis-google.php (mis à jour automatiquement depuis la fiche Google)
(async()=>{
  if(!document.getElementById('g-badge')&&!document.getElementById('g-list'))return;
  const $=id=>document.getElementById(id)||{style:{}};
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const etoiles=n=>'★'.repeat(Math.round(n))+'☆'.repeat(5-Math.round(n));
  try{
    const r=await fetch('avis-google.php',{cache:'no-store'}); const d=await r.json();
    if(d.erreur||!d.note) throw 0;
    const nt=Number(d.note).toFixed(1).replace('.',',');
    $('g-note').textContent=nt;
    $('gb-note').textContent=nt;
    $('gb-stars').textContent=etoiles(d.note);
    $('gb-txt').textContent=d.nombre+' avis Google';
    $('g-stars').textContent=etoiles(d.note);
    $('g-count').textContent=d.nombre+(d.nombre>1?' avis':' avis');
    if(d.lienFiche) $('g-fiche').href=d.lienFiche;
    $('g-list').innerHTML=(d.avis||[]).map(a=>`<div class="grev">
      <div class="who"><div class="av">${a.photo?`<img src="${esc(a.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:esc(a.auteur[0]||'G')}</div>
      <div><b>${esc(a.auteur)}</b><small>${esc(a.date)} · Google</small></div></div>
      <div class="st">${etoiles(a.note)}</div>
      <p class="cut">${esc(a.texte)}</p>${a.texte.length>320?'<button onclick="this.previousElementSibling.classList.remove(\'cut\');this.remove()">Lire la suite</button>':''}</div>`).join('');
  }catch(_){ /* aperçu ou clé absente : on affiche la note de la fiche et les liens Google */ 
    const gs=document.querySelector('.gsum'); if(gs) gs.style.display='none';
  }
})();
// Photos : ouverture en grand au clic, navigation entre les photos d'un même projet
(()=>{
  const sel='.proj img, img[data-zoom]';
  const imgs=[...document.querySelectorAll(sel)]; if(!imgs.length) return;
  const lb=document.createElement('div'); lb.className='lb'; lb.hidden=true;
  lb.setAttribute('role','dialog'); lb.setAttribute('aria-modal','true'); lb.setAttribute('aria-label','Photo agrandie');
  lb.innerHTML='<button class="lb-x" aria-label="Fermer">&times;</button><button class="lb-p" aria-label="Photo précédente">&#8249;</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-n" aria-label="Photo suivante">&#8250;</button><div class="lb-c"></div>';
  document.body.appendChild(lb);
  const im=lb.querySelector('img'), cap=lb.querySelector('figcaption'), cpt=lb.querySelector('.lb-c'), bp=lb.querySelector('.lb-p'), bn=lb.querySelector('.lb-n');
  let grp=[], i=0, last=null;
  const show=()=>{const g=grp[i]; im.src=g.currentSrc||g.src; im.alt=g.alt; cap.textContent=g.alt.replace(/^CAP HABITAT 2607\s*–\s*/,'');
    const m=grp.length>1; bp.hidden=bn.hidden=cpt.hidden=!m; cpt.textContent=(i+1)+' / '+grp.length;};
  const open=el=>{const box=el.closest('[data-gallery], article, .gallery');
    grp=box?[...box.querySelectorAll(sel)]:[el]; i=Math.max(0,grp.indexOf(el)); last=el;
    show(); lb.hidden=false; document.documentElement.style.overflow='hidden'; lb.querySelector('.lb-x').focus();};
  const close=()=>{lb.hidden=true; document.documentElement.style.overflow=''; im.removeAttribute('src'); if(last) last.focus({preventScroll:true});};
  const go=d=>{if(grp.length<2)return; i=(i+d+grp.length)%grp.length; show();};
  imgs.forEach(el=>{el.classList.add('zoomable'); el.tabIndex=0; el.setAttribute('role','button');
    el.setAttribute('aria-label','Agrandir la photo : '+(el.alt||''));
    el.addEventListener('click',()=>open(el));
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(el);}});});
  bp.onclick=e=>{e.stopPropagation();go(-1)}; bn.onclick=e=>{e.stopPropagation();go(1)};
  lb.querySelector('.lb-x').onclick=close;
  lb.addEventListener('click',e=>{if(e.target===lb||e.target.tagName==='FIGURE')close();});
  addEventListener('keydown',e=>{if(lb.hidden)return; if(e.key==='Escape')close(); else if(e.key==='ArrowLeft')go(-1); else if(e.key==='ArrowRight')go(1);});
  let x0=null; lb.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',e=>{if(x0===null)return; const dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>50)go(dx<0?1:-1); x0=null;});
})();
// Header + reveal
const hd=document.getElementById('top');
const onS=()=>hd.classList.toggle('solid',scrollY>60);onS();addEventListener('scroll',onS);
document.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',()=>document.querySelector('.menu').classList.remove('open')));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// ===== Fêtes de fin d'année =====
// Tout s'arrête automatiquement le lundi 4 janvier 2027 à 7 h (heure de Paris) : rien à retirer à la main.
(()=>{
  const FIN=Date.parse('2027-01-04T07:00:00+01:00');
  if(Date.now()>=FIN) return;

  // 1) Bandeau de fermeture en haut de page
  const nb=document.createElement('div'); nb.className='notice'; nb.setAttribute('role','status');
  nb.innerHTML='<span>❄ Fermeture de fin d\'année : <b>du mardi 22 décembre au soir au lundi 4 janvier au matin</b>. Joyeuses fêtes !</span><button aria-label="Masquer ce message">&times;</button>';
  let cache=false; try{cache=sessionStorage.getItem('notice-fetes')==='1';}catch(_){}
  if(!cache){
    document.body.prepend(nb); document.body.classList.add('has-notice');
    const ht=()=>document.documentElement.style.setProperty('--nb-h',nb.offsetHeight+'px'); ht(); addEventListener('resize',ht);
    nb.querySelector('button').onclick=()=>{nb.remove();document.body.classList.remove('has-notice');document.documentElement.style.setProperty('--nb-h','0px');try{sessionStorage.setItem('notice-fetes','1');}catch(_){}};
    setTimeout(()=>{if(nb.isConnected)nb.querySelector('button').click();},Math.min(FIN-Date.now(),2147483000));
  }

  // 2) Voile de flocons qui tombent doucement (ne gêne ni les clics ni la lecture)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv=document.createElement('canvas'); cv.className='snow'; cv.setAttribute('aria-hidden','true');
  document.body.appendChild(cv); const cx=cv.getContext('2d');
  let W,H,dpr,fl=[];
  // Flocons dessinés une fois (3 modèles de cristaux à 6 branches), puis réutilisés
  const modele=(k)=>{const S=64,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
    g.translate(S/2,S/2);g.strokeStyle='#fff';g.lineCap='round';g.shadowColor='rgba(60,55,45,.55)';g.shadowBlur=3;
    const L=26;
    for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);
      g.lineWidth=3.2;g.beginPath();g.moveTo(0,0);g.lineTo(0,-L);g.stroke();
      g.lineWidth=2.4;
      const br=k===0?[[.45,.32],[.72,.22]]:k===1?[[.35,.38],[.6,.3],[.82,.16]]:[[.55,.42]];
      for(const[p,l]of br){const y=-L*p,d=L*l;g.beginPath();g.moveTo(0,y);g.lineTo(-d*.8,y-d*.75);g.moveTo(0,y);g.lineTo(d*.8,y-d*.75);g.stroke();}
      if(k===2){g.beginPath();g.moveTo(0,-L*.2);g.lineTo(-5,-L*.32);g.lineTo(0,-L*.44);g.lineTo(5,-L*.32);g.closePath();g.stroke();}
      g.restore();}
    g.beginPath();g.arc(0,0,3,0,6.28);g.fillStyle='#fff';g.fill();return c;};
  const M=[modele(0),modele(1),modele(2)];
  const nouveau=(haut)=>({x:Math.random()*W,y:haut?-20:Math.random()*H,t:11+Math.random()*14,v:.3+Math.random()*.6,a:Math.random()*6.28,o:.7+Math.random()*.3,m:M[Math.floor(Math.random()*3)],rot:Math.random()*6.28,vr:(Math.random()-.5)*.012});
  const taille=()=>{dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.round(Math.min(80,W*H/15000)); while(fl.length<n)fl.push(nouveau(false)); fl.length=n;};
  taille(); addEventListener('resize',taille);
  let dy=0,ly=scrollY; addEventListener('scroll',()=>{dy+=(scrollY-ly)*.15;ly=scrollY;},{passive:true});
  const boucle=()=>{
    if(Date.now()>=FIN){cv.remove();return;}
    cx.setTransform(dpr,0,0,dpr,0,0); cx.clearRect(0,0,W,H); dy*=.9;
    for(const f of fl){
      f.a+=.01; f.y+=f.v-dy*f.t*.03; f.x+=Math.sin(f.a)*.35; f.rot+=f.vr;
      if(f.y>H+20)Object.assign(f,nouveau(true)); if(f.y<-24)f.y=H+18;
      if(f.x>W+20)f.x=-20; if(f.x<-20)f.x=W+20;
      const c=Math.cos(f.rot)*dpr,s=Math.sin(f.rot)*dpr;
      cx.setTransform(c,s,-s,c,f.x*dpr,f.y*dpr); cx.globalAlpha=f.o; cx.drawImage(f.m,-f.t/2,-f.t/2,f.t,f.t);
    }
    cx.globalAlpha=1;
    if(!document.hidden) requestAnimationFrame(boucle);
  };
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestAnimationFrame(boucle);});
  requestAnimationFrame(boucle);
})();

// Photo d'accueil enneigée jusqu'au 27 février 2027 inclus, retour automatique le 28 février à la photo habituelle
if(Date.now()>=Date.parse('2027-02-28T00:00:00+01:00')) document.querySelectorAll('img.land[src*="hero-hiver"]').forEach(i=>{i.src='hero.webp';if(i.alt)i.alt='Belle maison avec piscine et jardin dans la Drôme';});
