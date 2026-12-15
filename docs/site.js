/* photographs: the card photo first; the second (hover) photo follows as soon as its card is near the screen
   and the page has loaded, so it is already there when the pointer arrives. Menu previews load when the menu opens. */
(function () {
  window.ME_set = function (im, u) { im.src = u; };
  var loaded = document.readyState === 'complete', queue = [];
  function go(im) {
    var u = im.getAttribute('data-src'); if (!u) return;
    im.removeAttribute('data-src'); im.loading = 'eager'; im.src = u;
  }
  function soon(im) { if (loaded) go(im); else queue.push(im); }
  window.addEventListener('load', function () { loaded = true; queue.splice(0).forEach(go); });
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); soon(e.target); } });
  }, { rootMargin: '400px 0px' }) : null;
  window.ME_later = function (im, u) {
    im.setAttribute('data-src', u);
    if (io) io.observe(im); else soon(im);
  };
  function watchStatic() {
    document.querySelectorAll('img[data-src]').forEach(function (im) {
      if (im.closest('.nv-p')) return;
      if (io) io.observe(im); else soon(im);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchStatic); else watchStatic();
  function wake(box) { if (box) box.querySelectorAll('img[data-src]').forEach(go); }
  document.addEventListener('pointerover', function (e) { if (e.target.closest) wake(e.target.closest('.kc,.kc2,.pc-w,.d3-c,a.pc,.nv-i')); }, true);
  document.addEventListener('focusin', function (e) { if (e.target.closest) wake(e.target.closest('.kc,.kc2,.pc-w,.d3-c,a.pc,.nv-i')); }, true);
})();
/* Maison Éclat — the site's own script.
 *
 * The pages ship as finished markup; this gives them back the behaviour the design
 * had: the menu, the saved list, search, filters and sorting, the two sliders on the
 * home page, and the piece pages, which are one design filled from Sanity (sanity.js).
 * Replace that one file (or point loadCatalogue at a CMS) and every page follows.
 */
