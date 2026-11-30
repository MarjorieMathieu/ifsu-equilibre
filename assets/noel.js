/* IFSU studio — décor de fêtes : cristaux de neige, guirlande et petits personnages.
   Chargé par assets/site-accessibility.js du 30 novembre 2026 au 6 janvier 2027 inclus ;
   en dehors de cette période, rien n'est chargé. Pour le voir hors période : ajouter ?noel=1 à l'adresse.
   Purement décoratif : aucune interaction, masqué pour les lecteurs d'écran. */
(function () {
  'use strict';
  var DEBUT = new Date(2026, 10, 30);
  var FIN = new Date(2027, 0, 7);
  var maintenant = new Date();
  var force = /[?&]noel=1/.test(location.search);
  if (!force && !(maintenant >= DEBUT && maintenant < FIN)) return;

  var BASE = '/assets/noel/';
  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- styles ---------- */
  var css = [
    '.noel-garland{position:absolute;left:0;width:100%;height:40px;z-index:70;pointer-events:none;',
    'background:url(' + BASE + 'guirlande.webp) repeat-x left top/auto 40px;}',
    '.noel-bells{position:absolute;z-index:71;pointer-events:none;width:52px;height:auto;}',
    '.noel-nav{position:absolute;z-index:2;pointer-events:none;display:block;height:60px;width:auto;bottom:5px;}',
    '@media (max-width:640px){.noel-garland{height:32px;background-size:auto 32px}',
    '.noel-bells{width:40px}.noel-nav{height:50px}}'
  ].join('');
  var st = document.createElement('style');
  st.setAttribute('data-noel', '');
  st.textContent = css;
  document.head.appendChild(st);

  function img(nom, classe, largeur, hauteur) {
    var i = new Image();
    i.src = BASE + nom + '.webp';
    i.alt = '';
    i.setAttribute('aria-hidden', 'true');
    i.decoding = 'async';
    i.loading = 'lazy';
    if (largeur) { i.width = largeur; i.height = hauteur; }
    if (classe) i.className = classe;
    return i;
  }

  /* ---------- guirlande sous la barre de navigation (et sous le bandeau d'annonce s'il existe) ---------- */
  var nav = document.querySelector('.nav, .site-nav');
  var garland = document.createElement('div');
  garland.className = 'noel-garland';
  garland.setAttribute('aria-hidden', 'true');
  var cloches = img('cloches', 'noel-bells', 163, 154);

  function placerGuirlande() {
    var ref = document.querySelector('.marquee-bar') || nav;
    if (!ref) return;
    var r = ref.getBoundingClientRect();
    var top = Math.round(r.bottom + window.pageYOffset);
    if (nav && ref !== nav) {
      /* le bandeau est dans le flux : sa position dépend du défilement, on prend la valeur au chargement */
      top = Math.round(ref.getBoundingClientRect().bottom + window.pageYOffset);
    }
    garland.style.top = top + 'px';
    cloches.style.top = (top - 4) + 'px';
    cloches.style.left = 'clamp(.5rem,3vw,2.5rem)';
  }
  document.body.style.position = document.body.style.position || 'relative';
  document.body.appendChild(garland);

  /* les cloches ne sont posées que sur la page d'accueil, pour garder un décor sobre ailleurs */
  var accueil = /^\/(en\/)?(index\.html)?$/.test(location.pathname);
  if (accueil) document.body.appendChild(cloches);
  placerGuirlande();
  window.addEventListener('load', placerGuirlande);
  window.addEventListener('resize', placerGuirlande);

  /* ---------- un personnage par page, dans la barre de navigation, entre le logo et le menu ---------- */
  var PAR_PAGE = { index: 'lutin', yoga: 'pain-depice', meditation: 'renne', ateliers: 'cadeau', carnets: 'cloches', retraite: 'lutin' };
  var AUTRES = ['pain-depice', 'lutin', 'renne', 'cadeau'];
  var LARGEURS = { 'pain-depice': 227, lutin: 184, renne: 187, cadeau: 194, cloches: 163 };
  var HAUTEURS = { 'pain-depice': 316, lutin: 316, renne: 267, cadeau: 271, cloches: 154 };
  var page = location.pathname.replace(/^\/(en\/)?/, '').replace(/\.html$/, '').replace(/\/$/, '') || 'index';
  var perso = PAR_PAGE[page];
  if (!perso) {
    var somme = 0;
    for (var k = 0; k < page.length; k++) somme += page.charCodeAt(k);
    perso = AUTRES[somme % AUTRES.length];
  }
  var figure = null;
  if (nav) {
    figure = img(perso, 'noel-nav', LARGEURS[perso], HAUTEURS[perso]);
    figure.loading = 'eager';
    figure.style.visibility = 'hidden';
    nav.appendChild(figure);
  }

  function placerPersonnage() {
    if (!figure || !nav) return;
    var navRect = nav.getBoundingClientRect();
    var logo = nav.querySelector('.nav-logo, .site-nav-logo');
    if (!logo) return;
    var gauche = logo.getBoundingClientRect().right;
    var droite = Infinity;
    var candidats = nav.querySelectorAll('.nav-links a, .site-nav-links a, .lang-flag, .nav-burger, .site-nav-burger, .nav-reserve');
    for (var i = 0; i < candidats.length; i++) {
      var r = candidats[i].getBoundingClientRect();
      /* on ignore ce qui est caché ou déplié sous la barre (menu mobile fermé ou ouvert) */
      if (r.width > 0 && r.top < navRect.bottom - 4 && r.left > gauche) droite = Math.min(droite, r.left);
    }
    if (!isFinite(droite)) { figure.style.visibility = 'hidden'; return; }
    var largeur = figure.getBoundingClientRect().width || 40;
    var place = droite - gauche;
    if (place < largeur + 24) { figure.style.visibility = 'hidden'; return; }
    figure.style.left = Math.round(gauche - navRect.left + (place - largeur) / 2) + 'px';
    figure.style.visibility = 'visible';
  }
  placerPersonnage();
  figure && figure.addEventListener('load', placerPersonnage);
  window.addEventListener('load', placerPersonnage);
  window.addEventListener('resize', placerPersonnage);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placerPersonnage);

  /* ---------- cristaux de neige ---------- */
  if (reduit) return;
  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:80;';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var SIXIEME = Math.PI / 3;
  var w = 0, h = 0, flocons = [], raf = 0, dernier = 0;

  function creer(enHaut) {
    return {
      x: Math.random() * w,
      y: enHaut ? -16 : Math.random() * h,
      r: 5 + Math.random() * 8,
      v: 0.45 + Math.random() * 0.8,
      d: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.02,
      a: 0.6 + Math.random() * 0.35
    };
  }

  function ajuster() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var voulu = Math.max(14, Math.min(36, Math.round(w / 34)));
    while (flocons.length < voulu) flocons.push(creer(false));
    if (flocons.length > voulu) flocons.length = voulu;
    flocons.forEach(function (f) { if (f.x > w) f.x = Math.random() * w; });
  }

  function cristal(f) {
    var r = f.r, base = r * 0.55, ram = r * 0.3;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      ctx.moveTo(0, 0); ctx.lineTo(r, 0);
      ctx.moveTo(base, 0); ctx.lineTo(base + ram * Math.cos(SIXIEME), ram * Math.sin(SIXIEME));
      ctx.moveTo(base, 0); ctx.lineTo(base + ram * Math.cos(SIXIEME), -ram * Math.sin(SIXIEME));
      ctx.rotate(SIXIEME);
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = r > 9 ? 3.2 : 2.6;
    ctx.strokeStyle = 'rgba(255,255,255,' + Math.min(f.a + 0.2, 0.95) + ')';
    ctx.stroke();
    ctx.lineWidth = r > 9 ? 1.3 : 1.1;
    ctx.strokeStyle = 'rgba(94,130,155,' + f.a + ')';
    ctx.stroke();
    ctx.restore();
  }

  function dessiner(t) {
    var pas = Math.min(t - dernier || 16, 50) / 16.7;
    dernier = t;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flocons.length; i++) {
      var f = flocons[i];
      f.d += 0.012 * pas;
      f.x += Math.sin(f.d) * 0.35 * pas;
      f.y += f.v * pas;
      f.rot += f.vr * pas;
      if (f.y > h + 18) { var n = creer(true); f.x = n.x; f.y = n.y; f.r = n.r; f.v = n.v; f.a = n.a; }
      cristal(f);
    }
    raf = requestAnimationFrame(dessiner);
  }

  function demarrer() { cancelAnimationFrame(raf); dernier = 0; raf = requestAnimationFrame(dessiner); }
  ajuster();
  demarrer();
  window.addEventListener('resize', ajuster);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) cancelAnimationFrame(raf); else demarrer();
  });
})();
