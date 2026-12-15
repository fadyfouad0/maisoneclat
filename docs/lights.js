/* All pieces: every card shows the piece's best 4:5 photograph, a second one on hover (swipe on phones),
   and one filter bar that stays in reach: search, categories with live counts, Baccarat, sort, and what is applied. */
(function () {
  /* All pieces and the six category pages */
  if (!document.querySelector('[data-page="collection"],[data-page="Chandelier"],[data-page="Pendant"],[data-page="Applique"],[data-page="Table lamp"],[data-page="Floor lamp"],[data-page="Outdoor"]')) return;

  /* ---------------------------------------------------------------- the cards */
  window.ME_cardHook = function (node, p) {
    var im = node.querySelector('img'); if (!im || !p.v1) return;
    if (window.ME_set) window.ME_set(im, p.v1); else im.src = p.v1;
    im.classList.add('im1');
    var wrap = im.parentNode;
    var b = document.createElement('img');
    b.className = 'rp im2'; b.alt = ''; b.loading = 'lazy'; b.decoding = 'async';
    if (window.ME_later) window.ME_later(b, p.v2); else b.src = p.v2;
    wrap.insertBefore(b, im.nextSibling);
    var d = document.createElement('span'); d.className = 'kd'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i><i></i>';
    wrap.appendChild(d);
    var sv = node.querySelector('.pc-sv');   /* phone: keep the heart still while the photographs swipe */
    if (sv && sv.parentNode === wrap) { node.style.position = 'relative'; node.insertBefore(sv, wrap.nextSibling); }
    node.classList.add('kc2'); node.classList.remove('pdk');
    /* the lights on/off switch lives on the piece page only; the cards keep their two photographs */
  };

  /* light switch: one switch at the top of the page turns every piece on or off at once.
     Only pieces with a light-off and a light-on photo in Sanity take part; the others stay as they are.
     The choice is kept while browsing, so the next category opens the same way. */
  var BULB = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M8 1.8a4.2 4.2 0 0 0-2.4 7.65c.5.36.8.9.8 1.5v.55h3.2v-.55c0-.6.3-1.14.8-1.5A4.2 4.2 0 0 0 8 1.8z"/><path d="M6.4 13.4h3.2M6.9 14.9h2.2"/></svg>';
  var LKEY = 'me.lights';
  function small(u) { return /[?&]w=\d+/.test(u) ? u.replace(/([?&]w=)\d+/, '$11000') : u; }
  function lightsOn() { return document.documentElement.classList.contains('lights-on'); }
  function setLights(on) {
    document.documentElement.classList.toggle('lights-on', on);
    try { sessionStorage.setItem(LKEY, on ? '1' : '0'); } catch (e) {}
    [].forEach.call(document.querySelectorAll('.fb-lt'), function (b) { b.setAttribute('aria-checked', String(on)); b.querySelector('.fb-lt-t').textContent = on ? 'Lights on' : 'Lights off'; });
  }
  try { if (sessionStorage.getItem(LKEY) === '1') document.documentElement.classList.add('lights-on'); } catch (e) {}
  function lightSwitch(node, wrap, im, p) {
    if (!p.on || !p.off || node.classList.contains('has-lsw')) return;
    if (window.ME_set) window.ME_set(im, small(p.off)); else im.src = small(p.off);
    var lit = document.createElement('img');
    var phone = getComputedStyle(wrap).overflowX === 'auto' || wrap.classList.contains('pc-m');
    lit.className = phone ? 'kc-lit' : 'rp kc-lit'; lit.alt = ''; lit.loading = 'lazy'; lit.decoding = 'async'; lit.src = small(p.on);
    wrap.insertBefore(lit, im.nextSibling);
    node.classList.add('has-lsw');
    showSwitch();
  }
  function showSwitch() { [].forEach.call(document.querySelectorAll('.fb-lt'), function (b) { b.hidden = !document.querySelector('.has-lsw'); }); }
  document.addEventListener('scroll', function (e) {
    var m = e.target; if (!m.classList || !m.querySelector) return;
    var d = m.querySelectorAll(':scope > .kd i'); if (d.length < 2) return;
    var on = m.scrollLeft > m.clientWidth / 2; d[0].style.opacity = on ? .5 : 1; d[1].style.opacity = on ? 1 : .5;
  }, true);


  /* ---------------------------------------------------------------- the filter bar (option B) */
  var AVN = { 'New': 'new', 'On display': 'show', 'In stock': 'order', 'Last piece': 'last' };
  var GROUPS = [['sub', 'Collection'], ['av', 'Availability'], ['mat', 'Material'], ['clr', 'Colour']];
  /* a category page has its own collection tabs, so the Collection filter is only on All pieces */
  if (!document.querySelector('[data-page="collection"]')) GROUPS = GROUPS.slice(1);
  var SW = { Amber: '#c8873a', Black: '#141414', Blue: '#3e5f8a', Brown: '#6b4a32', Clear: 'clear', Gold: '#c9a24a', Green: '#5d7a4f', Natural: '#cbb48f', Red: '#a8322d', Silver: '#c3c3c3', Smoke: '#6e6a66', White: '#ffffff', Yellow: '#e3c33a' };
  var DN = '<svg viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg>';
  var X = '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M2 2l6 6M8 2L2 8"/></svg>';
  var SORTS = [['feat', 'Featured'], ['az', 'Name, A to Z'], ['za', 'Name, Z to A']];
  var F, bars = [], open = null, KEY = 'maison-eclat.fb.' + (document.querySelector('[data-page]') || {}).getAttribute('data-page');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sw(c) { return SW[c] === 'clear' ? '<span class="fb-sw clear"></span>' : '<span class="fb-sw" style="background:' + (SW[c] || '#ccc') + '"></span>'; }
  function vals(k) {
    var o = (F.opts()[k] || []).slice();
    if (k === 'sub') { var R = window.ME_subOrder || {}; o.sort(function (a, b) { return (a in R ? R[a] : 99) - (b in R ? R[b] : 99) || a.localeCompare(b); }); }
    return k === 'av' ? o.map(function (n) { return [AVN[n], n]; }) : o.map(function (v) { return [v, v]; });
  }
  function nameOf(k, v) { var r = vals(k).filter(function (x) { return x[0] === v; })[0]; return r ? r[1] : v; }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(F.state.multi)); } catch (e) {} }
  function load() { try { var o = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (o && o.av) { o.sub = GROUPS[0][0] === 'sub' ? (o.sub || []) : []; F.state.multi = o; } } catch (e) {} }

  function paint() {
    if (!F) return;
    var M = F.state.multi, n = F.count(), all = F.total(), pills = [];
    GROUPS.forEach(function (g) { M[g[0]].forEach(function (v) { pills.push('<button type="button" class="fb-pill" data-k="' + g[0] + '" data-v="' + esc(v) + '">' + esc(nameOf(g[0], v)) + X + '<span class="fb-sr">Remove</span></button>'); }); });
    bars.forEach(function (b) {
      b.dd.innerHTML = GROUPS.map(function (g) {
        var list = vals(g[0]); if (!list.length) return '';
        var k = M[g[0]].length, isOpen = open && open.bar === b && open.k === g[0];
        return '<div class="fb-dd' + (isOpen ? ' open' : '') + '"><button type="button" class="fb-tg' + (k ? ' on' : '') + '" data-dd="' + g[0] + '" aria-expanded="' + isOpen + '" aria-haspopup="true">' + g[1] + (k ? '<i>' + k + '</i>' : '') + DN + '</button>'
          + '<div class="fb-pop' + (list.length > 8 ? ' cols' : '') + '" role="menu" aria-label="' + g[1] + '">' + (b.phone ? '<button type="button" class="fb-done" data-done>Done</button>' : '')
          + list.map(function (x) { var on = M[g[0]].indexOf(x[0]) > -1, c = F.countIf(g[0], x[0]); return '<button type="button" class="fb-it" role="menuitemcheckbox" aria-checked="' + on + '" data-k="' + g[0] + '" data-v="' + esc(x[0]) + '"' + (!on && !c ? ' disabled' : '') + '>' + '<span>' + esc(x[1]) + '</span><em>' + c + '</em></button>'; }).join('')
          + '</div></div>';
      }).join('');
      b.n.textContent = n === all ? all + ' pieces' : n + ' of ' + all + ' pieces';
      b.sel.value = F.state.sort;
      b.pills.innerHTML = pills.join('') + (pills.length > 1 ? '<button type="button" class="fb-clr" data-clear>Clear all</button>' : '');
      b.pills.hidden = !pills.length;
      if (open && open.bar === b && open.focus) { var f = b.dd.querySelector('[data-k="' + open.k + '"][data-v="' + open.focus + '"]'); if (f) f.focus(); }
    });
  }
  window.ME_filterPaint = paint;

  function build(phone) {
    var el = document.createElement('div');
    el.className = 'fb' + (phone ? ' fb-ph' : ' px');
    el.innerHTML = '<div class="fb-row"><div class="fb-dds" role="group" aria-label="Filter"></div><span class="fb-sp"></span><span class="fb-n" aria-live="polite"></span>'
      + '<button type="button" class="fb-lt" role="switch" aria-checked="' + lightsOn() + '" hidden><span class="fb-lt-t">' + (lightsOn() ? 'Lights on' : 'Lights off') + '</span><span class="fb-lt-b">' + BULB + '</span></button>'
      + '<label class="fb-s"><span>Sort</span><select aria-label="Sort the pieces">' + SORTS.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select>' + DN + '</label></div>'
      + '<div class="fb-pills" hidden></div>';
    var b = { phone: !!phone, el: el, dd: el.querySelector('.fb-dds'), n: el.querySelector('.fb-n'), sel: el.querySelector('select'), pills: el.querySelector('.fb-pills') };
    b.sel.addEventListener('change', function () { F.state.sort = b.sel.value; F.render(); });
    el.addEventListener('click', function (e) {
      e._fb = true;
      if (e.target.closest('.fb-lt')) { setLights(!lightsOn()); return; }
      /* phone sheet: Done, or a tap on the shade behind it, closes it */
      if (e.target.closest('[data-done]') || (b.phone && open && open.bar === b && !e.target.closest('.fb-pop') && !e.target.closest('[data-dd]'))) { open = null; paint(); return; }
      /* a click anywhere in the bar outside the open menu closes it too */
      if (open && !e.target.closest('.fb-dd')) { open = null; paint(); }
      var t = e.target.closest('[data-dd]');
      if (t) { var k = t.getAttribute('data-dd'); open = open && open.bar === b && open.k === k ? null : { bar: b, k: k }; paint(); return; }
      var it = e.target.closest('.fb-it, .fb-pill');
      if (it && !it.disabled) {
        var key = it.getAttribute('data-k'), v = it.getAttribute('data-v'), a = F.state.multi[key].slice(), i = a.indexOf(v);
        if (i > -1) a.splice(i, 1); else a.push(v);
        F.state.multi[key] = a;
        if (open && it.classList.contains('fb-it')) open.focus = v;
        save(); F.render(); return;
      }
      if (e.target.closest('[data-clear]')) { F.state.multi = { av: [], mat: [], clr: [], sub: [] }; save(); F.render(); }
    });
    return b;
  }
  function close() { if (open) { var b = open.bar, k = open.k; open = null; paint(); var t = b.dd.querySelector('[data-dd="' + k + '"]'); if (t) t.focus(); } }
  document.addEventListener('click', function (e) { if (open && !e._fb) { open = null; paint(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
    if (!open || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    var items = [].slice.call(open.bar.dd.querySelectorAll('.fb-dd.open .fb-it:not([disabled])')); if (!items.length) return;
    e.preventDefault(); var i = items.indexOf(document.activeElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
  });

  function mount() {
    F = window.ME_filter; if (!F) return;
    load();
    /* a link from the homepage (collection.html#new, #in-stock) arrives with that availability picked in the bar */
    var HAV = { 'new': 'new', 'on-display': 'show', 'in-stock': 'order', 'last-piece': 'last' }[(location.hash || '').slice(1)];
    if (HAV) { F.state.av = 'All'; F.state.multi.av = [HAV]; F.state.multi.mat = []; F.state.multi.clr = []; F.state.multi.sub = []; save(); }
    var cf = document.querySelector('.d3 section.cf');
    if (cf) { var d = build(false); cf.parentNode.insertBefore(d.el, cf); bars.push(d); }
    var fl = document.querySelector('.ph .fl');
    if (fl) { var p = build(true); fl.parentNode.insertBefore(p.el, fl); bars.push(p); }
    document.documentElement.classList.add('has-fb');
    showSwitch();
    F.render(true);
  }
  if (document.readyState === 'complete') setTimeout(mount, 0); else window.addEventListener('load', function () { setTimeout(mount, 0); });
})();