(function () {
  'use strict';

  var BASE = window.BASE || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = $('[data-page]');
  var PAGE = root ? root.getAttribute('data-page') : '';
  var WA = 'https://wa.me/201111863064';
  var DATA = { pieces: [], by: {} };

  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }
  function txt(el, s) { if (el) el.textContent = s == null ? '' : String(s); }
  function show(el, yes, cls) { if (el) el.classList.toggle(cls || 'on', !!yes); }

  /* ---------------------------------------------------------------- the saved list */
  var KEY = 'maison-eclat.saved';
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { saved = []; }
  if (!Array.isArray(saved)) saved = [];

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
  }
  function isSaved(slug) { return saved.indexOf(slug) > -1; }
  function toggleSaved(slug) {
    var i = saved.indexOf(slug);
    if (i > -1) saved.splice(i, 1); else saved.push(slug);
    persist(); paintSaved();
  }
  function slugInHref(href) {
    if (!href) return '';
    var m = href.match(/[?&]p=([^&#]+)/);
    if (m) { try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; } }
    m = href.match(/pieces\/([^./]+)\.html/);
    return m ? m[1] : '';
  }
  function slugOf(el) {
    /* the card the heart belongs to, however that card is built */
    var box = el.closest('[data-slug]');
    if (box && box.getAttribute('data-slug')) return box.getAttribute('data-slug');
    box = el.closest('.pc-w, .d3-cw, .pc, .pb-st, .gal, figure, li') || el.parentNode;
    while (box && box !== document.body) {
      var link = box.matches && box.matches('a[href]') ? box : (box.querySelector && box.querySelector('a[href]'));
      var s = slugInHref(link && link.getAttribute('href'));
      if (s) return s;
      box = box.parentNode;
    }
    if (window.PIECE) return window.PIECE;
    try { return new URLSearchParams(location.search).get('p') || ''; } catch (e) { return ''; }
  }

  document.addEventListener('me:catalog', function () { paintSaved(); });
  function paintSaved() {
    $$('.sv-b, .pc-sv, .pdp-sv').forEach(function (b) {
      var s = b.getAttribute('data-slug') || slugOf(b);
      var yes = isSaved(s);
      b.classList.toggle('on', yes);
      b.setAttribute('aria-pressed', yes ? 'true' : 'false');
      var nm = (DATA.by[s] && DATA.by[s].name) || 'this piece';
      b.setAttribute('aria-label', (yes ? 'Remove ' : 'Save ') + nm);
      if (b.classList.contains('btn')) { var bt = $('span', b); if (bt) txt(bt, yes ? 'Saved to your list' : 'Save this piece'); }
    });
    var n = saved.length;
    $$('.nb-sv sup, .sv-head b span, [data-saved-count]').forEach(function (e) { txt(e, n); });
    $$('.nb-sv').forEach(function (b) { b.classList.toggle('on', n > 0); });
    var word = $('.sv-head .sv-tog span:not(.sc-interp) span, .sv-head .sv-tog > span > span');
    if (word) txt(word, n === 1 ? 'Saved piece' : 'Saved pieces');
    renderTray();
    if (PAGE === 'saved') savedPage();
  }

  function renderTray() {
    var bar = $('.sv-bar'); if (!bar) return;
    var list = $('.sv-list', bar), empty = $('.sv-empty', bar), foot = $('.sv-foot', bar);
    if (!list) return;
    $$('.sv-row', list).forEach(function (r) { r.remove(); });
    bar.classList.toggle('none', saved.length === 0);
    if (empty) empty.style.display = saved.length ? 'none' : '';
    if (foot) foot.style.display = saved.length ? '' : 'none';
    saved.forEach(function (s) {
      var p = DATA.by[s]; if (!p) return;
      var row = document.createElement('a');
      row.className = 'sv-row';
      row.href = BASE + p.href;
      row.innerHTML = '<span class="sv-th"><img alt="" src="' + BASE + p.img + '"></span>'
        + '<span class="sv-tt"><b></b><em></em></span><span class="sv-pp"></span>';
      txt($('b', row), p.name); txt($('em', row), p.mat); txt($('.sv-pp', row), p.price);
      list.insertBefore(row, foot || null);
    });
    if (foot && !$('.sv-all', bar) && PAGE !== 'saved') {
      var all = document.createElement('a');
      all.className = 'sv-all'; all.href = BASE + 'saved.html';
      all.innerHTML = '<span>View saved pieces</span><svg aria-hidden="true" fill="none" height="10" stroke="currentColor" viewBox="0 0 16 10" width="16"><path d="M0 5h15M11 1l4 4-4 4"></path></svg>';
      foot.insertBefore(all, foot.firstChild);
    }
    var go = $('.sv-go', bar);
    if (go) {
      var names = saved.map(function (s) { return DATA.by[s] ? DATA.by[s].name : s; });
      go.href = WA + '?text=' + encodeURIComponent(
        names.length ? 'Hello Maison Éclat, I am interested in: ' + names.join(', ') + '.'
                     : 'Hello Maison Éclat, I would like to ask about a piece.');
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.sv-b, .pc-sv, .pdp-sv') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var s = b.getAttribute('data-slug') || slugOf(b);
    if (s) toggleSaved(s);
  });


  /* ---------------------------------------------------------------- the saved page */
  /* a list sent as a link (saved.html?l=a,b) is shown as it was sent, until it is kept */
  var SHARED = null;
  if (PAGE === 'saved') {
    try {
      var lq = new URLSearchParams(location.search).get('l');
      if (lq) SHARED = lq.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    } catch (e) { SHARED = null; }
  }
  function savedPage() {
    var pg = $('.svp'); if (!pg) return;
    var list = SHARED || saved;
    var pieces = list.map(function (s) { return DATA.by[s]; }).filter(Boolean);
    var ol = $('.svp-list', pg), empty = $('.svp-empty', pg), act = $('.svp-act', pg);
    pg.classList.toggle('none', !pieces.length);
    if (empty) empty.hidden = pieces.length > 0;
    if (act) act.hidden = pieces.length === 0;
    $$('.svp-c', pg).forEach(function (e) { txt(e, pieces.length); });
    var sh = $('.svp-shared', pg); if (sh) sh.hidden = !SHARED;
    txt($('.svp-ti', pg), SHARED ? 'A shared list' : 'Saved');
    txt($('.svp-note', pg), SHARED ? 'Shared with you as a link. Save it, and these pieces will join your own list on this device.'
      : 'Saved on this device. Send it to us and we’ll reply on WhatsApp with sizes, finishes and what is on display.');
    var clr = $('.svp-clear', pg); if (clr) clr.hidden = !!SHARED;
    ol.innerHTML = '';
    pieces.forEach(function (p, i) {
      var li = document.createElement('li');
      li.className = 'svp-row'; li.setAttribute('data-slug', p.slug);
      li.innerHTML = '<span class="svp-n"></span>'
        + '<a class="svp-im" tabindex="-1" aria-hidden="true"><img alt="" loading="lazy" decoding="async"></a>'
        + '<div class="svp-t"><a class="svp-nm"></a><span class="svp-m"></span></div>'
        + '<span class="svp-p"></span>'
        + (SHARED ? '' : '<button class="svp-x" type="button">Remove</button>');
      txt($('.svp-n', li), (i < 9 ? '0' : '') + (i + 1));
      $('.svp-im', li).href = BASE + p.href; $('.svp-nm', li).href = BASE + p.href;
      $('img', li).src = BASE + (p.v1 || p.img);
      txt($('.svp-nm', li), p.name);
      txt($('.svp-m', li), [p.cat, p.mat].filter(Boolean).join(' · '));
      txt($('.svp-p', li), p.price);
      var x = $('.svp-x', li);
      if (x) {
        x.setAttribute('aria-label', 'Remove ' + p.name);
        on(x, 'click', function () {
          li.style.height = li.offsetHeight + 'px';
          li.classList.add('gone');
          requestAnimationFrame(function () { li.style.height = '0px'; });
          setTimeout(function () { var k = saved.indexOf(p.slug); if (k > -1) { saved.splice(k, 1); persist(); } paintSaved(); }, REDUCED ? 0 : 420);
        });
      }
      ol.appendChild(li);
    });
    var wa = $('.svp-wa', pg);
    if (wa) wa.href = WA + '?text=' + encodeURIComponent('Hello Maison Éclat, I am interested in: '
      + pieces.map(function (p) { return p.name; }).join(', ') + '. Could you send me sizes, finishes and what is on the floor?');
  }
  function savedPageWire() {
    var pg = $('.svp'); if (!pg || pg.getAttribute('data-wired')) return;
    pg.setAttribute('data-wired', '1');
    var say = $('.svp-copied', pg);
    function note(m) { txt(say, m); clearTimeout(note.t); note.t = setTimeout(function () { txt(say, ''); }, 3200); }
    on($('.svp-clear', pg), 'click', function () { saved = []; persist(); paintSaved(); window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); });
    on($('.svp-keep', pg), 'click', function () {
      (SHARED || []).forEach(function (s) { if (DATA.by[s] && saved.indexOf(s) < 0) saved.push(s); });
      persist(); SHARED = null;
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      paintSaved(); note('Saved to your list.');
    });
    on($('.svp-share', pg), 'click', function () {
      var l = (SHARED || saved).join(',');
      var url = location.origin + location.pathname + '?l=' + encodeURIComponent(l).replace(/%2C/g, ',');
      function shown() { note('Copy this link: ' + url); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { note('Link copied. Anyone who opens it will see this list.'); }, shown);
      } else shown();
    });
  }

  /* ---------------------------------------------------------------- menu and tray */
  function closeAll() {
    if (typeof closeSheet === 'function') closeSheet();
    show($('.mn'), false); show($('.sv-bar'), false, 'open');
    document.documentElement.style.overflow = '';
  }
  $$('.nb-mb, [data-open-menu], .ph .bar .ic[aria-label*="menu"]').forEach(function (b) {
    on(b, 'click', function (e) {
      e.preventDefault();
      var mn = $('.mn'); if (!mn) return;
      var open = !mn.classList.contains('on');
      show($('.sv-bar'), false, 'open');
      show(mn, open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.style.overflow = open ? 'hidden' : '';
    });
  });
  $$('.mn-x').forEach(function (b) { on(b, 'click', function () { closeAll(); }); });
  $$('.mn a').forEach(function (a) { on(a, 'click', function () { closeAll(); }); });
  $$('.nb-sv, [data-open-saved], .ph .bar .ic[aria-label*="Saved"]').forEach(function (b) {
    /* marked so the click that opens the tray is not also read as a click outside it */
    b.setAttribute('data-open-saved', '');
    on(b, 'click', function (e) {
      e.preventDefault();
      if (PAGE === 'saved') { window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); return; }
      var bar = $('.sv-bar'); if (!bar) return;
      var open = !bar.classList.contains('open');
      show($('.mn'), false);
      bar.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  on($('.sv-tog'), 'click', function () {
    var bar = $('.sv-bar'); if (bar) bar.classList.toggle('open');
  });
  on($('.sv-clear'), 'click', function () { saved = []; persist(); paintSaved(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  document.addEventListener('click', function (e) {
    var bar = $('.sv-bar');
    if (bar && bar.classList.contains('open') && !e.target.closest('.sv-bar')
        && !e.target.closest('[data-open-saved]')) {
      bar.classList.remove('open');
    }
  });

  /* search: the collection page is where searching happens, so that is where it goes */
  $$('.nv-si, .ph .bar .ic[aria-label*="Search"], [data-open-search]').forEach(function (b) {
    on(b, 'click', function (e) {
      e.preventDefault();
      var q = $('#sh-q');
      if (phoneView() && hasGrid()) { openSheet(true); return; }
      if (q && q.offsetParent) { q.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { q.focus(); }, 320); }
      else window.location.href = BASE + 'collection.html#search';
    });
  });

  /* ---------------------------------------------------------------- the grids */
  var CAT_OF_PAGE = {
    'Chandelier': 'Chandelier', 'Pendant': 'Pendant', 'Applique': 'Applique',
    'Table lamp': 'Table lamp', 'Floor lamp': 'Floor lamp', 'Outdoor': 'Outdoor'
  };
  function phoneView() { var p = $('.ph'); return !!(p && p.offsetParent !== null && getComputedStyle(p).display !== 'none'); }
  function hasGrid() { return PAGE === 'collection' || !!CAT_OF_PAGE[PAGE]; }
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var LB = { 'new': ['New', 'lb-new'], 'show': ['On display', 'lb-show'],
             'order': ['In stock', 'lb-order'], 'last': ['Last piece', 'lb-last'] };
  var state = { q: '', av: 'All', mat: 'All', clr: 'All', sort: 'feat', col: '', multi: { av: [], mat: [], clr: [], sub: [] } };

  function priceOf(p) {
    var m = String(p.price || '').replace(/,/g, '').match(/\d+/);
    return m ? +m[0] : null;
  }
  function pool() {
    var cat = CAT_OF_PAGE[PAGE];
    return DATA.pieces.filter(function (p) { return !cat || p.cat === cat; });
  }
  function tokens(v) { return String(v || '').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean); }
  function matches(p) {
    var q = state.q.trim().toLowerCase();
    if (q) {
      var hay = [p.name, p.cat, p.mat, p.maker, p.collection, p.sub].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    if (state.av !== 'All') {
      var want = { 'New': 'new', 'On display': 'show', 'In stock': 'order', 'Last piece': 'last' }[state.av];
      if (want && p.label !== want) return false;
    }
    if (state.mat !== 'All' && tokens(p.mat).indexOf(state.mat.toLowerCase()) === -1) return false;
    if (state.clr !== 'All' && tokens(p.color).indexOf(state.clr.toLowerCase()) === -1) return false;
    if (state.col && String(p.sub || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') !== state.col) return false;
    /* the dropdown filters: several choices in one group widen, groups narrow */
    var M = state.multi;
    if (M.av.length && M.av.indexOf(p.label) === -1) return false;
    if (M.mat.length && !M.mat.some(function (v) { return tokens(p.mat).indexOf(v.toLowerCase()) > -1; })) return false;
    if (M.clr.length && !M.clr.some(function (v) { return tokens(p.color).indexOf(v.toLowerCase()) > -1; })) return false;
    /* Collection: the subcategory, by name, so Timeless on All pieces finds the Timeless pieces of every kind */
    if (M.sub && M.sub.length && M.sub.indexOf(p.sub) === -1) return false;
    return true;
  }
  function sorted(list) {
    var l = list.slice();
    /* on All pieces, the pieces photographed both switched off and on lead the featured order, so the light switch shows at once */
    if (state.sort === 'feat' && document.querySelector('[data-page="collection"]')) {
      var lit = l.filter(function (p) { return p.on && p.off; });
      if (lit.length) l = lit.concat(l.filter(function (p) { return !(p.on && p.off); }));
      /* pieces given an "Order on All pieces" in Sanity come first, in that order; the rest keep the order above */
      var set = l.filter(function (p) { return p.oAll != null; }).sort(function (a, b) { return a.oAll - b.oAll; });
      if (set.length) l = set.concat(l.filter(function (p) { return p.oAll == null; }));
    }
    if (state.sort === 'az') l.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else if (state.sort === 'lo' || state.sort === 'hi') {
      l.sort(function (a, b) {
        var x = priceOf(a), y = priceOf(b);
        if (x == null && y == null) return 0;
        if (x == null) return 1;
        if (y == null) return -1;
        return state.sort === 'lo' ? x - y : y - x;
      });
    }
    return l;
  }

  /* the client's photographs keep their own backgrounds: studio shots sit whole on their own colour, room shots fill the tile */
  function photo(im, p) {
    if (!im) return;
    if (p.v1 && window.ME_set) window.ME_set(im, BASE + p.v1); else im.src = BASE + p.img;
    im.alt = p.name;
    im.classList.add('rp'); im.classList.toggle('rpc', p.fit === 'contain');
    if (p.bg) im.style.backgroundColor = p.bg;
  }
  window.ME_photo = photo;
  /* the line under a card's name: All pieces shows the kind, a kind's own page only the collection,
     anywhere else the materials */
  var KINDS = ['Chandelier', 'Pendant', 'Applique', 'Table lamp', 'Floor lamp', 'Outdoor'];
  function line(p) {
    if (PAGE === 'collection') return p.cat;
    if (KINDS.indexOf(PAGE) > -1) return p.sub || '';
    return p.mat;
  }
  function fillCardD(node, p) {
    node.setAttribute('data-slug', p.slug);
    var a = $('.d3-cell', node); if (a) a.href = BASE + p.href;
    var lb = $('.t .lb', node);
    if (lb) {
      var d = LB[p.label];
      lb.className = 'lb ' + (d ? d[1] : 'lb-none');
      txt($('span span', lb) || $('span', lb), d ? d[0] : '');
    }
    var right = $('.t > span:last-child', node);
    if (right && right !== lb) txt(right, p.cat);
    photo($('img', node), p); node.classList.toggle('pdk', !!p.dk);
    txt($('.b b', node), p.name); txt($('.b small', node), line(p)); txt($('.b em', node), p.price);
    var sv = $('.sv-b', node); if (sv) sv.setAttribute('data-slug', p.slug);
    if (window.ME_cardHook) window.ME_cardHook(node, p, 'd');
    return node;
  }
  function fillCardP(node, p) {
    node.setAttribute('data-slug', p.slug);
    node.href = BASE + p.href;
    var lb = $('.pc-lb', node);
    var d = LB[p.label];
    if (lb) { if (d) txt(lb, d[0]); else lb.remove(); }
    photo($('img', node), p); node.classList.toggle('pdk', !!p.dk);
    txt($('.pc-t b', node), p.name); txt($('.pc-t em', node), PAGE === 'collection' || KINDS.indexOf(PAGE) > -1 ? line(p) : p.cat); txt($('.pc-p', node), p.price);
    var sv = $('.pc-sv', node); if (sv) sv.setAttribute('data-slug', p.slug);
    if (window.ME_cardHook) window.ME_cardHook(node, p, 'p');
    return node;
  }

  function tplNode(id) {
    var t = document.getElementById(id);
    return t ? t.content.firstElementChild : null;
  }

  /* load more: 16 pieces at a time. The count is kept for this visit, so coming
     back from a piece lands on the same list with the same pieces loaded. */
  var STEP = 16, lmN = STEP, LM_KEY = 'maison-eclat.more.' + PAGE;
  function lmSig() { return JSON.stringify([state.q, state.av, state.mat, state.clr, state.sort, state.col, state.multi]); }
  function lmSave() { try { sessionStorage.setItem(LM_KEY, JSON.stringify({ n: lmN, s: lmSig() })); } catch (e) {} }
  function isBack() {
    try {
      var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      return nav ? nav.type === 'back_forward' : !!(performance.navigation && performance.navigation.type === 2);
    } catch (e) { return false; }
  }
  /* where the visitor was on this exact page, kept for the visit */
  function yKey() { return 'maison-eclat.y.' + location.pathname + location.search + location.hash; }
  function backY() { if (!isBack()) return 0; try { return +(sessionStorage.getItem(yKey()) || 0); } catch (e) { return 0; } }
  function lmBackScroll() {
    var y = backY(); if (!y) return;
    var go = function () { try { window.scrollTo(0, y); } catch (e) {} };
    go(); if (window.requestAnimationFrame) window.requestAnimationFrame(go);
  }
  function lmRestore() {
    if (!isBack()) return;
    try { var o = JSON.parse(sessionStorage.getItem(LM_KEY) || 'null'); if (o && o.s === lmSig() && o.n > STEP) lmN = o.n; } catch (e) {}
  }
  function lmBox(grid, ph) {
    var box = grid.nextElementSibling;
    if (box && box.classList.contains('lm')) return box;
    box = document.createElement('div'); box.className = 'lm';
    box.innerHTML = '<p class="lm-c" aria-live="polite"></p><span class="lm-bar" aria-hidden="true"><i></i></span>'
      + '<button type="button" class="' + (ph ? 'btn out lm-b' : 'd3-btn out lm-b') + '"><span>Load more</span>'
      + '<svg aria-hidden="true" width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M5.5 0v10M1 5.5l4.5 4.5L10 5.5"/></svg></button>';
    grid.parentNode.insertBefore(box, grid.nextSibling);
    on($('.lm-b', box), 'click', loadMore);
    return box;
  }
  function paintMore(total) {
    [['.d3 .d3-grid', 0], ['.ph .g2', 1]].forEach(function (pair) {
      var grid = $(pair[0]); if (!grid) return;
      var box = lmBox(grid, pair[1]), n = Math.min(lmN, total);
      box.hidden = !(total > STEP);
      txt($('.lm-c', box), 'Showing ' + n + ' of ' + total + (total === 1 ? ' piece' : ' pieces'));
      $('.lm-bar i', box).style.width = (total ? n / total * 100 : 0) + '%';
      $('.lm-b', box).hidden = !(n < total);
      box.classList.toggle('lm-end', n >= total);
    });
  }
  function loadMore() {
    var list = sorted(pool().filter(matches)), from = lmN;
    lmN = Math.min(lmN + STEP, list.length);
    var add = list.slice(from, lmN), dGrid = $('.d3 .d3-grid'), pGrid = $('.ph .g2');
    var td = tplNode('t-card-d'), tp = tplNode('t-card-p'), firstD = null, firstP = null;
    add.forEach(function (p, i) {
      if (dGrid && td) { var a = fillCardD(td.cloneNode(true), p); a.classList.add('lm-new'); a.style.setProperty('--i', i); dGrid.appendChild(a); if (!firstD) firstD = a; }
      if (pGrid && tp) { var b = fillCardP(tp.cloneNode(true), p); b.classList.add('lm-new'); b.style.setProperty('--i', i); pGrid.appendChild(b); if (!firstP) firstP = b; }
    });
    paintMore(list.length); paintSaved(); lmSave();
    /* keyboard and screen reader users continue from the first new piece */
    var f = phoneView() ? firstP : (firstD && ($('.d3-cell', firstD) || firstD));
    if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
  }

  function renderGrids(keep) {
    if (keep !== true) { lmN = STEP; lmSave(); }
    var all = sorted(pool().filter(matches)), list = all.slice(0, lmN);
    var dGrid = $('.d3 .d3-grid'), pGrid = $('.ph .g2');
    var td = tplNode('t-card-d'), tp = tplNode('t-card-p');
    if (dGrid && td) {
      dGrid.innerHTML = '';
      list.forEach(function (p) { dGrid.appendChild(fillCardD(td.cloneNode(true), p)); });
      dGrid.classList.add('seen');
      dGrid.classList.toggle('off', list.length === 0);
    }
    if (pGrid && tp) {
      pGrid.innerHTML = '';
      list.forEach(function (p) { pGrid.appendChild(fillCardP(tp.cloneNode(true), p)); });
    }
    paintMore(all.length);
    list = all;
    var none = $('.sh-none'); show(none, list.length === 0 && pool().length > 0);
    emptyCategory(pool().length === 0);
    syncSheet(list.length);
    var meta = $('.sh-meta'), count = meta && $('[aria-live]', meta);
    var dirty = state.q || state.av !== 'All' || state.mat !== 'All' || state.clr !== 'All' || state.col;
    show(meta, !!dirty);
    if (count) txt(count, 'Showing ' + list.length + ' of ' + pool().length + (pool().length === 1 ? ' piece' : ' pieces'));
    show($('.sh-clear'), !!dirty);
    show($('.cf-x'), !!dirty);
    show($('.sh-x'), !!state.q);
    paintSaved();
    if ($('.cf-g[data-k]')) paintChips();
    if (window.ME_filterPaint) window.ME_filterPaint();
  }
  /* the filter bar (lights.js) reads and writes the same state */
  window.ME_filter = {
    state: state, render: function (first) {
      /* the first paint keeps what was loaded before a visit to a piece; later ones start the list again */
      if (first === true) { lmRestore(); renderGrids(true); lmBackScroll(); } else renderGrids();
    }, opts: function () { return FOPTS; },
    total: function () { return pool().length; }, count: function () { return pool().filter(matches).length; },
    countIf: function (key, v) {
      var keep = state.multi[key], a = keep.indexOf(v) > -1 ? keep : keep.concat([v]);
      state.multi[key] = a; var n = pool().filter(matches).length; state.multi[key] = keep; return n;
    }
  };

  /* filters only offer what the catalogue can answer: no material chips until materials are in,
     no price sorts until prices are in, no availability until pieces are labelled */
  function listOf(key) {
    var o = {}; pool().forEach(function (p) { tokens(p[key]).forEach(function (m) { o[m.charAt(0).toUpperCase() + m.slice(1)] = 1; }); });
    return Object.keys(o).sort();
  }
  var AVC = { 'New': 'new', 'On display': 'show', 'In stock': 'order', 'Last piece': 'last' };
  var GROUPS = [['av', 'Availability'], ['mat', 'Material'], ['clr', 'Colour']];
  /* filters only offer what the catalogue can answer, in one order: availability, material, colour */
  function tidyFilters() {
    var have = pool();
    var labels = {}; have.forEach(function (p) { if (p.label) labels[p.label] = 1; });
    var opts = {
      av: Object.keys(AVC).filter(function (k) { return labels[AVC[k]]; }),
      mat: listOf('mat'),
      clr: listOf('color'),
      sub: (function () { var o = {}; have.forEach(function (p) { if (p.sub) o[p.sub] = 1; }); return Object.keys(o); })()
    };
    var panel = $('.cf-p');
    if (panel) {
      panel.innerHTML = '';
      GROUPS.forEach(function (g) {
        if (!opts[g[0]].length) return;
        var el = document.createElement('div'); el.className = 'cf-g'; el.setAttribute('data-k', g[0]);
        el.innerHTML = '<span class="cf-k">' + g[1] + '</span><div class="cf-cs"></div>';
        opts[g[0]].forEach(function (v) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'cf-c'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('data-v', v);
          b.innerHTML = '<span></span><small></small>'; txt($('span', b), v); el.querySelector('.cf-cs').appendChild(b);
        });
        panel.appendChild(el);
      });
    }
    $$('.sh-av button').forEach(function (b, i) { var c = AVC[b.textContent.trim()]; if (i && c && !labels[c]) b.remove(); });
    var av = $('.sh-av'); if (av && $$('button', av).length < 2) av.style.display = 'none';
    var priced = have.some(function (p) { return priceOf(p) != null; });
    if (!priced) {
      $$('select option').forEach(function (o) { if (/^(low|high|lo|hi)$/.test(o.value)) o.remove(); });
      SORTS = SORTS.filter(function (x) { return x[0] !== 'lo' && x[0] !== 'hi'; });
    }
    if (!$('.cf-g')) { var cb = $('.cf-b'); if (cb) cb.style.display = 'none'; }
    FOPTS = opts;
  }
  var FOPTS = { av: [], mat: [], clr: [], sub: [] };
  /* how many pieces a choice would give with everything else kept: the count beside each chip */
  function countWith(key, v) {
    var keep = state[key]; state[key] = v;
    var n = pool().filter(matches).length;
    state[key] = keep; return n;
  }
  function paintChips() {
    $$('.cf-g[data-k]').forEach(function (g) {
      var key = g.getAttribute('data-k');
      $$('.cf-c', g).forEach(function (b) {
        var v = b.getAttribute('data-v'), yes = state[key] === v, n = countWith(key, v);
        b.classList.toggle('on', yes); b.setAttribute('aria-pressed', yes ? 'true' : 'false');
        b.classList.toggle('nil', !yes && n === 0); b.disabled = !yes && n === 0;
        txt($('small', b), n);
      });
    });
    var n = (state.av !== 'All') + (state.mat !== 'All') + (state.clr !== 'All'), cb = $('.cf-b i');
    if (cb) { cb.classList.toggle('on', n > 0); txt(cb, n ? String(n) : ''); }
  }
  function wireFilters() {
    tidyFilters();
    var q = $('#sh-q');
    on(q, 'input', function () { state.q = q.value; renderGrids(); });
    on($('.sh-x'), 'click', function () { if (q) { q.value = ''; state.q = ''; renderGrids(); q.focus(); } });
    $$('.sh-av button').forEach(function (b) {
      on(b, 'click', function () {
        state.av = b.textContent.trim();
        $$('.sh-av button').forEach(function (o) {
          o.classList.toggle('on', o === b);
          o.setAttribute('aria-pressed', o === b ? 'true' : 'false');
        });
        renderGrids();
      });
    });
    on($('.cf-p'), 'click', function (e) {
      var b = e.target.closest('.cf-c'); if (!b || b.disabled) return;
      var key = b.closest('.cf-g').getAttribute('data-k'), v = b.getAttribute('data-v');
      state[key] = state[key] === v ? 'All' : v;
      renderGrids();
    });
    on($('.cf-b'), 'click', function () {
      var p = $('.cf-p'); if (p) p.classList.toggle('on');
      var b = $('.cf-b'); if (b) b.classList.toggle('on');
    });
    on($('.cf-x'), 'click', clearAll);
    on($('.sh-clear'), 'click', clearAll);
    /* the two filter bars label the same sorts differently */
    var SORT = { featured: 'feat', feat: 'feat', low: 'lo', lo: 'lo', high: 'hi', hi: 'hi', az: 'az' };
    $$('select').forEach(function (s) {
      on(s, 'change', function () { state.sort = SORT[s.value] || 'feat'; renderGrids(); });
    });
    /* the phone has its own sheet for search, filters and sorting */
    on($('.fl-b'), 'click', function (e) { e.preventDefault(); openSheet(false); });
    on($('.fl-s'), 'click', function (e) { e.preventDefault(); openSheet(false, 'sort'); });
    /* chandelier collections: tabs on the page, and links from the menu (chandeliers.html#modern) */
    /* one listener for the tabs, so tabs built later from Sanity work too */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.ct-tabs a[href^="#"]'); if (!a) return;
      (function () {
        e.preventDefault();
        var k = a.getAttribute('href').slice(1);
        state.col = k === 'all' ? '' : k;
        try { history.replaceState(null, '', k === 'all' ? location.pathname + location.search : '#' + k); } catch (er) {}
        paintTabs(); renderGrids();
      })();
    });
    /* a link can arrive with a filter already chosen */
    var h = (location.hash || '').slice(1);
    if (/^[a-z0-9-]+$/.test(h) && h !== 'all' && $('.ct-tabs a[href="#' + h + '"]')) state.col = h;
    var AV = { 'new': 'New', 'on-display': 'On display', 'in-stock': 'In stock', 'last-piece': 'Last piece' };
    if (AV[h]) {
      state.av = AV[h];
      $$('.sh-av button, .cf-c').forEach(function (o) {
        var yes = o.textContent.trim() === state.av;
        if (o.closest('.cf-g') && !/availab/i.test(((o.closest('.cf-g').querySelector('.cf-k')) || {}).textContent || '')) return;
        o.classList.toggle('on', yes); o.setAttribute('aria-pressed', yes ? 'true' : 'false');
      });
    }
    paintTabs();
    window.addEventListener('hashchange', function () {
      var k = (location.hash || '').slice(1);
      if (k === 'all' || (/^[a-z0-9-]+$/.test(k) && $('.ct-tabs a[href="#' + k + '"]'))) { state.col = k === 'all' ? '' : k; paintTabs(); renderGrids(); }
    });
  }
  function paintTabs() {
    $$('.ct-tabs a[href^="#"]').forEach(function (a) {
      var k = a.getAttribute('href').slice(1), yes = (k === 'all' ? '' : k) === state.col;
      a.classList.toggle('on', yes); a.setAttribute('aria-current', yes ? 'page' : 'false');
    });
  }

  /* a category with nothing listed yet says so, and says how to ask */
  function emptyCategory(yes) {
    var name = (($('.d3 h1') || {}).textContent || 'This category').trim();
    [['.d3 .d3-grid', 'd3'], ['.ph .g2', 'ph']].forEach(function (pair) {
      var grid = $(pair[0]); if (!grid) return;
      var box = grid.parentNode.querySelector('.ac-none');
      if (!yes) { if (box) box.remove(); return; }
      if (box) return;
      box = document.createElement('div'); box.className = 'ac-none';
      box.innerHTML = '<small></small><h2></h2><p></p><div class="ac-r"><a class="ac-a" target="_blank" rel="noopener"></a><a class="ac-b"></a></div>';
      txt($('small', box), name);
      txt($('h2', box), 'Ask us what we carry.');
      txt($('p', box), 'These are not listed online yet. Tell us what you need, the fitting or the size, and we’ll send you what we have.');
      var a = $('.ac-a', box); a.href = WA + '?text=' + encodeURIComponent('Hello Maison Éclat, I am looking for ' + name.toLowerCase() + '.'); txt(a, 'Ask on WhatsApp');
      var b = $('.ac-b', box); b.href = BASE + 'collection.html'; txt(b, 'See all pieces');
      grid.parentNode.insertBefore(box, grid.nextSibling);
    });
    $$('.ph .fl, .d3 .cf').forEach(function (f) { f.style.display = yes ? 'none' : ''; });
  }

  /* ---------------------------------------------------------------- the phone sheet */
  var sheet = null;
  var SORTS = [['feat', 'Featured'], ['lo', 'Price, low to high'], ['hi', 'Price, high to low'], ['az', 'A to Z']];
  function chips(list, cur, set) {
    var w = document.createElement('div'); w.className = 'fs-cs';
    list.forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fs-c';
      txt(b, v[1]); b.setAttribute('aria-pressed', v[0] === cur ? 'true' : 'false');
      on(b, 'click', function () { set(v[0]); });
      w.appendChild(b);
    });
    return w;
  }
  function buildSheet() {
    if (sheet) return sheet;
    sheet = document.createElement('div'); sheet.className = 'fs';
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Search, filter and sort');
    sheet.innerHTML = '<div class="fs-sc"></div><div class="fs-p"><div class="fs-h"><b>Search and filter</b>'
      + '<button type="button" class="fs-x" aria-label="Close"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></button></div>'
      + '<div class="fs-b"><span class="fs-k">Search</span><label class="fs-q"><svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="8" cy="8" r="5.2"/><path d="M12 12l4 4"/></svg>'
      + '<input type="search" enterkeyhint="search" placeholder="A name, a material, a maker" aria-label="Search the collection"></label>'
      + '<div class="fs-s"></div></div>'
      + '<div class="fs-f"><button type="button" class="fs-cl">Clear</button><button type="button" class="fs-go"></button></div></div>';
    document.body.appendChild(sheet);
    var input = $('input', sheet);
    on(input, 'input', function () { state.q = input.value; var dq = $('#sh-q'); if (dq) dq.value = input.value; renderGrids(); });
    on(input, 'keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); closeSheet(); } });
    on($('.fs-sc', sheet), 'click', closeSheet);
    on($('.fs-x', sheet), 'click', closeSheet);
    on($('.fs-go', sheet), 'click', closeSheet);
    on($('.fs-cl', sheet), 'click', function () { clearAll(); input.value = ''; fillSheet(); });
    on(sheet, 'keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
    return sheet;
  }
  function fillSheet() {
    if (!sheet) return;
    var box = $('.fs-s', sheet); box.innerHTML = '';
    var add = function (label, node, key) { var k = document.createElement('span'); k.className = 'fs-k'; txt(k, label); if (key) k.setAttribute('data-k', key); box.appendChild(k); box.appendChild(node); };
    add('Sort', chips(SORTS, state.sort, function (v) { state.sort = v; syncSelects(); renderGrids(); fillSheet(); }), 'sort');
    (window.ME_filter ? [] : [['av', 'Availability'], ['mat', 'Material'], ['clr', 'Colour']]).forEach(function (g) {
      var list = FOPTS[g[0]] || []; if (!list.length) return;
      var opts = [['All', 'All']].concat(list.filter(function (v) { return v === state[g[0]] || countWith(g[0], v) > 0; }).map(function (v) { return [v, v + '  ' + countWith(g[0], v)]; }));
      add(g[1], chips(opts, state[g[0]], function (v) { state[g[0]] = v; renderGrids(); fillSheet(); }));
    });
    if ($('.ct-tabs a[href^="#"]')) {
      var cols = $$('.ct-tabs a[href^="#"]').map(function (a) { var k = a.getAttribute('href').slice(1); return [k === 'all' ? '' : k, a.textContent.trim()]; });
      add('Collection', chips(cols, state.col, function (v) { state.col = v; paintTabs(); renderGrids(); fillSheet(); }));
    }
  }
  function syncSelects() {
    var back = { feat: ['featured', 'feat'], lo: ['low', 'lo'], hi: ['high', 'hi'], az: ['az'] }[state.sort] || ['featured'];
    $$('select').forEach(function (s) { [].some.call(s.options, function (o) { if (back.indexOf(o.value) > -1) { s.value = o.value; return true; } }); });
  }
  function syncSheet(n) {
    var lab = SORTS.filter(function (x) { return x[0] === state.sort; })[0];
    var fs = $('.ph .fl-s span'); if (fs && lab) txt(fs, lab[0] === 'feat' ? 'Featured' : lab[1]);
    var dirty = (state.q ? 1 : 0) + (state.av !== 'All' ? 1 : 0) + (state.mat !== 'All' ? 1 : 0) + (state.clr !== 'All' ? 1 : 0) + (state.col ? 1 : 0);
    var fb = $('.ph .fl-b span'); if (fb) txt(fb, dirty ? 'Filter (' + dirty + ')' : 'Filter');
    if (sheet) txt($('.fs-go', sheet), 'Show ' + n + (n === 1 ? ' piece' : ' pieces'));
  }
  var sheetFrom = null;
  function openSheet(focusSearch, part) {
    buildSheet(); fillSheet(); syncSheet(sorted(pool().filter(matches)).length);
    $('input', sheet).value = state.q;
    sheetFrom = document.activeElement;
    sheet.classList.add('on'); document.documentElement.style.overflow = 'hidden';
    setTimeout(function () {
      if (focusSearch) $('input', sheet).focus();
      else if (part === 'sort') { var k = $('[data-k="sort"]', sheet); if (k && k.nextSibling) k.nextSibling.querySelector('button').focus(); }
      else $('.fs-x', sheet).focus();
    }, 60);
  }
  function closeSheet() {
    if (!sheet) return;
    sheet.classList.remove('on'); document.documentElement.style.overflow = '';
    if (sheetFrom && sheetFrom.focus) try { sheetFrom.focus(); } catch (e) {}
    var g = $('.ph .g2'); if (g && g.getBoundingClientRect().top < 0) g.scrollIntoView({ block: 'start' });
  }
  function clearAll() {
    state.q = ''; state.av = 'All'; state.mat = 'All'; state.clr = 'All'; state.col = '';
    state.multi = { av: [], mat: [], clr: [], sub: [] };
    var q = $('#sh-q'); if (q) q.value = '';
    paintTabs();
    $$('.sh-av button').forEach(function (o, i) {
      o.classList.toggle('on', i === 0); o.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    });
    $$('.cf-c').forEach(function (o) { o.classList.remove('on'); o.setAttribute('aria-pressed', 'false'); });
    renderGrids();
  }

  /* ---------------------------------------------------------------- the home sliders */
  function slider(opts) {
    var dots = $$(opts.dots);
    if (!dots.length) return;
    var i = 0, n = dots.length, timer = null;
    function go(k) {
      i = (k + n) % n;
      opts.apply(i);
      dots.forEach(function (d, j) {
        d.setAttribute('aria-pressed', j === i ? 'true' : 'false');
        d.classList.toggle('on', j === i);
      });
    }
    function wire(list) { list.forEach(function (d) { if (d.__w) return; d.__w = 1; on(d, 'click', function () { go(dots.indexOf(d)); rest(); }); }); }
    wire(dots);
    if (opts.prev) on($(opts.prev), 'click', function () { go(i - 1); rest(); });
    if (opts.next) on($(opts.next), 'click', function () { go(i + 1); rest(); });
    function rest() { if (timer) { clearInterval(timer); timer = null; } start(); }
    function start() { if (opts.every && !REDUCED) timer = setInterval(function () { go(i + 1); }, opts.every); }
    /* swipe left or right anywhere on the area to change the slide; vertical scrolling is left alone */
    var area = opts.swipe && dots[0].closest(opts.swipe);
    if (area) {
      area.style.touchAction = 'pan-y';
      var x0 = null, y0 = 0, t0 = 0;
      area.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
      area.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
        var fast = Date.now() - t0 < 300 && Math.abs(dx) > 24;
        if ((Math.abs(dx) > 44 || fast) && Math.abs(dx) > Math.abs(dy) * 1.3) { go(i + (dx < 0 ? 1 : -1)); rest(); }
      }, { passive: true });
      area.addEventListener('touchcancel', function () { x0 = null; }, { passive: true });
    }
    go(0); start();
    /* slides added later (statement pieces from Sanity) join the loop */
    function refresh() { dots = $$(opts.dots); n = dots.length; wire(dots); go(i); }
    return { go: go, refresh: refresh };
  }

  function setOnly(nodes, i) {
    nodes.forEach(function (el, j) {
      el.classList.toggle('on', j === i);
      el.classList.toggle('out', j < i);
    });
  }

  var SP_SL = {};
  function homeSliders() {
    /* statement pieces */
    function spApply(R) {
      return function (i) {
        ['.sp-l', '.sp-w', '.sp-card'].forEach(function (k) { setOnly($$(R + ' ' + k), i); });
        var sides = $$(R + ' .sp-side');
        if (sides.length) sides.forEach(function (sd) { setOnly($$('.sp-s', sd), i); }); else setOnly($$(R + ' .sp-s'), i);
      };
    }
    if ($('.d3 .sp-l')) SP_SL.d3 = slider({ dots: '.d3 .sp-dots .sp-dot', every: 3200, apply: spApply('.d3') });
    /* the phone has the same two, with its own markup */
    if ($('.ph .sp-l')) SP_SL.ph = slider({ dots: '.ph .sp-dots .sp-dot', every: 3200, swipe: 'section', apply: spApply('.ph') });
    var rim = $$('.ph .rm-im'), rcap = $$('.ph .rm-cap b'), rset = $$('.ph .rm-set');
    if (rim.length) {
      slider({ dots: '.ph .rm-dots .rm-dot', every: 6000,
        apply: function (i) {
          rim.forEach(function (e, j) { e.classList.toggle('on', j === i); });
          rcap.forEach(function (e, j) { e.classList.toggle('on', j === i); });
          rset.forEach(function (e, j) { e.classList.toggle('on', j === i); });
        } });
    }
  }

  /* ---------------------------------------------------------------- a piece page */
  function piecePage() {
    /* one page serves every piece: the address says which */
    var slug = window.PIECE;
    if (!slug) {
      try { slug = new URLSearchParams(location.search).get('p'); } catch (e) {}
    }
    var p = slug && DATA.by[slug];
    if (!p) { missingPiece(); return; }
    document.title = p.name + ' | Maison Éclat';
    var md = $('meta[name="description"]');
    if (md) md.setAttribute('content', p.name + ', ' + p.cat.toLowerCase() + ' in ' + p.mat.toLowerCase() + '. ' + p.price + '. See it lit at Maison Éclat, Cairo.');

    $$('.pb-st, .ph .pd').forEach(function (h) { h.setAttribute('data-slug', slug); });

    /* the head of the page */
    txt($('.d3 .pb-w'), p.name);
    var cordI = $('.d3 .pb-w i'); if (cordI) $('.d3 .pb-w').appendChild(cordI);
    var hero = $('.d3 img.pb-l');
    if (hero) { hero.src = BASE + p.img; hero.alt = p.name + ' ' + p.cat.toLowerCase(); }

    var lb = $('.d3 .pb-s .lb');
    if (lb) {
      var d = LB[p.label];
      lb.className = 'lb ' + (d ? d[1] : 'lb-none');
      txt($('span', lb), d ? d[0] : '');
    }
    var catLine = $('.d3 .pb-s span:not(.lb)');
    if (catLine) txt(catLine, p.cat + (p.maker ? ' · ' + p.maker : ''));
    txt($('.d3 .pb-s b'), p.mat);

    var price = $$('.d3 .pb-s')[1];
    if (price) {
      var from = $('span', price), amount = $('b', price);
      var isFrom = /^from/i.test(p.price);
      if (from) { from.style.display = isFrom ? '' : 'none'; txt(from, 'From'); }
      txt(amount, p.price.replace(/^from\s*/i, ''));
    }

    /* the breadcrumb */
    var crumb = $('.d3 .crumb');
    if (crumb) {
      var as = $$('a', crumb), b = $('b', crumb);
      var catHref = { 'Chandelier': 'chandeliers.html', 'Pendant': 'pendants.html',
        'Applique': 'appliques.html', 'Table lamp': 'table-lamps.html',
        'Floor lamp': 'floor-lamps.html', 'Outdoor': 'outdoor.html' }[p.cat] || 'collection.html';
      if (as[0]) as[0].href = BASE + 'index.html';
      if (as[1]) as[1].href = BASE + 'collection.html';
      if (as[2]) { as[2].href = BASE + catHref; txt(as[2], p.cat + 's'); }
      txt(b, p.name);
    }

    /* the availability line said "On display in our showroom" for every piece */
    var AVL = { show: ['On display in our showroom', ''], last: ['The last one, on display now', ''], 'new': ['New in. Ask us when it will be on display', 'ask'],
                order: ['In stock. Ask us about delivery', 'order'] }[p.label] || ['Ask us whether it is on display', 'ask'];
    $$('.d3 .fl-k, .ph .pfl-k').forEach(function (k) {
      var dot = $('i', k);
      k.textContent = AVL[0]; if (dot) k.insertBefore(dot, k.firstChild);
      k.classList.remove('order', 'ask'); if (AVL[1]) k.classList.add(AVL[1]);
    });

    /* the description */
    txt($('.d3 .ds'), p.blurb || (p.mat + '.'));

    /* sizes and finishes exist only where we have them; nothing is invented */
    var szw = $('.d3 .szw');
    if (szw) {
      if (!p.sizes || !p.sizes.length) { szw.remove(); }
      else {
        var btns = $$('.sz', szw), dm = $('.dm', szw);
        btns.forEach(function (b, j) {
          var s = p.sizes[j];
          if (!s) { b.remove(); return; }
          txt($('span span', b) || $('span', b), s.label);
          on(b, 'click', function () {
            btns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); o.classList.toggle('on', o === b); });
            txt(dm, s.detail);
            var v = $('.d3 .c5 .v'); if (v) txt(v, s.price);
            var sline = $('.d3 .c5 .s'); if (sline) txt(sline, s.label);
          });
        });
        if (btns[0]) btns[0].click();
      }
    }
    var fins = $('.d3 .fins');
    if (fins && (!p.finishes || !p.finishes.length)) {
      var lbl = $('.d3 .finlbl'); if (lbl) lbl.remove();
      var fn = $('.d3 .finN'); if (fn) fn.remove();
      fins.remove();
    } else if (fins) {
      var fb = $$('.fin', fins), fname = $('.d3 .finN');
      fb.forEach(function (b, j) {
        var f = p.finishes[j];
        if (!f) { b.remove(); return; }
        b.setAttribute('aria-label', f.name);
        var sw = $('i', b); if (sw) sw.style.background = f.hex;
        on(b, 'click', function () {
          fb.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
          txt(fname, f.name);
        });
      });
      if (fb[0]) fb[0].click();
    }

    /* the specification table: only the rows we can answer */
    var specs = $('.d3 .specs');
    if (specs) {
      specs.innerHTML = '';
      var rows = (p.specs || []).slice();
      if (!rows.length) rows = [{ k: 'Material', v: p.mat }];
      if (p.maker) rows.push({ k: 'Maker', v: p.maker });
      if (p.collection) rows.push({ k: 'Collection', v: p.collection + ' collection' });
      rows.push({ k: 'Availability', v: p.label ? (LB[p.label] || ['On request'])[0] : 'Ask us' });
      rows.forEach(function (r) {
        var d = document.createElement('div');
        d.innerHTML = '<span></span><span></span>';
        txt(d.children[0], r.k); txt(d.children[1], r.v);
        specs.appendChild(d);
      });
    }

    /* the pictures */
    var pics = $('.d3 .pb-pics');
    if (pics) {
      pics.innerHTML = '';
      (p.imgs || [p.img]).forEach(function (u, j) {
        var g = document.createElement('div');
        g.className = 'gal';
        g.innerHTML = '<img class="pd-cut" alt="">';
        var im = $('img', g);
        im.src = BASE + u; im.alt = p.name + (j ? ', another view' : '');
        pics.appendChild(g);
      });
    }

    /* the phone copy of the same piece */
    txt($('.ph .pk :is(h1,[data-h1])'), p.name);
    txt($('.ph .pk-mat'), p.mat);
    txt($('.ph .pk-pr b'), p.price);
    txt($('.ph .pk p'), p.blurb || (p.mat + '.'));
    var pcat = $('.ph .pk-k span:not(.pk-lb)');
    if (pcat) txt(pcat, p.cat + (p.maker ? ' \u00b7 ' + p.maker : ''));
    var plb = $('.ph .pk-lb');
    if (plb) { var pd = LB[p.label]; if (pd) txt(plb, pd[0]); else plb.remove(); }
    var pcb = $('.ph .cb b'); if (pcb) txt(pcb, p.name);
    $$('.ph .cb a').forEach(function (a2, j) {
      if (j === 0) a2.href = BASE + 'index.html';
      if (j === 1) a2.href = BASE + 'collection.html';
      if (j === 2) {
        a2.href = BASE + ({ 'Chandelier': 'chandeliers.html', 'Pendant': 'pendants.html',
          'Applique': 'appliques.html', 'Table lamp': 'table-lamps.html',
          'Floor lamp': 'floor-lamps.html', 'Outdoor': 'outdoor.html' }[p.cat] || 'collection.html');
        txt(a2, p.cat + 's');
      }
    });
    /* the phone gallery: one frame per photograph, with its own dots */
    var pgal = $('.ph .gal');
    if (pgal) {
      $$('img', pgal).forEach(function (x) { x.remove(); });
      var shots = p.imgs && p.imgs.length ? p.imgs : [p.img];
      shots.forEach(function (u, j) {
        var im = document.createElement('img');
        im.className = 'cut' + (j === 0 ? ' on' : '');
        im.src = BASE + u; im.alt = p.name + (j ? ', another view' : '');
        pgal.insertBefore(im, pgal.firstChild);
      });
      var gd = $('.gal-d', pgal);
      if (gd) {
        gd.innerHTML = '';
        shots.forEach(function (_, j) {
          var d = document.createElement('button');
          d.type = 'button'; d.className = 'gal-dot'; d.setAttribute('aria-label', 'Photograph ' + (j + 1));
          gd.appendChild(d);
        });
        var shown = $$('img.cut', pgal);
        $$('.gal-dot', gd).forEach(function (d, j) {
          on(d, 'click', function () {
            shown.forEach(function (x, k) { x.classList.toggle('on', k === j); });
            $$('.gal-dot', gd).forEach(function (o, k) { o.setAttribute('aria-pressed', k === j ? 'true' : 'false'); });
          });
        });
        if ($('.gal-dot', gd)) $('.gal-dot', gd).setAttribute('aria-pressed', 'true');
      }
      var gsv = $('.gal-sv', pgal); if (gsv) { gsv.classList.add('pc-sv'); gsv.setAttribute('data-slug', p.slug); }
    }
    /* sizes and finishes on the phone follow the same rule: only where we have them */
    $$('.ph .opt').forEach(function (block) {
      var k = (($('.opt-k span', block) || {}).textContent || '').toLowerCase();
      var want = k.indexOf('size') > -1 ? p.sizes : (k.indexOf('finish') > -1 ? p.finishes : null);
      if (want && !want.length) { block.remove(); return; }
      if (!want) return;
      if (k.indexOf('size') > -1) {
        var bs = $$('.sz', block), dims = $('.dims', block);
        bs.forEach(function (bb, j) {
          var s = p.sizes[j];
          if (!s) { bb.remove(); return; }
          txt($('span', bb), s.label);
          on(bb, 'click', function () {
            bs.forEach(function (o) { o.setAttribute('aria-pressed', o === bb ? 'true' : 'false'); });
            txt(dims, s.detail);
            txt($('.ph .pk-pr b'), s.price);
          });
        });
        if (bs[0]) bs[0].click();
      } else {
        var fs = $$('.fin', block);
        fs.forEach(function (bb, j) {
          var f = p.finishes[j];
          if (!f) { bb.remove(); return; }
          bb.setAttribute('aria-label', f.name);
          var sw = $('i', bb); if (sw) sw.style.background = f.hex;
        });
      }
    });
    var pspx = $('.ph .spx');
    if (pspx && !(p.specs || []).length) pspx.remove();

    /* enquiring is the only call to action we can honour */
    $$('a[href*="wa.me"]').forEach(function (a) {
      a.href = WA + '?text=' + encodeURIComponent('Hello Maison Éclat, I’m interested in the ' + p.name + ' (' + p.cat.toLowerCase() + ').');
    });

    /* pieces alongside it: the same category, this one left out */
    var row = $('.d3 .pr-g');
    var td = tplNode('t-card-d');
    if (row && td) {
      var near = DATA.pieces.filter(function (o) { return o.cat === p.cat && o.slug !== p.slug; }).slice(0, 4);
      if (!near.length) near = DATA.pieces.filter(function (o) { return o.slug !== p.slug; }).slice(0, 4);
      row.innerHTML = '';
      near.forEach(function (o) { row.appendChild(fillCardD(td.cloneNode(true), o)); });
      row.classList.add('seen');
    }
    paintSaved();
  }

  function missingPiece() {
    document.title = 'Piece not found | Maison Éclat';
    var rb = document.createElement('meta'); rb.name = 'robots'; rb.content = 'noindex'; document.head.appendChild(rb);
    document.documentElement.classList.add('pp-missing');
    /* hide the template piece, keep the bar, the related row, the showroom and the footer */
    $$('.d3 section[aria-labelledby="pb-h"]').forEach(function (s0) {
      s0.classList.add('pp-hide'); var nx = s0.nextElementSibling; if (nx && nx.tagName === 'SECTION' && !nx.id) nx.classList.add('pp-hide');
    });
    $$('.ph .cb, .ph .gal, .ph .pk, .ph .opt, .ph .pbuy, .ph .spx').forEach(function (e) { e.classList.add('pp-hide'); });
    [['.d3 #pp-rel', 'px'], ['.ph .gal', '']].forEach(function (pair) {
      var at = $(pair[0]); if (!at) return;
      var box = document.createElement('section'); box.className = 'ac-none' + (pair[1] ? ' ' + pair[1] : '');
      box.innerHTML = '<small>Maison Éclat</small><h1></h1><p></p><div class="ac-r"><a class="ac-a"></a><a class="ac-b" target="_blank" rel="noopener"></a></div>';
      txt($('h1', box), 'This piece is no longer listed.');
      txt($('p', box), 'It may have been sold, or its name may have changed. Our full collection is a click away, and we’re happy to tell you about anything not listed.');
      var a = $('.ac-a', box); a.href = BASE + 'collection.html'; txt(a, 'See all pieces');
      var b = $('.ac-b', box); b.href = WA + '?text=' + encodeURIComponent('Hello Maison Éclat, I am looking for a piece I saw on your site.'); txt(b, 'Ask on WhatsApp');
      if (pair[1]) box.style.paddingTop = '150px';
      at.parentNode.insertBefore(box, at);
    });
    var hs = $$('.ac-none h1'); hs.forEach(function (h, j) { if (j) { var h2 = document.createElement('h2'); h2.textContent = h.textContent; h.replaceWith(h2); } });
    $$('.d3 .pb-w, .ph .pk :is(h1,[data-h1])').forEach(function (h) { if (h.tagName === 'H1') { var d = document.createElement('p'); d.className = h.className; d.innerHTML = h.innerHTML; h.replaceWith(d); } });
    /* the row below offers real pieces instead of the template's */
    var row = $('.d3 .pr-g'), td = tplNode('t-card-d');
    if (row && td) { row.innerHTML = ''; DATA.pieces.slice(0, 4).forEach(function (o) { row.appendChild(fillCardD(td.cloneNode(true), o)); }); row.classList.add('seen'); }
    var prow = $('.ph .g2'), tp = tplNode('t-card-p');
    if (prow && tp) { prow.innerHTML = ''; DATA.pieces.slice(0, 4).forEach(function (o) { prow.appendChild(fillCardP(tp.cloneNode(true), o)); }); }
    paintSaved();
  }

  /* ---------------------------------------------------------------- statement pieces the client adds in Sanity:
     Statement piece switched on and a cut-out photo (no background) uploaded. A piece already in the slider takes her photo;
     a new one joins at the end. */
  function statementAdd() {
    var add = DATA.pieces.filter(function (p) { return p.statement && p.stImg; });
    if (!add.length) return;
    var STAND = { 'Floor lamp': 'floor', 'Table lamp': 'floor', 'Applique': 'wall', 'Outdoor': 'floor' };
    ['.d3', '.ph'].forEach(function (R) {
      var lamps = $$(R + ' .sp-l'); if (!lamps.length) return;
      var grew = false;
      add.forEach(function (p) {
        var have = lamps.filter(function (im) { return im.getAttribute('data-slug') === p.slug; })[0];
        if (have) { have.src = p.stImg; return; }
        var last = lamps[lamps.length - 1], im = last.cloneNode(false);
        im.className = 'sp-l'; im.src = p.stImg; im.alt = p.name; im.setAttribute('data-slug', p.slug);
        if (STAND[p.cat]) im.setAttribute('data-stand', STAND[p.cat]); else im.removeAttribute('data-stand');
        last.parentNode.appendChild(im); lamps.push(im);
        var w0 = $$(R + ' .sp-w').pop();
        if (w0) {
          var w = document.createElement('span'); w.className = 'sp-w';
          /* the big word was sized for names of up to eight letters; a longer name gets smaller so it stays on screen */
          if (p.name.length > 8) w.style.fontSize = (8 / p.name.length).toFixed(3) + 'em';
          w.innerHTML = p.name.split('').map(function (ch, k) { return '<span class="sp-c" style="transition-delay: ' + (0.05 + k * 0.03).toFixed(2) + 's;">' + (ch === ' ' ? '&nbsp;' : ch.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; })) + '</span>'; }).join('');
          w0.parentNode.appendChild(w);
        }
        var sides = $$(R + ' .sp-side');
        (sides.length ? sides : [null]).forEach(function (sd) {
          var s0 = sd ? $$('.sp-s', sd).pop() : $$(R + ' .sp-s').pop(); if (!s0) return;
          var s = s0.cloneNode(true); s.classList.remove('on', 'out');
          var a = $('span', s), b = $('b', s);
          if (sd && sd.classList.contains('sp-sr')) { if (b) txt(b, p.price || 'On request'); }
          else { if (a) txt(a, p.cat); if (b) txt(b, p.name); }
          s0.parentNode.appendChild(s);
        });
        var c0 = $$(R + ' .sp-card').pop();
        if (c0) {
          var c = c0.cloneNode(true); c.classList.remove('on', 'out');
          var ci = $('.sp-ci img', c); if (ci) { var cu = p.v1 || p.img; ci.src = /^https?:/.test(cu) ? cu : BASE + cu; ci.alt = p.name; ci.style.backgroundColor = p.bg || ''; }
          var nb = $('.sp-ct > b', c); if (nb) txt(nb, p.name);
          c0.parentNode.appendChild(c);
        }
        var d0 = $$(R + ' .sp-dot').pop();
        if (d0) { var d = d0.cloneNode(false); d.__w = 0; d.setAttribute('aria-label', p.name); d.setAttribute('aria-pressed', 'false'); d.classList.remove('on'); d0.parentNode.appendChild(d); }
        grew = true;
      });
      var sl = SP_SL[R.slice(1)]; if (grew && sl && sl.refresh) sl.refresh();
    });
  }

  /* ---------------------------------------------------------------- statement pieces, from the catalogue */
  function statementCards() {
    /* the cards beside the slider were typed in by hand and had drifted from the catalogue (Evette's price, Mira's link) */
    ['.d3', '.ph'].forEach(function (R) {
      var slugs = $$(R + ' .sp-l').map(function (im) { return im.getAttribute('data-slug') || ''; });
      $$(R + ' .sp-card').forEach(function (c, i) {
        var p = null; DATA.pieces.some(function (o) { if (o.slug === slugs[i]) { p = o; return true; } });
        if (!p) return;
        c.href = BASE + p.href; c.setAttribute('aria-label', p.name + (p.price ? ', ' + p.price : ''));
        var d = LB[p.label];
        var lb = $('.lb', c); if (lb) { lb.className = 'lb ' + (d ? d[1] : 'lb-none'); var dot = $('i', lb); lb.textContent = d ? d[0] : ''; if (dot) lb.insertBefore(dot, lb.firstChild); }
        var clb = $('.sp-clb', c); if (clb) { if (d) txt(clb, d[0]); else clb.style.display = 'none'; }
        var catS = $('.sp-cl > span:last-child', c); if (catS && catS !== lb && catS !== clb) txt(catS, p.cat);
        var pr = $('.sp-cp b', c) || $('.sp-cp > span:first-child', c); if (pr) txt(pr, p.price || 'On request');
      });
    });
  }

  /* ---------------------------------------------------------------- Styled in space, from Sanity:
     a piece joins when "Styled in space" is switched on and a "Styled in space image" is uploaded.
     One room per piece; the pin sits on the hotspot she sets on that photo. No piece switched on, no section. */
  function styledInSpace() {
    var list = DATA.pieces.filter(function (p) { return p.styled && p.room && p.room.src; });
    var d3s = $('#d3-room'), phs = $('.ph .prm');
    if (!list.length) return;
    function h(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function pin(p) { var m = /^(\d+)% (\d+)%$/.exec(p.room.pos || ''); return m ? 'left: ' + m[1] + '%; top: ' + m[2] + '%;' : 'left: 50%; top: 40%;'; }
    function cap(p) { return p.room.alt || p.name; }
    function src(u) { return /^https?:/.test(u) ? u : BASE + u; }
    var GO = '<span class="lk-cgo">View the piece <svg aria-hidden="true" fill="none" height="10" stroke="currentColor" viewbox="0 0 16 10" width="16"><path d="M0 5h15M11 1l4 4-4 4"></path></svg></span>';

    if (d3s) {
      var ph = $('.lk-ph', d3s), pv = $('.lk-pv', d3s);
      list.forEach(function (p, i) {
        var im = document.createElement('img');
        im.className = 'lk-im' + (i ? '' : ' on'); im.alt = cap(p); im.decoding = 'async'; im.loading = 'lazy'; im.src = src(p.room.src);
        im.style.objectPosition = p.room.pos || '50% 50%';
        ph.insertBefore(im, pv);
      });
      list.forEach(function (p, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'lk-hs' + (i ? '' : ' in on'); b.setAttribute('aria-label', p.name + ', ' + String(p.cat).toLowerCase());
        b.setAttribute('aria-pressed', i ? 'false' : 'true'); b.setAttribute('style', pin(p)); b.innerHTML = '<i aria-hidden="true"></i>';
        ph.insertBefore(b, pv);
      });
      $('.lk-cards', d3s).innerHTML = list.map(function (p, i) {
        return '<a class="lk-card' + (i ? '' : ' on') + '" href="' + h(BASE + p.href) + '"><span class="lk-ci"><img alt="' + h(p.name) + '" class="rp" decoding="async" loading="lazy" src="' + h(src(p.roomCard || p.sq || p.v1 || p.img)) + '"/></span>'
          + '<span class="lk-ct"><span class="lk-cl"><span>' + h(p.cat) + '</span></span><b>' + h(p.name) + '</b><em></em>' + GO + '</span></a>';
      }).join('');
      $('.lk-dots', d3s).innerHTML = list.map(function (p, i) { return '<button aria-label="' + h(cap(p)) + '" aria-pressed="' + (i ? 'false' : 'true') + '" class="lk-dot" type="button"></button>'; }).join('');
      d3s.classList.add('ss-ready'); d3s.classList.toggle('ss-one', list.length < 2);
      var ims = $$('.lk-im', d3s), hs = $$('.lk-hs', d3s), lcards = $$('.lk-card', d3s);
      slider({
        dots: '#d3-room .lk-dots .lk-dot', prev: '#d3-room .lk-pv', next: '#d3-room .lk-nx', every: list.length > 1 ? 6000 : 0,
        apply: function (i) {
          ims.forEach(function (im, j) { im.classList.toggle('on', j === i); });
          hs.forEach(function (b, j) { b.classList.toggle('in', j === i); b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); b.style.display = j === i ? '' : 'none'; });
          lcards.forEach(function (c, j) { c.classList.toggle('on', j === i); c.style.display = j === i ? '' : 'none'; });
        }
      });
      hs.forEach(function (b, j) {
        on(b, 'mouseenter', function () { lcards.forEach(function (c, k) { c.classList.toggle('lit', k === j); }); });
        on(b, 'mouseleave', function () { lcards.forEach(function (c) { c.classList.remove('lit'); }); });
      });
    }

    if (phs) {
      var pph = $('.prm-ph', phs), pcap = $('.prm-cap', phs), num = $('.prm-n', phs), N = list.length, k = 0;
      list.forEach(function (p, i) {
        var im = document.createElement('img');
        im.className = 'prm-im' + (i ? '' : ' on'); im.alt = cap(p); im.decoding = 'async'; if (i) im.loading = 'lazy'; im.src = src(p.room.src);
        im.style.objectPosition = p.room.pos || '50% 50%';
        pph.insertBefore(im, pcap);
      });
      list.forEach(function (p, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'prm-hs' + (i ? '' : ' on'); b.setAttribute('aria-label', p.name + ', ' + String(p.cat).toLowerCase());
        b.setAttribute('style', pin(p)); b.innerHTML = '<i aria-hidden="true"></i>';
        pph.insertBefore(b, pcap);
      });
      $('.prm-cards', phs).innerHTML = list.map(function (p, i) {
        return '<a class="prm-card' + (i ? '' : ' on') + '" href="' + h(BASE + p.href) + '"><span class="prm-ci"><img alt="' + h(p.name) + '" decoding="async" loading="lazy" src="' + h(src(p.roomCard || p.sq || p.v1 || p.img)) + '"/></span>'
          + '<span class="prm-ct"><em>' + h(p.cat) + '</em><b>' + h(p.name) + '</b><span>' + h(p.price || 'On request') + '</span></span></a>';
      }).join('');
      $('.prm-dots', phs).innerHTML = list.map(function (p, i) { return '<button aria-label="' + h(cap(p)) + '" aria-pressed="' + (i ? 'false' : 'true') + '" class="prm-dot" type="button"></button>'; }).join('');
      phs.classList.add('ss-ready'); phs.classList.toggle('ss-one', N < 2);
      var pims = $$('.prm-im', phs), phs2 = $$('.prm-hs', phs), pcs = $$('.prm-card', phs), pds = $$('.prm-dot', phs);
      var p2 = function (x) { return (x < 9 ? '0' : '') + (x + 1); };
      var pgo = function (j) {
        k = (j + N) % N;
        [pims, phs2, pcs].forEach(function (L) { L.forEach(function (e, m) { e.classList.toggle('on', m === k); }); });
        pds.forEach(function (d, m) { d.setAttribute('aria-pressed', m === k ? 'true' : 'false'); });
        if (num) num.textContent = p2(k) + ' / ' + p2(N - 1);
        if (pcap) pcap.innerHTML = '<em>' + p2(k) + '</em><b>' + h(cap(list[k])) + '</b>';
      };
      on($('.prm-pv', phs), 'click', function () { pgo(k - 1); });
      on($('.prm-nx', phs), 'click', function () { pgo(k + 1); });
      pds.forEach(function (d, j) { on(d, 'click', function () { pgo(j); }); });
      phs2.forEach(function (b) { on(b, 'click', function () { var c = pcs[k]; c.classList.remove('ping'); void c.offsetWidth; c.classList.add('ping'); }); });
      var x0 = null, y0 = 0;
      pph.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      pph.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (N > 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) pgo(k + (dx < 0 ? 1 : -1)); }, { passive: true });
      pgo(0);
    }
  }

  /* ---------------------------------------------------------------- is the showroom open */
  function openSign() {
    var signs = $$('.vs-open'); if (!signs.length) return;
    var now; try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      var g = function (t) { return (parts.filter(function (x) { return x.type === t; })[0] || {}).value; };
      now = { d: g('weekday'), m: +g('hour') * 60 + +g('minute') };
    } catch (e) { return; }
    /* every day, 11:00 to 22:00 */
    var open = now.m >= 660 && now.m < 1320, line;
    if (open) line = 'Open now, until 22:00';
    else if (now.m < 660) line = 'Opens today at 11:00';
    else line = 'Closed now. Opens tomorrow at 11:00';
    signs.forEach(function (s0) { var dot = $('i', s0); s0.textContent = line; if (dot) s0.insertBefore(dot, s0.firstChild); s0.classList.toggle('closed', !open); });
  }

  /* ---------------------------------------------------------------- reveal on scroll */
  function reveals() {
    var els = $$('.rv, .d3-sec, .seen');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('seen', 'in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('seen', 'in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ------------------------------------------------- the hero film and the top bar */
  function playFilms() {
    var vids = $$('video:not(.tr-v)');   /* the house tour video is moved by the scroll, never played */
    if (!vids.length) return;
    function shown(v) { return v.offsetParent !== null || getComputedStyle(v).position === 'fixed'; }
    function nudge() {
      vids.forEach(function (v) {
        if (!shown(v)) return;
        v.muted = true; v.defaultMuted = true; v.playsInline = true;
        v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      });
    }
    nudge();
    vids.forEach(function (v) {
      on(v, 'loadeddata', nudge);
      on(v, 'canplay', nudge);
    });
    on(document, 'visibilitychange', function () { if (!document.hidden) nudge(); });
    /* Safari in Low Power Mode, or with autoplay limited, holds off until the visitor does something:
       start on the first touch, click, key or scroll, and again whenever the page comes back */
    var EVS = ['touchstart', 'pointerdown', 'click', 'keydown', 'scroll', 'wheel'];
    function once() {
      nudge();
      if (vids.every(function (v) { return !shown(v) || !v.paused; })) EVS.forEach(function (ev) { window.removeEventListener(ev, once); });
    }
    EVS.forEach(function (ev) { window.addEventListener(ev, once, { passive: true }); });
    on(window, 'pageshow', nudge);
    on(window, 'resize', nudge);
    on(window, 'focus', nudge);
    vids.forEach(function (v) {
      /* a stalled or paused film picks up again instead of freezing on a frame */
      on(v, 'stalled', nudge);
      on(v, 'pause', function () { if (!document.hidden) setTimeout(function () { if (v.paused) nudge(); }, 400); });
    });
  }

  function stickyBar() {
    var bar = $('.d3-bar');
    if (!bar) return;
    /* the export froze the bar in its hidden state; the class carries it now */
    bar.style.transform = ''; bar.style.opacity = '';
    var hero = $('#d3-hero') || $('.hero3');
    function at() {
      /* the section after the hero may slide up over it, so follow that section's top edge, not the hero's bottom */
      var nx = hero && hero.nextElementSibling;
      var past = hero ? (nx ? nx.getBoundingClientRect().top <= 2 : hero.getBoundingClientRect().bottom <= 2)
                      : (window.pageYOffset || document.documentElement.scrollTop) > 80;
      bar.classList.toggle('on', past);
      bar.setAttribute('aria-hidden', past ? 'false' : 'true');
    }
    at();
    window.addEventListener('scroll', at, { passive: true });
    window.addEventListener('resize', at);
  }

  /* ------------------------------------------------ the desktop menu panels */
  function navPanels() {
    /* the page was published with its menu held shut (nv-cold) and nothing ever let it go, so no panel opened.
       As in the design: hold the panels until the pointer moves, and keep the one just clicked shut until the pointer leaves it */
    var navs = $$('.nv'); if (!navs.length) return;
    var from = null;
    try { from = sessionStorage.getItem('me.navFrom'); sessionStorage.removeItem('me.navFrom'); } catch (e) {}
    navs.forEach(function (n) { n.classList.add('nv-cold'); });
    if (from) $$('.nv-i').forEach(function (it) { var b = $('.nv-b', it); if (b && b.textContent.trim() === from) it.classList.add('nv-shut'); });
    $$('.nv-i').forEach(function (it) {
      on(it, 'click', function (e) {
        if (!e.target.closest('a')) return;
        var b = $('.nv-b', it); try { if (b) sessionStorage.setItem('me.navFrom', b.textContent.trim()); } catch (er) {}
      });
    });
    function warm(e) {
      window.removeEventListener('pointermove', warm);
      navs.forEach(function (n) { n.classList.remove('nv-cold'); });
      var here = e && e.target && e.target.closest ? e.target.closest('.nv-i') : null;
      $$('.nv-i.nv-shut').forEach(function (it) {
        if (it !== here) { it.classList.remove('nv-shut'); return; }
        function off() { it.classList.remove('nv-shut'); it.removeEventListener('pointerleave', off); }
        it.addEventListener('pointerleave', off);
      });
    }
    window.addEventListener('pointermove', warm, { passive: true });
    /* a keyboard reaches the panels too */
    $$('.nv-i').forEach(function (it) {
      on(it, 'focusin', function () { navs.forEach(function (n) { n.classList.remove('nv-cold'); }); it.classList.add('nv-kb'); });
      on(it, 'focusout', function (e) { if (!it.contains(e.relatedTarget)) it.classList.remove('nv-kb'); });
    });
  }

  /* ------------------------------------------- every page opens at the top */
  function topOfPage() {
    /* the browser otherwise restores where you were on this page last time */
    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
    /* coming back (the back button, or a swipe back) returns to the same spot on every page */
    on(window, 'pagehide', function () { try { sessionStorage.setItem(yKey(), String(Math.round(window.scrollY))); } catch (e) {} });
    var y = backY(), back = !!y;
    if (location.hash && !back) return;   /* an anchor still wins on a fresh visit */
    function top() {
      if (back && y) { try { window.scrollTo(0, y); } catch (e) {} return; }
      try { window.scrollTo(0, 0); } catch (e) {}
      [document.scrollingElement, document.documentElement, document.body].forEach(function (n) {
        if (n && n.scrollTop) n.scrollTop = 0;
      });
      /* the page may sit in a scrolling wrapper rather than scrolling the window */
      var n = $('.d3') || $('.ph') || document.body;
      while (n) { if (n.scrollTop) n.scrollTop = 0; n = n.parentNode; }
    }
    top();
    /* a browser that restores the old offset does it just after load, so go again */
    if (window.requestAnimationFrame) window.requestAnimationFrame(top);
    window.setTimeout(top, 90);
    on(window, 'load', top);
    /* a page still being built (photos, films, cards) can grow after load: hold the spot a little longer */
    if (back) { [300, 700, 1200].forEach(function (t) { window.setTimeout(function () { if (Math.abs(window.scrollY - y) > 4 && !moved) top(); }, t); }); }
    var moved = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { window.addEventListener(ev, function () { moved = true; }, { passive: true, once: true }); });
    /* a page brought back from the browser's memory is already where it was, so it is left alone */
  }

  /* ---------------------------------------------------------------- boot */
  function loadCatalogue() {
    return window.ME_catalog()
      .then(function (j) {
        DATA.pieces = j.pieces || [];
        DATA.by = {};
        DATA.pieces.forEach(function (p) {
          DATA.by[p.slug] = p;
          /* the Colour filter reads each colour's filter shade when the piece lists colours */
          var sh = (p.colours || []).map(function (c) { return c && c.filter; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
          if (sh.length) p.color = sh.join(', ');
          if (Array.isArray(p.materials)) p.materials = p.materialsText || p.materials.map(function (m) { return m && m.name; }).filter(Boolean).join(', ') || p.mat;
        });
        if (j.whatsapp) WA = j.whatsapp;
      })
      .catch(function () { /* the page still reads; only the live parts go quiet */ });
  }

  function start() {
    topOfPage();
    reveals();
    playFilms();
    stickyBar();
    navPanels();
    homeSliders();
    openSign();
    loadCatalogue().then(function () {
      if (PAGE === 'saved') savedPageWire();
      paintSaved();
      statementAdd();
      statementCards();
      styledInSpace();
      if (PAGE === 'piece') piecePage();
      else if (hasGrid() && ($('.d3-grid') || $('.ph .g2'))) { wireFilters(); lmRestore(); renderGrids(true); }
      lmBackScroll();
      if (location.hash === '#search' && hasGrid()) {
        if (phoneView()) openSheet(true);
        else { var q = $('#sh-q'); if (q) q.focus(); }
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* phone: the name in the bar goes home, and the row links stay short so each heading keeps to one line */
(function () {
  var B = window.BASE || '';
  function go() {
    document.querySelectorAll('.ph .bar .wm').forEach(function (w) {
      if (w.closest('a')) return;
      var a = document.createElement('a'); a.href = B + 'index.html'; a.setAttribute('aria-label', 'Maison \u00c9clat, home'); a.className = 'wm-a';
      w.parentNode.insertBefore(a, w); a.appendChild(w);
    });
    document.querySelectorAll('.ph .sh .hm-all').forEach(function (a) { if (/^See all/.test(a.textContent.trim())) a.textContent = 'See all'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* the atelier: one more link at the end of the desktop collection row */
(function(){
  function add(){
    [].forEach.call(document.querySelectorAll('.nv-ls'), function(n){
      if (n.querySelector('a[href$="customize.html"]')) return;
      var a = document.createElement('a'); a.className = 'nv-b nv-at'; a.href = (window.BASE || '') + 'customize.html'; a.textContent = 'Configurator';
      if (/customize\.html$/.test(location.pathname)) a.setAttribute('aria-current', 'page');
      n.appendChild(a);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();

/* the menu: each kind of piece opens its collections as photo cards (option B). The collections are the subcategories in Sanity,
   in the client's order; a kind with none opens nothing. A card's photo is the subcategory's own image, otherwise its first piece,
   otherwise a piece of that kind not already used on another card. */
(function () {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function src(u) { return !u ? '' : /^(https?:)?\/\//.test(u) ? u : (window.BASE || '') + u; }
  var here = (location.pathname.split('/').pop() || 'index.html');
  function ord(a, b) { return (a.oCat == null ? 1e9 : a.oCat) - (b.oCat == null ? 1e9 : b.oCat); }
  /* the collection tabs on a kind's own page follow the same list */
  function tabs(cols, label) {
    var nav = document.querySelector('.ct-tabs'), h1 = document.getElementById('ct-h1');
    if (!nav) {
      var box = h1 && h1.parentElement && h1.parentElement.parentElement && h1.parentElement.parentElement.parentElement; if (!box) return;
      var w = document.createElement('div'); w.className = 'px'; w.innerHTML = '<nav aria-label="Collections" class="ct-tabs"></nav>'; box.insertAdjacentElement('afterend', w); nav = w.firstChild;
    }
    nav.innerHTML = '<a aria-current="page" class="ct-t on" href="#all">All ' + esc(label.toLowerCase()) + '</a>' + cols.map(function (c) { return '<a aria-current="false" class="ct-t" href="#' + c.slug + '">' + esc(c.title) + '</a>'; }).join('');
    try { window.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) {}
  }
  function build(subs, pieces) {
    var by = {};
    subs.forEach(function (c) { (by[c.page] || (by[c.page] = [])).push(c); });
    Object.keys(by).forEach(function (pg) {
      var key = by[pg][0].key, kind = pieces.filter(function (p) { return p.cat === key; }).sort(ord), used = {};
      by[pg].forEach(function (c) {
        if (c.img) return;
        var mine = kind.filter(function (p) { return p.sub === c.title; })[0];
        if (mine) { c.pic = mine.v1 || mine.img; used[mine.slug] = 1; }
      });
      by[pg].forEach(function (c) {
        if (c.img || c.pic) return;
        var spare = kind.filter(function (p) { return !used[p.slug]; })[0];
        if (spare) { c.pic = spare.v1 || spare.img; used[spare.slug] = 1; }
      });
    });
    [].forEach.call(document.querySelectorAll('.nv-i'), function (it) {
      var b = it.querySelector('.nv-b'); if (!b) return;
      var href = b.getAttribute('href') || '', key = href.split('/').pop().split('#')[0], cols = by[key], p = it.querySelector('.nv-p');
      if (!cols) { if (p) p.remove(); if (key === here) { var t = document.querySelector('.ct-tabs'); if (t && t.parentElement) t.parentElement.remove(); } return; }
      if (!p) { p = document.createElement('div'); it.appendChild(p); }
      /* the collections listed on the left, a photo on the right; pointing at a name shows that collection's photo */
      p.className = 'nv-p';
      if (key === here) tabs(cols, b.textContent.trim());
      var all = 'All ' + esc(b.textContent.trim().toLowerCase());
      function card(c, cls) {
        var im = c.img || c.pic;
        return '<a class="nv-c ' + cls + '" href="' + esc(href) + '#' + c.slug + '"><span class="nv-sm">' + (im ? '<img src="' + esc(src(im)) + '" alt="' + esc(c.title) + '" loading="lazy" decoding="async">' : '') + '</span><span class="nv-sx"><span class="nv-sk">Collection</span><b>' + esc(c.title) + '</b></span></a>';
      }
      p.innerHTML = '<div class="nv-pw px two al"><div class="nv-col"><span class="nv-k">Collections</span>' + cols.map(function (c) {
        return '<a class="nv-pl" href="' + esc(href) + '#' + c.slug + '">' + esc(c.title) + '</a>';
      }).join('') + '<a class="nv-all" href="' + esc(href) + '"><span>' + all + '</span></a></div><div class="nv-pv">' + card(cols[0], 'def') + cols.map(function (c) { return card(c, 'nvpv'); }).join('') + '</div></div>';
    });
    /* the full-screen menu lists the same collections under each kind */
    [].forEach.call(document.querySelectorAll('.mn-r > .mn-rn'), function (a) {
      var href = a.getAttribute('href') || '', cols = by[href.split('/').pop()], r = a.parentElement, old = r.querySelector('.mn-rs');
      if (old) old.remove();
      if (!cols) return;
      var sp = document.createElement('span'); sp.className = 'mn-rs';
      sp.innerHTML = cols.map(function (c) { return '<a href="' + esc(href) + '#' + c.slug + '">' + esc(c.title) + '</a>'; }).join('');
      r.appendChild(sp);
    });
  }
  /* the dropdown's list and photo sit between the page edges and the nav links */
  function line() {
    [].forEach.call(document.querySelectorAll('.nv-pw.al'), function (w) {
      var nv = w.closest('.nv'), ls = nv && nv.querySelectorAll('.nv-ls .nv-b'), p = w.parentElement;
      if (!ls || ls.length < 2 || !ls[0].offsetWidth) { w.style.marginLeft = w.style.width = w.style.paddingLeft = w.style.paddingRight = ''; return; }
      w.style.marginLeft = w.style.width = w.style.paddingLeft = w.style.paddingRight = '';
      var a = ls[0].getBoundingClientRect(), z = ls[ls.length - 1].getBoundingClientRect(), r = p.getBoundingClientRect(), g = parseFloat(getComputedStyle(w).paddingLeft) || 0;
      /* halfway between the page edge and the nav links on each side */
      var L = (g + (a.left - r.left)) / 2, R = ((z.right - r.left) + (r.width - g)) / 2;
      w.style.paddingLeft = w.style.paddingRight = '0';
      w.style.marginLeft = L + 'px';
      w.style.width = (R - L) + 'px';
    });
  }
  window.addEventListener('resize', line);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(line);
  function go() {
    if (!window.ME_subs || !window.ME_catalog) return;
    Promise.all([window.ME_subs(), window.ME_catalog().catch(function () { return { pieces: [] }; })])
      .then(function (r) { build(r[0], (r[1] && r[1].pieces) || []); line(); }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

