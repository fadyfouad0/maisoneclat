/* The simple product page: photo on the left, the piece on the right.
   Everything comes from Sanity through ME_catalog(); a picker or a detail shows only when the piece has it. */
(function () {
  var slug = window.PIECE;
  if (!slug) { try { slug = new URLSearchParams(location.search).get('p'); } catch (e) {} }
  if (!slug || !window.fetch) return;
  var BASE = window.BASE || '', WA = 'https://wa.me/201111863064';
  var CAT = { 'Chandelier': ['chandeliers.html', 'Chandeliers'], 'Pendant': ['pendants.html', 'Pendants'], 'Wall light': ['wall-lights.html', 'Wall lights'], 'Applique': ['appliques.html', 'Appliques'],
    'Table lamp': ['table-lamps.html', 'Table lamps'], 'Floor lamp': ['floor-lamps.html', 'Floor lamps'], 'Outdoor': ['outdoor.html', 'Outdoor'] };
  var HEX = { red: '#8E3B2F', green: '#5F6B4B', beige: '#CDB894', black: '#141010', white: '#F4F1EC', brown: '#6B4A33', grey: '#8D8A85', gray: '#8D8A85', gold: '#B9975B', brass: '#B08D57', chrome: '#C3C7C9', silver: '#C3C7C9', bronze: '#7A5A3C', blue: '#3E5A78', 'navy blue': '#25324A', orange: '#C8743A', yellow: '#D9B441', mustard: '#C89B2E', pink: '#D9A3A6', burgundy: '#5E1F26', maroon: '#5E1F26', terracotta: '#B5603E', almond: '#E3D3BC', clear: '#E9EEF0', amber: '#C88A3A', smoked: '#6C6862', plum: '#5A3150', 'matte black': '#1c1a18', 'matte bronze': '#6E5641', 'matte white': '#EEEAE4', 'matte gold': '#B39560', 'glossy chrome': '#C3C7C9', 'glossy black': '#141010', 'glossy white': '#F4F1EC', 'glossy green': '#3E5A3A', 'light blue': '#9DB7CF', 'dark plum': '#4A2742', 'dark grey': '#4C4A47', 'light grey': '#BDBAB4', 'grey blue': '#6F8293', 'navy': '#25324A', 'fumé': '#6C6862', 'transparent': '#E9EEF0', 'steel': '#9EA3A6', 'stainless steel': '#B7BBBD', 'smoky grey': '#6C6862', 'smoky gold': '#9C8457', 'blue smoked': '#5D6E80', 'white smoked': '#D9D6D0', nickel: '#A8A9A4', crystal: '#E9EEF0', azure: '#6FA3C8', frosted: '#E4E6E4', smoky: '#6C6862' };
  /* any colour name finds a circle: exact first, then without words like "dark", "glossy" or "frosted",
     made darker or lighter when the name says so, so one unusual name never turns every circle into words */
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    function m(c){ return Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k); }
    return '#' + [m(r), m(g), m(b)].map(function (c) { return ('0' + c.toString(16)).slice(-2); }).join(''); }
  function hexOf(name) {
    var n = String(name || '').toLowerCase().trim(); if (HEX[n]) return HEX[n];
    if (n.indexOf(':') > -1) n = n.split(':')[1];
    n = n.split(/\s+and\s+|,|\//)[0].trim(); if (HEX[n]) return HEX[n];
    var k = /\bdark\b|\bdeep\b/.test(n) ? -.35 : /\blight\b|\bpale\b/.test(n) ? .4 : 0;
    var w = n.replace(/\b(dark|deep|light|pale|glossy|matte|satin|frosty|frosted|transparent|smoky|smoked|plated|brushed|polished)\b/g, ' ').trim().split(/\s+/);
    for (var i = w.length - 1; i >= 0; i--) if (HEX[w[i]]) return k ? shade(HEX[w[i]], k) : HEX[w[i]];
    w = n.split(/\s+/);
    for (var j = w.length - 1; j >= 0; j--) if (HEX[w[j]]) return HEX[w[j]];
    return '';
  }
  var MAP = 'https://www.google.com/maps/dir/?api=1&destination=30.021725,31.428335';
  var WM = 'assets/wordmark.png';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* pieces that have a builder in the atelier get a way in from their page */
  var BUILD = {
    'bomma-pebbles-large': ['p', 'Personalize this piece to your taste, see it lit, and send your configuration to our team.'],
    'bocci': ['c', 'Personalize this piece to your taste, see it lit, and send your configuration to our team.'],
    'dali': ['f', 'Personalize this piece to your taste, see it lit, and send your configuration to our team.'],
    'noctambule': ['gf', 'Personalize this piece to your taste, see it lit, and send your configuration to our team.'],
    'noctambule-suspension-lamp-with-bowl': ['gp', 'Personalize this piece to your taste, see it lit, and send your configuration to our team.'],
    'the-glass-dome-i': ['gp', 'Personalize this piece to your taste, see it lit, and send your configuration to our team.'],
    'sculptural-flocking-glass-stick': ['sw', 'Personalize this piece to your taste, see it lit, and send your configuration to our team.'],
    'vargov-sculptural-glass-composition': ['bo', 'Personalize this piece to your taste, see it lit, and send your configuration to our team.'],
    'vargov-sculptural-ribbon-composition': ['rp', 'Personalize this piece to your taste, see it lit, and send your configuration to our team.'],
    'vargov-sculptural-glass-composition-02': ['fl', 'Personalize this piece to your taste, see it lit, and send your configuration to our team.']
  };
  function atelier(p) {
    var b = BUILD[p.slug]; if (!b) return '';
    return '<a class="spp-atl" href="' + BASE + 'customize.html?b=' + b[0] + '"><span class="spp-atl-t"><b>Create your vision</b><small>' + esc(b[1]) + '</small></span><span class="spp-atl-go">Explore configurator</span></a>';
  }
  function dd(s) { return String(s == null ? '' : s).replace(/Ø\s*/g, 'D'); }
  /* sizes in the catalogue are in millimetres; say so when no unit is written */
  function mm(s) { s = String(s == null ? '' : s).trim(); return /\d$/.test(s) && !/(mm|cm|m|in|")$/i.test(s) ? s + ' mm' : s; }
  function onReq(s) { return !s || /request/i.test(s); }

  window.ME_catalog().then(function (D) {
    var all = D.pieces || [], p = all.filter(function (x) { return x.slug === slug; })[0];
    if (p) build(p, all, D.whatsapp || WA); else missing();
  }).catch(function () { missing(); });

  /* a link to a piece that is not in the catalogue: say so, and point to the collection */
  function missing() {
    if (document.querySelector('.spp-nf')) return;
    var root = document.createElement('div');
    root.className = 'spp';
    root.innerHTML = '<main class="spp-main spp-px spp-nf"><div><p class="spp-crm"><a href="' + BASE + 'collection.html">Collection</a></p>'
      + '<h1>We could not find this piece.</h1><p>It may have left the collection, or the link is not quite right. Everything we show is on the collection page.</p>'
      + '<a class="spp-go" href="' + BASE + 'collection.html">See all pieces</a></div></main>';
    document.documentElement.classList.add('spp-on');
    document.title = 'Piece not found | Maison Éclat';
    var d3 = document.querySelector('.d3'), ph = document.querySelector('.ph');
    function place() {
      var phone = ph && (!d3 || getComputedStyle(d3).display === 'none');
      var tree = phone ? ph : d3, top = phone ? ph.querySelector('.bar') : d3.querySelector('header') || d3.querySelector('.nv');
      if (tree && top && top.nextSibling !== root) tree.insertBefore(root, top.nextSibling);
    }
    place(); addEventListener('resize', place);
  }

  function priceHTML(s) {
    if (onReq(s)) return '<span>Price</span><b>On request</b>';
    var from = /^from\s*/i.test(s);
    return '<span>' + (from ? 'From' : 'Price') + '</span><b>' + esc(s.replace(/^from\s*/i, '')) + '</b>';
  }

  function build(p, all, wa) {
    var cn = document.querySelector('link[rel=canonical]'); if (cn) cn.href = cn.href.split('?')[0] + '?p=' + encodeURIComponent(p.slug);
    var photos = (p.photos && p.photos.length ? p.photos.map(function (o) { return o.u; }) : (p.imgs && p.imgs.length ? p.imgs : [p.img])).filter(Boolean);
    /* light switch: with both a light-off and a light-on photo in Sanity, the light-off one leads the gallery
       and a switch on it turns the light on; pieces without the pair are left exactly as they are */
    var pair = p.on && p.off ? { on: p.on, off: p.off } : null;
    if (pair) photos = [pair.off].concat(photos.filter(function (u) { return u !== pair.off && u !== pair.on; }));
    var sizes = (p.sizes || []).filter(function (s) { return s && s.label; }).map(function (s) { return { label: dd(s.label), detail: mm(dd(s.detail)), price: s.price }; });
    /* colours: each can carry its own photo (from Sanity); older pieces list finishes without one */
    var fins = (p.colours && p.colours.length ? p.colours : (p.finishes || [])).filter(function (f) { return f && f.name; })
      .map(function (f) { return { name: f.name, hex: f.swatch || f.hex || hexOf(f.name), img: f.image || '', stock: f.inStock === true }; });
    var swatch = false; /* colours read as words: the client asked for names, not circles */
    /* a piece made of two parts, entered in Sanity as "Leather: black, brown" and "Glass: clear, orange",
       gets one picker per part instead of two long buttons */
    var groups = fins.length > 0 && fins.every(function (f) { return /^\s*[^:,]{1,30}:\s*\S/.test(f.name); }) ? fins.map(function (f) {
      var m = f.name.match(/^\s*([^:]+):\s*(.+)$/);
      return { label: m[1].trim().charAt(0).toUpperCase() + m[1].trim().slice(1), opts: m[2].split(/\s*,\s*|\s+and\s+/).map(function (o) { o = o.trim(); return o.charAt(0).toUpperCase() + o.slice(1); }).filter(Boolean) };
    }) : null, gsel = groups ? groups.map(function () { return 0; }) : [];
    if (groups) fins = [];
    /* materials: a list with photos and a note, or one line of text */
    var mtl = Array.isArray(p.materials) ? p.materials.filter(function (m) { return m && m.name; }).map(function (m) { return { name: m.name, img: m.image || '', note: m.note || '' }; }) : [];
    var matLine = p.materialsText || (mtl.length ? mtl.map(function (m) { return m.name; }).join(', ') : (typeof p.materials === 'string' && p.materials) || p.mat);
    var mtlPh = false; /* materials read as words, like the colours; a material's photo still shows when it is picked */
    /* a colour's or a material's photo joins the photographs, and picking it shows it */
    /* the gallery is the piece's Photos in Sanity, nothing else. A colour's or a material's own photo is shown
       in the frame when that option is picked, but is not added to the thumbnails, the arrows or the count. */
    var n = photos.length;
    fins.concat(mtl).forEach(function (o) { if (o.img && photos.indexOf(o.img) < 0) photos.push(o.img); });
    var specs = p.specs || [], cat = CAT[p.cat] || ['collection.html', 'Collection'];
    var catWord = (p.cat || 'piece').toLowerCase();

    /* details: only what the catalogue has */
    var dimK = /diam|drop|height|width|length|depth|size|cable/i, litK = /light|bulb|lamp|kelvin|lumen|dimm/i, matK = /material|finish|glass|metal/i, ordK = /lead|deliver|install/i;
    /* a plain "Size" or "Material" row shows just its value: the section title already says what it is */
    function rows(list) { return list.filter(function (r) { return r && r[1]; }).map(function (r) { return /^\s*(size|material)\s*$/i.test(r[0]) ? '<div class="spp-v"><dd>' + esc(r[1]) + '</dd></div>' : '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join(''); }
    var secs = [];
    var dims = sizes.length > 1 ? sizes.map(function (s) { return [s.label, s.detail]; }) : [];
    dims = dims.concat((sizes.length === 1 ? [[sizes[0].label, sizes[0].detail]] : []).concat(specs.filter(function (r) { return dimK.test(r.k); }).map(function (r) { return [r.k, mm(dd(r.v))]; })));
    if (dims.length) secs.push(['Dimensions', rows(dims)]);
    var mats = [['Material', matLine]].concat(specs.filter(function (r) { return matK.test(r.k) && r.v !== p.mat; }).map(function (r) { return [r.k, r.v]; }));
    if (rows(mats)) secs.push(['Materials', rows(mats)]);   /* no material in Sanity: no Materials section */   /* colours are picked above the button, not listed here */
    var lit = specs.filter(function (r) { return litK.test(r.k); }).map(function (r) { return [r.k, r.v]; });
    if (lit.length) secs.push(['Light', rows(lit)]);
    var ord = specs.filter(function (r) { return ordK.test(r.k); }).map(function (r) { return [r.k, r.v]; });
    secs.push(['Delivery and installation', (ord.length ? '<dl>' + rows(ord) + '</dl>' : '') + '<p' + (ord.length ? ' style="margin-top:10px"' : '') + '>Delivery and installation by our team are available at an additional charge.</p>']);

    /* more pieces: same kind first */
    /* "More pendants": the first four of the same kind, by the client's Display order - category */
    var rel = all.map(function (x, k) { return [x, k]; }).filter(function (e) { return e[0].slug !== p.slug && e[0].cat === p.cat; })
      .sort(function (a, b) { var oa = a[0].oCat == null ? 1e9 : a[0].oCat, ob = b[0].oCat == null ? 1e9 : b[0].oCat; return oa - ob || a[1] - b[1]; })
      .map(function (e) { return e[0]; }).slice(0, 4);

    var h = '<main class="spp-main spp-px">'
      /* thumbnails in a column beside the photo, as on a shop's product page */
      + '<div class="spp-ph' + (n > 1 ? ' has-th' : '') + '">'
      + (n > 1 ? '<div class="spp-tc"><div class="spp-th" role="group" aria-label="Choose a photograph">'
        + photos.slice(0, n).map(function (u, k) { return '<button type="button" data-k="' + k + '" aria-label="Photograph ' + (k + 1) + '"><img crossorigin="anonymous" src="' + BASE + esc(u) + '" alt=""></button>'; }).join('') + '</div><button type="button" class="spp-dn" aria-label="More photographs" hidden><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 6l5 5 5-5"/></svg></button></div>' : '')
      + '<div class="spp-fr" aria-roledescription="carousel" aria-label="Photographs">'
      + photos.map(function (u, k) { return '<img crossorigin="anonymous"' + (k ? '' : ' class="on"') + ' src="' + BASE + esc(u) + '" alt="' + esc(p.name) + (k ? ', view ' + (k + 1) : '') + '"' + (k ? ' loading="lazy"' : '') + '>'; }).join('')
      + (n > 1 ? '<button class="spp-ar p" type="button" data-s="-1" aria-label="Previous photograph"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg></button>'
        + '<button class="spp-ar n" type="button" data-s="1" aria-label="Next photograph"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M9.5 5l7 7-7 7"/></svg></button>'
        + '<span class="spp-ct" aria-hidden="true">1 / ' + n + '</span>' : '')
      + '</div></div>'
      + '<div class="spp-by"><span class="spp-crm"><a href="' + BASE + 'collection.html">Collection</a> / <a href="' + BASE + cat[0] + '">' + esc(cat[1]) + '</a></span>'
      + '<div class="spp-nm"><h1>' + esc(p.name) + '</h1><p class="spp-pr">' + priceHTML(p.price) + '</p></div>'
      + (p.supplier ? '<p class="spp-mk"><span class="spp-su">Supplier <b>' + esc(p.supplier) + '</b></span></p>' : '')   /* no category line under the name */
      /* the description, when the client writes one in Sanity: a few lines, with Read more for longer text */
      + (p.description ? '<div class="spp-ds"><p>' + esc(p.description).replace(/\n\s*\n/g, '</p><p>') + '</p><button class="spp-dsm" type="button" hidden>Read more</button></div>' : '')
      + (sizes.length > 1 ? '<div><div class="spp-lab">Size</div><div class="spp-sz" role="group" aria-label="Size"><span class="spp-tk" aria-hidden="true" style="width:calc((100% - 8px) / ' + sizes.length + ')"></span>'
        + sizes.map(function (s, k) { return '<button type="button" data-k="' + k + '">' + esc(s.label) + '</button>'; }).join('') + '</div><p class="spp-dm"></p></div>' : '')
      + (fins.length ? '<div><div class="spp-lab">Colour <span class="spp-cl"></span></div><div class="spp-sw" role="group" aria-label="Colour">'
        + fins.map(function (f, k) { return swatch ? '<button type="button" data-k="' + k + '" aria-label="' + esc(f.name) + '"><i style="--c:' + esc(f.hex) + '"></i></button>' : '<button type="button" class="txt" data-k="' + k + '">' + esc(f.name) + '</button>'; }).join('') + '</div>' + '</div>' : '')
      + (groups ? groups.map(function (g, gi) { return '<div><div class="spp-lab">' + esc(g.label) + ' <span class="spp-gl" data-g="' + gi + '"></span></div><div class="spp-sw spp-gr" data-g="' + gi + '" role="group" aria-label="' + esc(g.label) + '">'
        + g.opts.map(function (o, k) { return '<button type="button" class="txt" data-k="' + k + '">' + esc(o) + '</button>'; }).join('') + '</div></div>'; }).join('') : '')
      + (mtl.length > 1 ? '<div><div class="spp-lab">Material <span class="spp-ml"></span></div><div class="spp-sw spp-mt" role="group" aria-label="Material">'
        + mtl.map(function (m, k) { return mtlPh ? '<button type="button" class="mi" data-k="' + k + '" aria-label="' + esc(m.name) + '"><i style="background-image:url(\'' + BASE + esc(m.img) + '\')"></i></button>' : '<button type="button" class="txt" data-k="' + k + '">' + esc(m.name) + '</button>'; }).join('') + '</div><p class="spp-dm spp-mn"></p></div>' : '')
      + '<div class="spp-cta"><a class="spp-go" target="_blank" rel="noopener">Ask about it on WhatsApp</a><button type="button" class="pdp-sv spp-sv" data-slug="' + esc(p.slug) + '" aria-pressed="false" aria-label="Save ' + esc(p.name) + '"><svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M8 13.6S1.7 9.9 1.7 5.9A3.15 3.15 0 0 1 8 4.6a3.15 3.15 0 0 1 6.3 1.3c0 4-6.3 7.7-6.3 7.7z"/></svg></button></div><p class="spp-pick"></p>'
      + atelier(p)
      + '<div class="spp-acc">' + secs.map(function (s, k) { return '<details><summary>' + s[0] + '<i aria-hidden="true"></i></summary><div class="spp-bd">' + (s[1].indexOf('<p') === 0 || s[1].indexOf('<dl') === 0 ? s[1] : '<dl>' + s[1] + '</dl>') + '</div></details>'; }).join('') + '</div>'
      + '</div></main>'
      + (rel.length ? '<section class="spp-rel spp-px" aria-labelledby="spp-rl"><div class="spp-rel-t"><h2 id="spp-rl">More ' + esc(cat[1].toLowerCase()) + '</h2><a href="' + BASE + cat[0] + '">All ' + esc(cat[1].toLowerCase()) + '</a></div><div class="spp-cards">'
      + rel.map(function (x) { return '<a href="' + BASE + 'piece.html?p=' + esc(x.slug) + '"><div class="im"><img src="' + BASE + esc(x.img) + '" alt="" loading="lazy"></div><p>' + esc(x.name) + '</p><small>' + esc(x.mat) + '</small></a>'; }).join('') + '</div></section>' : '')
      + '<section class="spp-shb" aria-labelledby="spp-vs"><img class="spp-shb-ph" src="' + BASE + 'assets/ecc6c0a2349127207ecc1fcbfc88dde3.jpg" alt="" aria-hidden="true" loading="lazy">'
      + '<div class="spp-shb-top"><img src="' + BASE + 'assets/ecc6c0a2349127207ecc1fcbfc88dde3.jpg" alt="The showroom front at night, lit from inside" loading="lazy"></div><div class="spp-shb-in">'
      + '<span class="spp-open"><i aria-hidden="true"></i><span></span></span>'
      + '<h2 id="spp-vs">Visit the showroom.</h2><p>Experience the scale, finish and glow of our collection live. Every piece in our showroom is switched on and styled to inspire your space. Walk in anytime, no appointment required.</p>'
      + '<div class="spp-shb-rw"><span>Villa No. 2, South Academy, New Cairo</span><i aria-hidden="true"></i><span>Daily, 11:00–22:00</span></div><a class="spp-pill" href="' + MAP + '" target="_blank" rel="noopener">Get directions</a></div></section>'
      + '<footer class="spp-ft"><div class="spp-ft-t"><div><h4>Maison Éclat</h4><p>Curated lighting.<br>Designed to belong.</p></div>'
      + '<div><h4>Pages</h4><p><a href="' + BASE + 'collection.html">Collection</a><br><a href="' + BASE + 'collection.html#in-stock">In stock</a><br><a href="' + BASE + 'customize.html">Configurator</a><br><a href="' + BASE + 'showroom.html">Showroom</a><br><a href="' + WA + '?text=' + encodeURIComponent('Hello Maison Éclat, please send me the 2026 catalogue.') + '" target="_blank" rel="noopener">Request the catalogue</a></p></div>'
      + '<div><h4>Visit</h4><p>Villa No. 2, Area C, South Academy<br>North 90th Street, New Cairo<br>Daily, 11:00–22:00</p></div><div><h4>Contact</h4><p><a href="tel:+201111863064">+20 111 186 3064</a><br>[hello@maisoneclat.eg]<br>Instagram</p></div></div>'
      + '<span class="spp-wm" role="img" aria-label="Maison Éclat" style="display:block;width:100%;aspect-ratio:1600/228;background:#5A1414;-webkit-mask:url(' + BASE + WM + ') left center/contain no-repeat;mask:url(' + BASE + WM + ') left center/contain no-repeat"></span>'
      + '<div class="spp-ft-b"><span>© 2026 Maison Éclat</span><span>Cairo</span></div></footer>';

    var root = document.createElement('div');
    root.className = 'spp'; root.innerHTML = h;
    /* every product page has the same 4:5 frame. A photo shot on a plain background shows whole, and the frame
       around it takes that background's colour, so it reads as one photo with nothing cut off. A room shot fills the frame. */
    function fit(im) {
      function run() {
        var w = im.naturalWidth, h = im.naturalHeight; if (!w || !h) return;
        var plain = null, edge = '', read = true;
        try {
          var c = document.createElement('canvas'); c.width = 24; c.height = 30;
          var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 24, 30);
          var pts = [[0, 0], [23, 0], [0, 29], [23, 29], [12, 0], [12, 29], [0, 15], [23, 15]].map(function (q) { return x.getImageData(q[0], q[1], 1, 1).data; });
          var avg = [0, 1, 2].map(function (k) { return Math.round(pts.reduce(function (s, d) { return s + d[k]; }, 0) / pts.length); });
          var spread = Math.max.apply(null, [0, 1, 2].map(function (k) { var v = pts.map(function (d) { return d[k]; }); return Math.max.apply(null, v) - Math.min.apply(null, v); }));
          edge = 'rgb(' + avg.join(',') + ')';
          if (spread < 26) plain = edge;
        } catch (e) { read = false; }
        /* plain background: whole photo on its own colour. A 4:5 room shot: fills the frame exactly.
           Any other shape: whole, on its own edge colour, so nothing is ever cut off. */
        var shaped = Math.abs(w / h - 0.8) < 0.05;   /* already 4:5 */   /* already 4:5 */
        /* fill the box edge to edge, unless that would cut a large part of the piece
           (a wide screen makes the box wider than the photo): then show it whole on its own backdrop */
        var box = im.closest('.spp-fr'), fill = true;
        if (box && box.clientWidth && box.clientHeight) { var br = box.clientWidth / box.clientHeight, pr = w / h; fill = 1 - Math.min(pr / br, br / pr) <= .12; }
        /* desktop stage: always the whole photo, on the page's own colour */
        if (box && matchMedia('(min-width: 901px)').matches) { im.style.objectFit = 'contain'; im.style.backgroundColor = ''; return; }
        im.style.objectFit = fill ? 'cover' : 'contain';
        im.style.backgroundColor = !fill ? (plain || edge || '') : '';   /* the photo's own backdrop carries to the frame's edges */
      }
      if (im.complete && im.naturalWidth) run(); else im.addEventListener('load', run, { once: true });
      if (im.closest('.spp-fr')) addEventListener('resize', function () { clearTimeout(im._ft); im._ft = setTimeout(run, 150); });
    }
    var mb = document.createElement('div');
    mb.className = 'spp spp-mb'; mb.innerHTML = (photos[0] ? '<span class="m"><img src="' + BASE + esc(photos[0]) + '" alt="" decoding="async"></span>' : '') + '<div class="t"><b></b><span></span></div><a target="_blank" rel="noopener">Enquire</a>';
    document.body.appendChild(mb);
    document.documentElement.classList.add('spp-on');

    /* desktop and phone are separate trees: the page moves to whichever is showing */
    var d3 = document.querySelector('.d3'), ph = document.querySelector('.ph');
    function place() {
      var phone = ph && (!d3 || getComputedStyle(d3).display === 'none');
      var tree = phone ? ph : d3, top = phone ? ph.querySelector('.bar') : d3.querySelector('header') || d3.querySelector('.nv');
      if (top && top.nextSibling !== root) tree.insertBefore(root, top.nextSibling);
      var r = top ? top.getBoundingClientRect() : null;
      root.style.setProperty('--spp-top', (r ? Math.round(r.height) : (phone ? 56 : 80)) + 'px');
    }
    /* a long name pushes the price onto its own line: then it sits on the left */
    function wrap() { var nm = root.querySelector('.spp-nm'), h1 = nm.querySelector('h1'), pr = nm.querySelector('.spp-pr'); nm.classList.toggle('wr', pr.offsetTop > h1.offsetTop + 10); }
    place(); wrap(); addEventListener('resize', function () { place(); wrap(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(wrap);

    /* photographs */
    var fr = root.querySelector('.spp-fr'), ims = fr.querySelectorAll(':scope>img');
    [].forEach.call(root.querySelectorAll('.spp-fr>img, .spp-th img'), fit);
    var th = root.querySelectorAll('.spp-th button'), ct = root.querySelector('.spp-ct'), i = 0;
    /* the frame takes the shape of the photo it shows (tall, square or wide), so the whole photo is seen with nothing cut off */
    function shape() { var im = ims[i]; if (im && im.naturalWidth) fr.style.setProperty('--ar', (im.naturalWidth / im.naturalHeight).toFixed(4)); }
    ims.forEach(function (im, j) { if (!(im.complete && im.naturalWidth)) im.addEventListener('load', function () { if (j === i) shape(); }, { once: true }); });
    function go(k, ex) { if (ex) i = k; else if (i >= n && Math.abs(k - i) === 1) i = k > i ? 0 : n - 1; else i = ((k % n) + n) % n; ims.forEach(function (im, j) { im.classList.toggle('on', j === i); }); shape(); if (pair) fr.classList.toggle('ls-here', i === 0); th.forEach(function (b, j) { b.setAttribute('aria-current', j === i); if (j === i && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); }); if (ct) ct.textContent = i < n ? (i + 1) + ' / ' + n : ''; }
    fr.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { go(i + +b.dataset.s); }; });
    th.forEach(function (b) { b.onclick = function () { go(+b.dataset.k); }; });
    /* the column of thumbnails scrolls with a chevron under it when there are more than fit */
    var tl = root.querySelector('.spp-th'), dn = root.querySelector('.spp-dn');
    function more() { if (tl && dn) dn.hidden = tl.scrollHeight <= tl.clientHeight + 2 || getComputedStyle(tl).display === 'none'; }
    if (dn) dn.onclick = function () { var end = tl.scrollTop + tl.clientHeight >= tl.scrollHeight - 2; tl.scrollTo({ top: end ? 0 : tl.scrollTop + tl.clientHeight * .7, behavior: 'smooth' }); };
    more(); addEventListener('resize', more); addEventListener('load', more);
    var x0 = null;
    fr.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    fr.addEventListener('touchend', function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (n > 1 && Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1)); });
    go(0);
    var ds = root.querySelector('.spp-ds');
    if (ds) {
      var dm = ds.querySelector('.spp-dsm');
      var long = function () { ds.classList.add('cl'); var over = ds.scrollHeight > ds.clientHeight + 2; dm.hidden = !over && !ds.classList.contains('op'); if (ds.classList.contains('op')) ds.classList.remove('cl'); };
      dm.addEventListener('click', function () { var op = ds.classList.toggle('op'); ds.classList.toggle('cl', !op); dm.textContent = op ? 'Read less' : 'Read more'; });
      long(); addEventListener('resize', long); if (document.fonts && document.fonts.ready) document.fonts.ready.then(long);
    }
    if (pair) {
      var lw = document.createElement('span'); lw.className = 'spp-lw'; lw.setAttribute('aria-hidden', 'true');
      lw.innerHTML = '<img crossorigin="anonymous" alt="" src="' + BASE + esc(pair.on) + '">';
      fr.appendChild(lw); fit(lw.querySelector('img'));
      var ls = document.createElement('button'); ls.type = 'button'; ls.className = 'spp-lsw'; ls.setAttribute('role', 'switch'); ls.setAttribute('aria-checked', 'false');
      ls.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M5.6 11.2h4.8M6.2 13.4h3.6M8 1.8a4.3 4.3 0 0 0-2.6 7.7c.5.4.8 1 .8 1.7h3.6c0-.7.3-1.3.8-1.7A4.3 4.3 0 0 0 8 1.8z"/></svg><span class="lb">Light off</span><span class="tk"><i></i></span>';
      fr.appendChild(ls);
      var light = function (on) { fr.classList.toggle('lit', on); ls.setAttribute('aria-checked', on); ls.querySelector('.lb').textContent = on ? 'Light on' : 'Light off'; ims[0].alt = p.name + (on ? ', light on' : ', light off'); };
      ls.addEventListener('click', function (e) { e.stopPropagation(); light(!fr.classList.contains('lit')); });
      /* it opens with the light off, then switches on, as in the showroom */
      var quiet = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      light(false); setTimeout(function () { if (ls.getAttribute('aria-checked') === 'false') light(true); }, quiet ? 0 : 1100);
    }

    /* size and colour, carried into the price and the WhatsApp message */
    var si = 0, ci = 0, mi = 0, szb = root.querySelectorAll('.spp-sz button'), tk = root.querySelector('.spp-tk'), swb = root.querySelectorAll('.spp-sw:not(.spp-mt):not(.spp-gr) button'), mtb = root.querySelectorAll('.spp-mt button');
    function sync() {
      szb.forEach(function (b, k) { b.setAttribute('aria-pressed', k === si); });
      swb.forEach(function (b, k) { b.setAttribute('aria-pressed', k === ci); });
      mtb.forEach(function (b, k) { b.setAttribute('aria-pressed', k === mi); });
      if (tk) tk.style.transform = 'translateX(' + (si * 100) + '%)';
      var s = sizes.length > 1 ? sizes[si] : null, f = fins.length ? fins[ci] : null, m = mtl.length > 1 ? mtl[mi] : null;
      var dm = root.querySelector('.spp-dm:not(.spp-mn)'); if (dm && s) dm.textContent = s.detail || '';
      var ml = root.querySelector('.spp-ml'); if (ml && m) ml.textContent = m.name;
      var mn = root.querySelector('.spp-mn'); if (mn && m) { mn.textContent = m.note; mn.hidden = !m.note; }
      /* the chosen colour's name, and "In stock" beside it when that colour is marked in stock in Sanity */
      var cl = root.querySelector('.spp-cl'); if (cl && f) cl.innerHTML = esc(f.name) + (f.stock ? ' <span class="spp-ok">– In stock</span>' : '');
      if (groups) groups.forEach(function (g, gi) {
        root.querySelectorAll('.spp-gr[data-g="' + gi + '"] button').forEach(function (b, k) { b.setAttribute('aria-pressed', k === gsel[gi]); });
        var gl = root.querySelector('.spp-gl[data-g="' + gi + '"]'); if (gl) gl.textContent = g.opts[gsel[gi]];
      });
      var price = s && s.price ? s.price : p.price;
      root.querySelector('.spp-pr').innerHTML = priceHTML(price);
      var name = s ? (s.label.indexOf(p.name) === 0 ? s.label : p.name + ' (' + s.label + ')') : p.name;
      var opt = [f ? f.name.toLowerCase() : '', groups ? groups.map(function (g, gi) { return g.opts[gsel[gi]].toLowerCase() + ' ' + g.label.toLowerCase(); }).join(', ') : '', m ? m.name.toLowerCase() : ''].filter(Boolean).join(', ');
      var what = name + ' ' + catWord + (opt ? ' in ' + opt : '');
      /* "the Retro", but "The Floating Glass" (no doubled "the") */
      var the = /^the\s/i.test(name) ? '' : 'the ';
      root.querySelector('.spp-pick').textContent = 'We’ll reply about ' + the + name + (opt ? ' in ' + opt : '') + '.';
      var u = wa + '?text=' + encodeURIComponent('Hello Maison Éclat, I’m interested in ' + the + what + '.');
      root.querySelector('.spp-go').href = u; mb.querySelector('a').href = u; var oc = root.querySelector('.spp-oc'); if (oc) oc.href = u;
      mb.querySelector('b').textContent = name;
      mb.querySelector('.t span').textContent = onReq(price) ? 'Price on request' : price;
    }
    szb.forEach(function (b, k) { b.onclick = function () { si = k; sync(); }; });
    function show(img) { var k = img ? photos.indexOf(img) : -1; if (k > -1) go(k, k >= n); }
    swb.forEach(function (b, k) { b.onclick = function () { ci = k; sync(); show(fins[k].img); }; });
    mtb.forEach(function (b, k) { b.onclick = function () { mi = k; sync(); show(mtl[k].img); }; });
    root.querySelectorAll('.spp-gr').forEach(function (grp) { var gi = +grp.dataset.g; grp.querySelectorAll('button').forEach(function (b, k) { b.onclick = function () { gsel[gi] = k; sync(); }; }); });
    sync();

    /* save: the same list as the hearts on the cards (site.js toggles it on click) */
    var sv = root.querySelector('.spp-sv');
    function svPaint() { var on = false; try { on = (JSON.parse(localStorage.getItem('maison-eclat.saved') || '[]') || []).indexOf(p.slug) > -1; } catch (e) {} sv.classList.toggle('on', on); sv.setAttribute('aria-pressed', on); sv.setAttribute('aria-label', (on ? 'Remove ' : 'Save ') + p.name); }
    svPaint(); sv.addEventListener('click', function () { setTimeout(svPaint, 0); });

    /* showroom: open or closed right now, in Cairo time (every day, 11:00 to 22:00) */
    (function () {
      var el = root.querySelector('.spp-open span'); if (!el) return;
      var d = new Date(), day = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
      try { var f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d), g = {};
        f.forEach(function (x) { g[x.type] = x.value; }); day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g.weekday); h = +g.hour + (+g.minute) / 60; } catch (e) {}
      var open = h >= 11 && h < 22;
      el.textContent = open ? 'Open now, until 22:00' : (h < 11 ? 'Opens today at 11:00' : 'Closed now, opens tomorrow at 11:00');
      root.querySelector('.spp-open').classList.toggle('off', !open);
    })();

    /* the phone bar once the main button has gone by */
    var btn = root.querySelector('.spp-go');
    function bar() { mb.classList.toggle('on', btn.getBoundingClientRect().bottom < 0); }
    addEventListener('scroll', bar, { passive: true }); bar();
  }
})();
