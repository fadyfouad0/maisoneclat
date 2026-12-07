/* The piece page, filled from Sanity (window.ME_catalog): hero, photographs, details and the bar.
   Photos come from piece.photos ([{u, w}], the first one is the hero; w = shot on white). */
(function () {
  var slug = window.PIECE;
  if (!slug) { try { slug = new URLSearchParams(location.search).get('p'); } catch (e) {} }
  if (!slug || !window.fetch) return;
  var WA = 'https://wa.me/201111863064', KEYS = 'maison-eclat.saved';
  var CAT = { 'Chandelier': 'chandeliers.html', 'Pendant': 'pendants.html', 'Applique': 'appliques.html',
    'Table lamp': 'table-lamps.html', 'Floor lamp': 'floor-lamps.html', 'Outdoor': 'outdoor.html' };
  var LB = { show: 'On display in our showroom', last: 'The last one, on display now', 'new': 'New in', order: 'Made to order' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var HEART = '<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M8 13.5S2 10 2 6a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4-6 7.5-6 7.5z"/></svg>';
  var SHARE = '<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M8 10V2M5 5l3-3 3 3M3 9v5h10V9"/></svg>';
  var PICS = '<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="2" y="3" width="12" height="10"/><path d="M2 11l3.5-3.5L9 11l2-2 3 3"/></svg>';

  window.ME_catalog().then(function (D) {
    var p = (D.pieces || []).filter(function (x) { return x.slug === slug; })[0];
    if (p) build(p);
  }).catch(function () {});

  function build(p) {
    var photos = (p.photos && p.photos.length ? p.photos : [{ u: p.img, w: false }]).slice();
    var hero = photos[0], rest = photos.slice(1), n = photos.length;
    var price = p.price ? esc(p.price) : 'Price on request';
    var msg = 'Hello Maison Éclat, I’m interested in the ' + p.name + ' (' + p.cat.toLowerCase() + ').';
    var wa = WA + '?text=' + encodeURIComponent(msg);
    var catPage = CAT[p.cat] || 'collection.html';

    var root = document.createElement('div');
    root.className = 'pp2';
    var h = '';
    /* hero */
    h += '<header class="stage' + (hero.w ? ' lt' : '') + '"><img class="bg" src="' + esc(hero.u) + '" alt="' + esc(p.name) + '">'
      + '<div class="tp w"><span><a class="bk" href="' + catPage + '">← ' + esc(p.cat) + 's</a><span class="cr"><a href="collection.html">Collection</a> / <a href="' + catPage + '">' + esc(p.cat) + 's</a> / ' + esc(p.name) + '</span></span>'
      + (n > 1 ? '<button class="allp" type="button" data-open="0">' + PICS + 'All ' + n + ' photos</button>' : '') + '</div>'
      + '<div class="bt w"><div class="nmw"><p class="kind">' + esc(p.cat) + (p.maker ? ' · ' + esc(p.maker) : '') + '</p><h1 id="pb-h2">' + esc(p.name) + '</h1></div>'
      + '<div class="side"><div class="price"><strong>' + price + '</strong></div><div class="cta">'
      + '<a class="go" href="' + wa + '" target="_blank" rel="noopener">Ask about it on WhatsApp</a>'
      + '<button class="sq pdp-sv" type="button" data-slug="' + esc(p.slug) + '" aria-pressed="false" aria-label="Save ' + esc(p.name) + '">' + HEART + '</button>'
      + '<button class="sq pp-sh" type="button" aria-label="Copy the link to share">' + SHARE + '</button></div></div></div></header>';
    /* photographs */
    if (rest.length) h += '<section class="ppgal w" aria-labelledby="pp-ph"><div class="ghd"><h2 id="pp-ph">Photographs</h2><span>' + n + ' photographs</span></div><div id="ppg">' + gallery(rest, p) + '</div></section>';
    /* details */
    h += details(p, wa);
    root.innerHTML = h;

    /* the bar */
    var bar = document.createElement('div');
    bar.className = 'pp-bar'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<div class="in"><img src="' + esc(hero.u) + '" alt=""><div class="nm"><b>' + esc(p.name) + '</b><span>' + price + (p.label && LB[p.label] ? ' · ' + LB[p.label].toLowerCase() : '') + '</span></div>'
      + '<button class="sq pdp-sv" type="button" data-slug="' + esc(p.slug) + '" aria-pressed="false" aria-label="Save ' + esc(p.name) + '" tabindex="-1">' + HEART + '</button>'
      + '<a class="go" href="' + wa + '" target="_blank" rel="noopener" tabindex="-1">Ask on WhatsApp</a></div>';
    /* the viewer */
    var lb = document.createElement('div');
    lb.className = 'pp-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photographs');
    lb.innerHTML = '<img alt=""><button class="x" type="button" aria-label="Close"><svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M3 3l10 10M13 3L3 13"/></svg></button>'
      + '<button class="p" type="button" aria-label="Previous photograph"><svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M10 3L5 8l5 5"/></svg></button>'
      + '<button class="n" type="button" aria-label="Next photograph"><svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M6 3l5 5-5 5"/></svg></button><div class="c"></div>';
    document.body.appendChild(bar); document.body.appendChild(lb);
    document.documentElement.classList.add('pp-on');

    /* desktop and phone are separate trees: the piece moves to whichever is showing */
    var d3 = document.querySelector('.d3'), ph = document.querySelector('.ph');
    function place() {
      var phone = ph && (!d3 || getComputedStyle(d3).display === 'none');
      root.classList.toggle('m', !!phone);
      if (phone) { var top = ph.querySelector('.bar'); if (top && top.nextSibling !== root) ph.insertBefore(root, top.nextSibling); }
      else if (d3) { var rel = d3.querySelector('#pp-rel') || d3.querySelector('footer'); if (rel && rel.previousSibling !== root) d3.insertBefore(root, rel); }
      fit();
    }

    /* the name fills its column; too long and it wraps onto balanced lines */
    var hn = root.querySelector('h1');
    function fit() {
      var box = hn.parentNode, wdt = box.clientWidth, m = root.classList.contains('m');
      if (!wdt) return;
      hn.style.fontSize = ''; hn.style.whiteSpace = 'nowrap'; hn.classList.remove('wrapd');
      var max = parseFloat(getComputedStyle(hn).fontSize), min = m ? 44 : 72;
      if (hn.scrollWidth <= wdt) return;
      var f = max * wdt / hn.scrollWidth;
      if (f >= min) { hn.style.fontSize = Math.floor(f) + 'px'; return; }
      hn.style.whiteSpace = 'normal'; hn.classList.add('wrapd'); hn.style.fontSize = min + 'px';
    }
    place();
    addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    /* the hero fills the screen under the site's own header */
    var stage = root.querySelector('.stage');
    function tall() { var t = stage.getBoundingClientRect().top + scrollY; stage.style.height = Math.max(560, innerHeight - t) + 'px'; fit(); }
    tall(); addEventListener('resize', tall);

    /* viewer */
    var i = 0, img = lb.querySelector('img'), cap = lb.querySelector('.c'), last = null;
    function show() { img.src = photos[i].u; img.alt = p.name; cap.textContent = (i + 1) + ' / ' + n; }
    function open(k) { last = document.activeElement; i = k; show(); lb.classList.add('on'); document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus(); }
    function close() { lb.classList.remove('on'); document.body.style.overflow = ''; if (last) last.focus(); }
    function go(k) { i = (k + n) % n; show(); }
    lb.querySelector('.x').onclick = close; lb.querySelector('.p').onclick = function () { go(i - 1); }; lb.querySelector('.n').onclick = function () { go(i + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    addEventListener('keydown', function (e) { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); });
    root.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { open(+b.getAttribute('data-open')); }; });
    root.querySelectorAll('figure[data-i]').forEach(function (f) {
      f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Open photograph ' + (+f.getAttribute('data-i') + 1) + ' full screen');
      f.onclick = function () { open(+f.getAttribute('data-i')); };
      f.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(+f.getAttribute('data-i')); } };
    });

    /* share */
    root.querySelector('.pp-sh').onclick = function () {
      var u = location.href.split('#')[0], b = this;
      function say(t) { b.setAttribute('aria-label', t); b.title = t; setTimeout(function () { b.setAttribute('aria-label', 'Copy the link to share'); b.title = ''; }, 2200); }
      try { navigator.clipboard.writeText(u).then(function () { say('Link copied'); }, function () { say(u); }); } catch (e) { say(u); }
    };

    /* the line under "Also in the showroom" still named the template piece */
    document.querySelectorAll('.pr-sub').forEach(function (e) { e.textContent = 'Pieces that sit well beside the ' + p.name + '.'; });

    /* the bar shows once the hero is behind you, and stays */
    function upd() {
      var on = stage.getBoundingClientRect().bottom < 60;
      bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      bar.querySelectorAll('a,button').forEach(function (x) { x.tabIndex = on ? 0 : -1; });
    }
    addEventListener('scroll', upd, { passive: true }); upd();

    /* the site's saved hearts know these buttons by .pdp-sv; ask it to repaint */
    try {
      var keep = JSON.parse(localStorage.getItem(KEYS) || '[]') || [];
      if (keep.indexOf(p.slug) > -1) document.querySelectorAll('.pp2 .pdp-sv, .pp-bar .pdp-sv').forEach(function (b) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); });
    } catch (e) {}
  }

  /* the gallery: a big photo with a smaller one, then one centred, and again;
     photos on white sit together in a row of up to three. Nine photos keep their own arrangement. */
  function fig(o, k, cls) {
    return '<figure class="' + cls + '" data-i="' + (k + 1) + '"><span class="fr"><img src="' + esc(o.u) + '" alt="" loading="lazy"></span></figure>';
  }
  function whites(list) {
    if (!list.length) return '';
    var h = '';
    for (var s = 0; s < list.length; s += 3) {
      var row = list.slice(s, s + 3);
      h += '<div class="gw gw' + row.length + '">' + row.map(function (o) { return fig(o.o, o.k, ''); }).join('') + '</div>';
    }
    return h;
  }
  function gallery(G) {
    var R = [], W = [];
    G.forEach(function (o, k) { (o.w ? W : R).push({ o: o, k: k }); });
    if (G.length === 9 && R.length === 5 && W.length === 4) {
      return '<div class="gg">' + fig(R[0].o, R[0].k, 'g-a') + fig(R[1].o, R[1].k, 'g-b') + '</div>'
        + '<div class="gg">' + fig(R[2].o, R[2].k, 'g-c') + '</div>' + whites(W.slice(0, 3))
        + '<div class="gg fl">' + fig(R[4].o, R[4].k, 'g-a') + fig(R[3].o, R[3].k, 'g-b') + '</div>'
        + '<div class="gw gw1">' + fig(W[3].o, W[3].k, '') + '</div>';
    }
    var g = '', r = 0, flip = false, first = true;
    while (r < R.length) {
      var left = R.length - r;
      if (left >= 2 && !(left === 3 && !first)) { g += '<div class="gg' + (flip ? ' fl' : '') + '">' + fig(R[r].o, R[r].k, 'g-a') + fig(R[r + 1].o, R[r + 1].k, 'g-b') + '</div>'; r += 2; flip = !flip; }
      else { g += '<div class="gg">' + fig(R[r].o, R[r].k, 'g-c') + '</div>'; r += 1; }
      if (first && W.length) { g += whites(W); W = []; }
      first = false;
    }
    return g + whites(W);
  }

  /* details: only what the catalogue can answer */
  function details(p, wa) {
    var secs = [];
    function sec(t, rows) { rows = rows.filter(function (r) { return r && r[1]; }); if (rows.length) secs.push([t, rows]); }
    var specs = p.specs || [], dimK = /diam|drop|height|width|length|depth|size|cable/i, litK = /light|bulb|lamp|kelvin|lumen|dimm/i;
    var dims = (p.sizes || []).map(function (s) { return [s.label, s.detail]; }).concat(specs.filter(function (r) { return dimK.test(r.k); }).map(function (r) { return [r.k, r.v]; }));
    sec('Dimensions', dims);
    sec('Materials', [['Material', p.materialsText || (Array.isArray(p.materials) ? p.materials.map(function (m) { return m.name; }).join(', ') : (p.materials || p.mat))], (p.finishes && p.finishes.length) ? ['Finish', p.finishes.map(function (f) { return f.name; }).join(', ')] : null, p.maker ? ['Maker', p.maker] : null, p.collection ? ['Collection', p.collection] : null]
      .concat(specs.filter(function (r) { return /material|finish|glass|metal/i.test(r.k); }).map(function (r) { return [r.k, r.v]; })));
    sec('Light', specs.filter(function (r) { return litK.test(r.k); }).map(function (r) { return [r.k, r.v]; }));
    sec('Ordering and delivery', [['Availability', p.label ? LB[p.label] : 'Ask us whether it is on display']].concat(specs.filter(function (r) { return /lead|deliver|install/i.test(r.k); }).map(function (r) { return [r.k, r.v]; })));
    sec('Care', [['Cleaning', 'Switch it off and let it cool, then dust it with a soft dry cloth']]);
    var h = '<section class="acc w" aria-labelledby="pp-dt"><div><h2 id="pp-dt">The details</h2>'
      + (p.blurb ? '<p class="ds">' + esc(p.blurb) + '</p>' : '')
      + '<p class="wa-n">Not sure it fits? Send us a photo of your room and the ceiling height on <a href="' + wa + '" target="_blank" rel="noopener">WhatsApp</a>.</p></div><div>';
    secs.forEach(function (s, k) {
      h += '<details' + (k === 0 ? ' open' : '') + '><summary>' + esc(s[0]) + '<i aria-hidden="true"></i></summary><dl>'
        + s[1].map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl></details>';
    });
    return h + '</div></section>';
  }
})();
