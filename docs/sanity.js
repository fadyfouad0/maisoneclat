/* The pieces come from Sanity (project hnoq2gu0, dataset production), and only from Sanity.
   Every page asks window.ME_catalog() for the catalogue. It reads Sanity's public CDN once per page
   and turns each published product into the shape the pages already use. */
(function () {
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  var PROJECT = 'hnoq2gu0', DATASET = 'production', VERSION = 'v2025-01-01';
  var BASE = window.BASE || '';

  var Q = '*[_type == "product" && hidden != true && defined(slug.current)] | order(coalesce(order, 9999) asc, name asc){'
    + '"slug": slug.current, name, order, orderLabel, orderAll, "cat": category->title, "sub": subcategory->title, availability, statement, "stImg": statementImage.asset->url, styledInSpace, "room": styledInSpaceImage{"url": asset->url, hotspot, alt}, price, collection, supplier,'
    + ' materialLine, material, materialDetail, filterColours,'
    + ' "photos": coalesce(photos, [image] + coalesce(gallery, []))[defined(asset)]{"url": asset->url, "w": asset->metadata.dimensions.width,'
    + ' "h": asset->metadata.dimensions.height, hotspot, "bg": asset->metadata.palette.dominant.background,'
    + ' "dark": asset->metadata.palette.dominant.foreground == "#fff", alt},'
    + ' "lit": lit.asset->url, "unlit": unlit.asset->url, description,'
    + ' sizes[]{label, dimensions, details, price},'
    + ' colours[]{name, swatch, filter, inStock, "image": image.asset->url},'
    + ' materials[]{name, note, "image": image.asset->url},'
    + ' specs[]{label, value, title, text}}';

  /* the availability names in Sanity */
  var AV = { 'New': 'new', 'On display': 'show', 'In stock': 'order', 'Last piece': 'last' };

  /* Sanity's categories are documents ("Wall lights", "Chandeliers"); the site has six fixed pages */
  function cat(t) {
    var s = String(t || '').toLowerCase();
    if (/chandel/.test(s)) return 'Chandelier';
    if (/pendant/.test(s)) return 'Pendant';
    if (/wall|appli|sconce/.test(s)) return 'Applique';
    if (/table/.test(s)) return 'Table lamp';
    if (/floor/.test(s)) return 'Floor lamp';
    if (/outdoor|garden/.test(s)) return 'Outdoor';
    return t || '';
  }
  function egp(n) { return n == null || n === '' ? '' : 'EGP ' + Number(n).toLocaleString('en-US'); }
  /* Sanity's image CDN resizes and crops on the fly; the crop follows the hotspot she sets */
  function url(o, w, h) {
    if (!o || !o.url) return '';
    var u = o.url + '?auto=format&q=88&w=' + w;
    if (h) {
      u += '&h=' + h + '&fit=crop';
      if (o.hotspot && o.hotspot.x != null) u += '&crop=focalpoint&fp-x=' + (+o.hotspot.x).toFixed(3) + '&fp-y=' + (+o.hotspot.y).toFixed(3);
    }
    return u;
  }
  function one(u, w) { return u ? u + '?auto=format&q=90&fit=max&w=' + w : ''; }
  /* product page photos: the whole photo, full quality, never enlarged past its real size */
  function full(o) { return o && o.url ? one(o.url, 2400) : ''; }
  function uniq(a) { return a.filter(function (v, i) { return v && a.indexOf(v) === i; }); }

  function piece(d) {
    var ph = (d.photos || []).filter(function (x) { return x && x.url; });
    var p0 = ph[0] || {}, p1 = ph[1] || p0;
    var colours = (d.colours || []).filter(function (c) { return c && c.name; })
      .map(function (c) { return { name: c.name, swatch: c.swatch || '', image: one(c.image, 2400), filter: c.filter || '', inStock: c.inStock === true }; });
    var materials = (d.materials || []).filter(function (m) { return m && m.name; })
      .map(function (m) { return { name: m.name, note: m.note || '', image: one(m.image, 2400) }; });
    return {
      slug: d.slug, name: d.name || '', cat: cat(d.cat), oCat: num(d.order), oHome: num(d.orderLabel), oAll: num(d.orderAll),
      sub: d.sub || '', stImg: one(d.stImg, 1600),
      /* Styled in space: only when the switch is on and a room photo is uploaded. The hotspot she sets on the photo
         places the pin on the piece and keeps it in frame */
      styled: d.styledInSpace === true && !!(d.room && d.room.url),
      room: d.room && d.room.url ? { src: one(d.room.url, 1600), pos: d.room.hotspot && d.room.hotspot.x != null ? Math.round(d.room.hotspot.x * 100) + '% ' + Math.round(d.room.hotspot.y * 100) + '%' : '', alt: d.room.alt || '' } : null,
      /* the small card beside the room shows the piece's first photo; when that first photo is the room photo itself,
         it takes the next one, so the card never repeats the big photo */
      roomCard: url((d.room && d.room.url && p0.url === d.room.url && ph[1]) ? ph[1] : p0, 800, 800),
      mat: d.materialLine || d.material || '', materialsText: d.materialDetail || '', materials: materials,
      price: egp(d.price), label: AV[d.availability] || '', statement: !!d.statement,
      collection: d.collection || '', maker: d.collection || '', supplier: d.supplier || '', blurb: '', description: d.description || '',
      img: full(p0), imgs: ph.map(full),
      photos: ph.map(function (x) { return { u: full(x), w: false, ar: x.w && x.h ? x.w / x.h : 0 }; }),
      v1: url(p0, 900, 1125), v2: url(p1, 900, 1125), sq: url(p0, 800, 800),
      bg: p0.bg || '', dk: !!p0.dark, sqdk: !!p0.dark, fit: 'cover', ar: p0.w && p0.h ? p0.w / p0.h : 1,
      on: one(d.lit, 2400), off: one(d.unlit, 2400),
      sizes: (d.sizes || []).filter(function (s) { return s && s.label; }).map(function (s) { return { label: s.label, detail: s.dimensions || s.details || '', price: egp(s.price) }; }),
      colours: colours, finishes: [],
      color: uniq((d.filterColours || []).concat(colours.map(function (c) { return c.filter; }))).join(', '),
      specs: (d.specs || []).map(function (r) { return { k: r.label || r.title || '', v: r.value || r.text || '' }; }).filter(function (r) { return r.k && r.v; }),
      href: 'piece.html?p=' + encodeURIComponent(d.slug)
    };
  }

  function fromSanity() {
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 7000);
    var u = 'https://' + PROJECT + '.apicdn.sanity.io/' + VERSION + '/data/query/' + DATASET + '?perspective=published&query=' + encodeURIComponent(Q);
    return fetch(u, ctl ? { signal: ctl.signal } : {}).then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('sanity ' + r.status); return r.json(); })
      .then(function (j) { return { pieces: (j.result || []).map(piece).filter(function (p) { return p.slug && p.name && p.img; }), source: 'sanity' }; });
  }
  /* one request per page, shared by every script on it; nothing is kept between pages,
     so a change published in the Studio shows on the next page load */
  var cache = null;
  window.ME_catalog = function () {
    if (!cache) {
      cache = fromSanity().then(function (j) { window.ME_source = 'sanity'; return JSON.stringify(j); }, function (err) {
        /* the design preview on claude.ai can't reach Sanity, so it carries its own copy (preview-data.json).
           That file is never deployed: on the live site this request finds nothing and the error stands. */
        return fetch(BASE + 'preview-data.json').then(function (r) { if (!r.ok) throw err; return r.json(); })
          .then(function (j) { window.ME_source = 'preview'; j.source = 'preview'; return JSON.stringify(j); });
      }).catch(function (err) {
        window.ME_source = 'error';
        if (window.console) console.error('Maison Éclat: could not load the pieces from Sanity.', err);
        return JSON.stringify({ pieces: [], source: 'error' });
      });
    }
    /* each caller gets its own copy, so one page script can't change what another sees */
    return cache.then(function (s) { return JSON.parse(s); });
  };

  /* categories: names, order and the two photos (cover = the top of the category page,
     image = the card under "Discover other categories") */
  var PAGE = { 'Chandelier': 'chandeliers.html', 'Pendant': 'pendants.html', 'Applique': 'appliques.html', 'Table lamp': 'table-lamps.html', 'Floor lamp': 'floor-lamps.html', 'Outdoor': 'outdoor.html' };
  var CQ = '*[_type == "category"] | order(coalesce(order, 99) asc){title, singular,'
    + ' "cover": coverImage{"url": asset->url, hotspot, alt}, "image": image{"url": asset->url, hotspot, alt}}';
  function pos(o) { return o && o.hotspot && o.hotspot.x != null ? Math.round(o.hotspot.x * 100) + '% ' + Math.round(o.hotspot.y * 100) + '%' : ''; }
  var ccache = null;
  window.ME_categories = function () {
    if (!ccache) {
      var u = 'https://' + PROJECT + '.apicdn.sanity.io/' + VERSION + '/data/query/' + DATASET + '?perspective=published&query=' + encodeURIComponent(CQ);
      ccache = fetch(u).then(function (r) { if (!r.ok) throw new Error('sanity ' + r.status); return r.json(); }).then(function (j) {
        return (j.result || []).map(function (c) {
          var k = cat(c.title);
          return { key: k, page: PAGE[k] || '', title: c.title || '', singular: c.singular || '',
            cover: c.cover && c.cover.url ? { src: c.cover.url + '?auto=format&q=90&fit=max&w=2400', pos: pos(c.cover), alt: c.cover.alt || '' } : null,
            image: c.image && c.image.url ? { src: url(c.image, 900, 1125), alt: c.image.alt || '' } : null };
        }).filter(function (c) { return c.page; });
      }).catch(function (err) { if (window.console) console.error('Maison Éclat: could not load the categories from Sanity.', err); return []; });
    }
    return ccache;
  };

  /* subcategories are the collections inside a kind (Classic, Modern, Glass under Chandeliers):
     the menu cards and the tabs on a kind's page. Image is optional; order is the client's. */
  var SQ = '*[_type == "subcategory" && defined(title)] | order(coalesce(order, 99) asc, title asc){title, order, "cat": parent->title, "img": image{"url": asset->url, hotspot}}';
  var scache = null;
  window.ME_subs = function () {
    if (!scache) {
      var u = 'https://' + PROJECT + '.apicdn.sanity.io/' + VERSION + '/data/query/' + DATASET + '?perspective=published&query=' + encodeURIComponent(SQ);
      scache = fetch(u).then(function (r) { if (!r.ok) throw new Error('sanity ' + r.status); return r.json(); }).then(function (j) { return j.result || []; }, function (err) {
        /* the design preview can't reach Sanity; its own copy may carry the list */
        return fetch(BASE + 'preview-data.json').then(function (r) { if (!r.ok) throw err; return r.json(); }).then(function (j) { return j.subs || []; });
      }).then(function (list) {
        return list.map(function (c) {
          var k = cat(c.cat);
          return { key: k, page: PAGE[k] || '', title: c.title || '', order: num(c.order),
            slug: String(c.title || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
            img: c.img && c.img.url ? (/^https?:/.test(c.img.url) ? url(c.img, 900, 1125) : c.img.url) : '' };
        }).filter(function (c) { return c.page && c.title; });
      }).then(function (list) {
        /* the Collection filter lists the names in the client's order */
        var o = {}; list.forEach(function (c) { if (!(c.title in o)) o[c.title] = c.order != null ? c.order : 99; }); window.ME_subOrder = o;
        if (window.ME_filterPaint) window.ME_filterPaint();
        return list;
      }).catch(function (err) { if (window.console) console.error('Maison Éclat: could not load the subcategories from Sanity.', err); return []; });
    }
    return scache;
  };

  /* a category page's top photo comes from its Cover image in Sanity */
  function heroes() {
    var here = location.pathname.split('/').pop();
    var ims = document.querySelectorAll('.ch-ph > img[data-cat-cover], .ph-band > img[data-cat-cover]');
    if (!ims.length) return;
    window.ME_categories().then(function (cs) {
      var c = cs.filter(function (x) { return x.page === here; })[0];
      [].forEach.call(ims, function (im) {
        if (c && c.cover) { im.src = c.cover.src; if (c.cover.pos) im.style.objectPosition = c.cover.pos; if (c.cover.alt) im.alt = c.cover.alt; }
        else im.src = im.getAttribute('data-cat-cover');   /* nothing uploaded yet: the photo the page shipped with */
        im.removeAttribute('data-cat-cover');
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', heroes); else heroes();

  /* homepage rows (New arrivals, On display, In stock) follow the availability set in Sanity */
  function rows() {
    var R = [['#d3-new', 'new'], ['#d3-now', 'show'], ['#d3-order', 'order'],
      ['section[aria-labelledby="s-new"]', 'new'], ['section[aria-labelledby="s-now"]', 'show'], ['section[aria-labelledby="s-ord"]', 'order']];
    if (!document.querySelector('#d3-new, section[aria-labelledby="s-new"]')) return;
    window.ME_catalog().then(function (D) {
      if (D.source !== 'sanity') return;
      R.forEach(function (r) {
        var sec = document.querySelector(r[0]); if (!sec) return;
        var cards = [].slice.call(sec.querySelectorAll('.kc')), list = D.pieces.filter(function (p) { return p.label === r[1]; });
        /* each homepage row has its own order (Order on the homepage), falling back to the category order */
        list = list.map(function (p, i) { return [p, i]; }).sort(function (x, y) { var a = x[0].oHome != null ? x[0].oHome : (x[0].oCat != null ? x[0].oCat : 9999), b = y[0].oHome != null ? y[0].oHome : (y[0].oCat != null ? y[0].oCat : 9999); return a - b || x[1] - y[1]; }).map(function (x) { return x[0]; });
        if (!list.length) { sec.hidden = true; return; }
        cards.forEach(function (c, i) {
          var p = list[i]; if (!p) { c.hidden = true; return; }
          var a = c.matches('a') ? c : c.querySelector('a'), im1 = c.querySelector('.im1'), im2 = c.querySelector('.im2');
          var b = c.querySelector('.kc-cap b'), s = c.querySelector('.kc-cap span'), sv = c.querySelector('[data-slug]');
          var old = im1 ? im1.alt : '';
          if (a) a.href = BASE + p.href;
          if (im1) { im1.src = p.v1 || p.img; im1.alt = p.name; }
          if (im2) { if (im2.getAttribute('src')) im2.src = p.v2; im2.setAttribute('data-src', p.v2); }
          if (b) b.textContent = p.name;
          if (s) s.textContent = p.cat;
          var cap = c.querySelector('.kc-cap');
          if (cap) { var pe = cap.querySelector('em'); if (!pe) { pe = document.createElement('em'); cap.appendChild(pe); } pe.textContent = p.price || ''; }
          if (sv) { sv.setAttribute('data-slug', p.slug); if (old) sv.setAttribute('aria-label', sv.getAttribute('aria-label').replace(old, p.name)); }
        });
      });
      document.dispatchEvent(new CustomEvent('me:catalog', { detail: D.source }));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rows); else rows();
})();
