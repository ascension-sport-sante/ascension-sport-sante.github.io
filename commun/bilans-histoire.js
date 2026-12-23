/* Bilans de l'accueil (ordinateur, 1200 px et plus) : « l'histoire en accéléré ». Pour chaque exemple fictif, ses 3 bilans
   se posent l'un sur l'autre (au départ, à 6 semaines, à la fin), la frise avance, le chiffre monte.
   Valeurs intermédiaires lues sur les bilans à 6 semaines. Pause : survol, clavier, bouton, hors écran, onglet caché,
   fenêtre ouverte. Mouvement réduit : pas de défilement automatique, les 3 bilans sont posés. Français et anglais. */
(function () {
  if (!matchMedia('(min-width:1200px)').matches) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, EN = /^en/i.test(document.documentElement.lang || '');
  var TX = EN ? { grp: 'Sample assessments', ex: 'Example: ', pause: 'Pause the examples', rep: 'Resume the examples' }
              : { grp: 'Exemples de bilan', ex: 'Exemple de ', pause: 'Mettre en pause le défilement des exemples', rep: 'Reprendre le défilement des exemples' };
  var MI = { odette: 5, thomas: 2280, julien: 234, lina: 5 };            // valeur du bilan à 6 semaines
  var ETAPES = EN ? [['at the start', 'Sept 7'], ['at 6 weeks', 'Oct 18'], ['at the end', 'Nov 29']]
                  : [['au départ', '7 sept.'], ['à 6 semaines', '18 oct.'], ['à la fin', '29 nov.']];
  var PAGES = ['1-bilan-initial', '2-six-semaines', '3-bilan-final'];
  var T_POSE = [250, 3700, 7150], T_FIN = 13200, T_SORTIE = 650;
  var X = 'html:is(#_a #_b #_c #_d #_e #_f,html) #bilan-accueil.bb2 ';
  var css = ''
    + X + '.bh-sel,' + X + '.bh-sel-l{visibility:hidden!important;pointer-events:none!important}'
    + X + '.bh-doc{visibility:hidden!important}'
    + X + '.bh-go:not(.bb2-voir){display:none!important}'
    + X + '.bh-pan:not(.bb-on){pointer-events:none!important}'
    /* espace resserré : la ligne « Choisissez… » est masquée, on remonte les prénoms et on rapproche le titre */
    + X + '.sec-head{transform:translateY(24px)!important}'
    + X + '.bh-sel{transform:translateY(-24px)!important}'
    + X + '.bh-par{transform:translateY(-14px)!important}'
    + X + '.bh-n{transform:translateY(-6px)!important}'
    + X + '.bh-pan:not(.bb-on) :is(.bh-par,.bh-txt){opacity:0!important;visibility:hidden!important;transition:opacity .7s ease,visibility 0s linear .7s!important}'
    + X + '.bh-pan.bb-on :is(.bh-par,.bh-txt){opacity:1!important;visibility:visible!important;transition:opacity .9s ease!important}'
    + X + '.bh-pan .bh-chif :is(.bh-d,.bh-fl){transition:opacity .6s ease,max-width .6s ease}'
    + X + '.bh-pan.bb-e0 .bh-chif :is(.bh-d,.bh-fl){opacity:0!important}'
    + X + '.bb2-voir{cursor:pointer}'
    + '.bb-ind{position:absolute;z-index:7;display:flex;align-items:center;justify-content:center;gap:clamp(22px,2.6vw,40px)}'
    + '.bb-i{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:9px;width:clamp(104px,9vw,140px);padding:6px 0;border-radius:6px}'
    + '.bb-i:focus-visible,.bb-pp:focus-visible,.bb2-voir:focus-visible{outline:3px solid #8b2a1c;outline-offset:3px}'
    + '.bb-nm{font:700 clamp(21px,1.75vw,26px)/1 "Cormorant Garamond",Georgia,serif;color:#24180a;opacity:.5;transition:opacity .6s}'
    + '.bb-i.on .bb-nm,.bb-i:hover .bb-nm{opacity:1}'
    + '.bb-tr{display:block;width:100%;height:3px;border-radius:2px;background:rgba(48,37,28,.2);overflow:hidden}'
    + '.bb-fl{display:block;height:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#a97c33,#c9a056 55%,#e9cf8f)}'
    + '.bb-pp{all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(48,37,28,.35);color:#24180a;margin-left:4px;transition:background .3s}'
    + '.bb-pp:hover{background:rgba(48,37,28,.08)}.bb-pp svg{width:13px;height:13px;fill:currentColor}'
    /* la pile de feuilles */
    + '.bb2-sc{position:absolute;z-index:5;cursor:zoom-in}'
    + '.bb2-f{position:absolute;inset:4% 6%;border-radius:7px;background:#fbf8f2 top center/100% auto no-repeat;box-shadow:0 2px 3px rgba(40,25,10,.18),0 10px 22px rgba(40,25,10,.22);opacity:0;transform:translate(var(--x),calc(var(--y) - 70px)) rotate(calc(var(--r) - 7deg)) scale(1.07);transition:opacity .5s ease,transform 1.25s cubic-bezier(.2,.75,.25,1),box-shadow 1.25s ease,filter 1s ease}'
    + '.bb2-f.pose{opacity:1;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1)}'
    + '.bb2-f.dessous{filter:brightness(.94) saturate(.9)}'
    + '.bb2-f.part{opacity:0!important;transform:translate(var(--x),calc(var(--y) - 30px)) rotate(var(--r)) scale(.98)!important;transition:opacity .55s ease,transform .6s ease!important}'
    + 'html:is(#_a #_b #_c #_d #_e #_f,html) .bb2-sc .bb2-ex{color:#24180a!important;background:#fff!important;opacity:1!important}'
    + '.bb2-ex{position:absolute;z-index:9;left:3%;top:1%;padding:5px 12px;border-radius:999px;background:#fff;color:#24180a;font:700 14px/1.2 "Atkinson Hyperlegible Next","Source Sans 3",system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.18)}'
    /* la frise */
    + '.bb2-fr{position:absolute;z-index:6;display:grid;grid-template-columns:repeat(3,1fr);font:600 14px/1.25 "Atkinson Hyperlegible Next","Source Sans 3",system-ui,sans-serif;color:#30251c}'
    + '.bb2-fr::before,.bb2-fr::after{content:"";position:absolute;top:6px;left:16.66%;height:2px;border-radius:2px}'
    + '.bb2-fr::before{right:16.66%;background:rgba(48,37,28,.22)}'
    + '.bb2-fr::after{width:calc(66.66% * var(--p,0));background:linear-gradient(90deg,#a97c33,#e2b964);transition:width 1.2s cubic-bezier(.4,0,.2,1)}'
    + '.bb2-et{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;opacity:.45;transition:opacity .6s}'
    + '.bb2-et::before{content:"";width:14px;height:14px;border-radius:50%;margin-bottom:5px;background:#e9dcc3;border:2px solid rgba(48,37,28,.35);box-sizing:border-box;transition:background .5s,border-color .5s,box-shadow .5s}'
    + '.bb2-et.on{opacity:1}.bb2-et.on::before{background:#c9a056;border-color:#8a6424;box-shadow:0 0 0 5px rgba(201,160,86,.25)}'
    + '.bb2-et small{font-weight:400;font-size:13px;opacity:.85}'
    + 'html:not(.peint-jour) .bb-nm,html:not(.peint-jour) .bb-pp{color:#f5ebdd}'
    + 'html:not(.peint-jour) .bb-tr{background:rgba(245,235,221,.22)}'
    + 'html:not(.peint-jour) .bb-fl{background:linear-gradient(90deg,#b8893f,#f0c987)}'
    + 'html:not(.peint-jour) .bb-pp{border-color:rgba(245,235,221,.4)}html:not(.peint-jour) .bb-pp:hover{background:rgba(245,235,221,.1)}'
    + 'html:not(.peint-jour) :is(.bb-i,.bb-pp,.bb2-voir):focus-visible{outline-color:#f0c987}'
    + 'html:not(.peint-jour) .bb2-f{background-color:#14213a;box-shadow:0 2px 3px rgba(0,0,0,.35),0 12px 26px rgba(0,0,0,.45)}'
    + 'html:not(.peint-jour) .bb2-fr{color:#f5ebdd}html:not(.peint-jour) .bb2-fr::before{background:rgba(245,235,221,.25)}'
    + 'html:not(.peint-jour) .bb2-fr::after{background:linear-gradient(90deg,#b8893f,#f0c987)}'
    + 'html:not(.peint-jour) .bb2-et::before{background:#22304d;border-color:rgba(245,235,221,.45)}'
    + 'html:not(.peint-jour) .bb2-et.on::before{background:#f0c987;border-color:#f7e2b5;box-shadow:0 0 0 5px rgba(240,201,135,.22)}';

  function init() {
    var s = document.getElementById('bilan-accueil');
    if (!s || s.dataset.bb || !document.documentElement.classList.contains('ant')) return;
    var pans = [].slice.call(s.querySelectorAll('.bh-pan')), sel = s.querySelector('.bh-sel');
    if (pans.length < 2 || !sel) return;
    s.dataset.bb = '2'; s.classList.add('bb2');
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    if (getComputedStyle(s).position === 'static') s.style.position = 'relative';
    function k() { var r = s.getBoundingClientRect(); return r.width / (s.offsetWidth || r.width) || 1; }
    var gens = pans.map(function (p) {
      var b = p.querySelector('.bh-doc-b'), im = p.querySelector('.bh-doc-b img'), src = im ? (im.currentSrc || im.src) : '';
      var slug = (src.match(/bilans\/(.+?)-vignette/) || [])[1] || '', nom = (b && b.dataset.bilan) || '';
      var f = p.querySelector('.bh-f'), d = p.querySelector('.bh-d');
      return { p: p, b: b, nom: nom, prenom: ((p.querySelector('.bh-who') || {}).textContent || '').replace(/^.*:\s*/, '').trim(), slug: slug,
        v: [parseInt(d && d.textContent, 10), MI[nom], parseInt(f && f.textContent, 10)], f: f, fin: f ? f.textContent : '' };
    });
    function nuit() { return !document.documentElement.classList.contains('peint-jour'); }
    function pages(g) { return PAGES.map(function (n) { return '/sys/bilans/' + g.slug + '-' + n + (nuit() ? '-nuit' : '') + '-1.webp'; }); }
    var charges = {};
    function precharger(g) { pages(g).forEach(function (u) { if (!charges[u]) { var i = new Image(); i.decoding = 'async'; i.src = u; charges[u] = i; } }); }
    pans.forEach(function (p, i) { p.hidden = false; p.classList.toggle('bb-on', i === 0); });
    /* indicateur */
    var ind = document.createElement('div'); ind.className = 'bb-ind'; ind.setAttribute('role', 'group'); ind.setAttribute('aria-label', TX.grp);
    var btns = gens.map(function (g, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'bb-i' + (i === 0 ? ' on' : '');
      b.setAttribute('aria-label', TX.ex + g.prenom); b.innerHTML = '<span class="bb-nm">' + g.prenom + '</span><span class="bb-tr"><i class="bb-fl"></i></span>';
      b.addEventListener('click', function () { demarrer(i); }); ind.appendChild(b); return b;
    });
    var pp = document.createElement('button'); pp.type = 'button'; pp.className = 'bb-pp'; ind.appendChild(pp); s.appendChild(ind);
    var P = { survol: false, clavier: false, main: RM, hors: true, cache: false };
    function majPP() { pp.setAttribute('aria-label', P.main ? TX.rep : TX.pause); pp.innerHTML = P.main ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1.2v9.6L10.6 6z"/></svg>' : '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1h3v10H2zM7 1h3v10H7z"/></svg>'; }
    pp.addEventListener('click', function () { P.main = !P.main; majPP(); }); majPP();
    /* scène, frise, bouton « Voir les 3 bilans » à droite */
    var sc = document.createElement('div'); sc.className = 'bb2-sc'; sc.setAttribute('aria-hidden', 'true');
    sc.innerHTML = '<div class="bb2-f" style="--x:-14px;--y:5px;--r:-3deg"></div><div class="bb2-f" style="--x:13px;--y:-3px;--r:2.2deg"></div><div class="bb2-f" style="--x:0px;--y:0px;--r:0deg"></div><span class="bb2-ex"></span>';
    var exT = s.querySelector('.bh-ex'), pillT = s.querySelector('.bh-pill');
    sc.querySelector('.bb2-ex').textContent = exT ? exT.textContent.trim() : '';
    var fs = [].slice.call(sc.querySelectorAll('.bb2-f'));
    sc.addEventListener('click', function () { var b = gens[cur].b; if (b) b.click(); });
    var fr = document.createElement('div'); fr.className = 'bb2-fr'; fr.setAttribute('aria-hidden', 'true');
    fr.innerHTML = ETAPES.map(function (e) { return '<span class="bb2-et">' + e[0] + '<small>' + e[1] + '</small></span>'; }).join('');
    var ets = [].slice.call(fr.children);
    s.appendChild(sc); s.appendChild(fr);
    gens.forEach(function (g) {
      var act = g.p.querySelector('.bh-act'); if (!act) return;
      var v = document.createElement('button'); v.type = 'button'; v.className = 'bh-go bb2-voir'; v.textContent = pillT ? pillT.textContent.trim() : '';
            v.addEventListener('click', function () { if (g.b) g.b.click(); }); act.appendChild(v);
    });
    function placer() {
      var S = s.getBoundingClientRect(), q = k(), R = sel.getBoundingClientRect(), im = gens[0].p.querySelector('.bh-doc-b img'), I = im.getBoundingClientRect();
      ind.style.cssText = 'left:' + (R.left - S.left) / q + 'px;top:' + (R.top - S.top) / q + 'px;width:' + R.width / q + 'px;height:' + R.height / q + 'px';
      var hx = 20, l = (I.left - S.left) / q, t = (I.top - S.top) / q - hx, w = I.width / q, h = I.height / q;
      sc.style.cssText = 'left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px';
      fr.style.cssText = 'left:' + (l + 10) + 'px;top:' + (t + h + 12) + 'px;width:' + (w - 20) + 'px';
      fs.forEach(function (f) { f.style.aspectRatio = ''; });
    }
    placer(); addEventListener('resize', function () { placer(); setTimeout(placer, 350); }); if (document.fonts) document.fonts.ready.then(placer);
    /* horloge : avance seulement quand rien ne met en pause */
    var cur = 0, t = 0, fait = -1, last = 0, vu = false, sortie = false;
    function enPause() { return P.survol || P.clavier || P.main || P.hors || P.cache || !!document.querySelector('dialog[open]') || document.documentElement.classList.contains('bilv-on'); }
    function compter(g, a, b) {
      if (RM || isNaN(a) || isNaN(b)) { g.f.textContent = String(b); return; }
      var t0 = performance.now(), T = 1400;
      (function pas(n) { var x = Math.min(1, (n - t0) / T), e = 1 - Math.pow(1 - x, 3); g.f.textContent = String(Math.round(a + (b - a) * e)); if (x < 1) requestAnimationFrame(pas); })(t0);
    }
    function etape(n) {
      var g = gens[cur];
      fs.forEach(function (f, i) { f.classList.toggle('pose', i <= n); f.classList.toggle('dessous', i < n); });
      ets.forEach(function (e, i) { e.classList.toggle('on', i <= n); });
      fr.style.setProperty('--p', n / 2);
      g.p.classList.toggle('bb-e0', n === 0);
      if (n === 0) g.f.textContent = String(g.v[0]); else compter(g, g.v[n - 1], g.v[n]);
      if (n === 2) g.f.dataset.fin = '1';
    }
    function preparer(i) {
      var g = gens[i];
      pages(g).forEach(function (u, j) { fs[j].style.backgroundImage = 'url("' + u + '")'; });
      fs.forEach(function (f) { f.classList.remove('pose', 'dessous', 'part'); });
      ets.forEach(function (e) { e.classList.remove('on'); }); fr.style.setProperty('--p', 0);
      precharger(g); precharger(gens[(i + 1) % gens.length]);
    }
    new MutationObserver(function () { pages(gens[cur]).forEach(function (u, j) { fs[j].style.backgroundImage = 'url("' + u + '")'; }); precharger(gens[cur]); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    function demarrer(i) {
      var A = gens[cur]; A.p.classList.remove('bb-on'); A.p.classList.remove('bb-e0'); if (A.f) A.f.textContent = A.fin;
      cur = i; t = 0; fait = -1; sortie = false;
      btns.forEach(function (b, j) { b.classList.toggle('on', j === i); b.querySelector('.bb-fl').style.transform = 'scaleX(' + (j < i ? 1 : 0) + ')'; });
      preparer(i); gens[i].p.classList.add('bb-on');
      if (RM) { etape(0); etape(1); etape(2); gens[i].f.textContent = gens[i].fin; fait = 2; }
    }
    function tic(n) {
      var dt = Math.min(100, n - (last || n)); last = n;
      if (vu && !RM && !enPause()) {
        t += dt;
        while (fait < 2 && t >= T_POSE[fait + 1]) { fait++; etape(fait); }
        btns[cur].querySelector('.bb-fl').style.transform = 'scaleX(' + Math.min(1, t / T_FIN) + ')';
        if (t >= T_FIN && !sortie) { sortie = true; fs.forEach(function (f) { f.classList.add('part'); }); gens[cur].p.classList.remove('bb-on'); }
        if (t >= T_FIN + T_SORTIE) demarrer((cur + 1) % gens.length);
      }
      requestAnimationFrame(tic);
    }
    s.addEventListener('mousemove', function (e) { var r = sc.getBoundingClientRect(), c = gens[cur].p.querySelector('.bh-txt').getBoundingClientRect();
      P.survol = (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) || (e.clientX >= c.left && e.clientX <= c.right && e.clientY >= c.top && e.clientY <= c.bottom); });
    s.addEventListener('mouseleave', function () { P.survol = false; });
    s.addEventListener('focusin', function (e) { P.clavier = e.target.matches(':focus-visible') && !e.target.closest('.bb-ind'); });
    s.addEventListener('focusout', function () { P.clavier = false; });
    document.addEventListener('visibilitychange', function () { P.cache = document.hidden; });
    new IntersectionObserver(function (es) { es.forEach(function (e) { P.hors = e.intersectionRatio < .35; if (!P.hors) vu = true; }); }, { threshold: [0, .15, .35, .6] }).observe(s);
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) precharger(gens[0]); }, { rootMargin: '600px 0px' }).observe(s);
    demarrer(0); requestAnimationFrame(tic);
  }
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
  setTimeout(init, 1500);
})();
