/* "Discover other categories" under the grid on the collection and category pages; the categories come from Sanity */
(function () {
  var CATS = [
    ['chandeliers.html', 'Chandeliers', 'assets/p/linear-gold-branch-chandelier-with-crystal-icicle-drops.webp'],
    ['pendants.html', 'Pendants', 'assets/p/liberty-curved-alabaster-linear.webp'],
    ['appliques.html', 'Appliques', 'assets/p/alabaster-tube.webp'],
    ['table-lamps.html', 'Table lamps', 'assets/p/sculptural-three-globe.webp'],
    ['floor-lamps.html', 'Floor lamps', 'assets/p/big-shadow.webp'],
    ['outdoor.html', 'Outdoor', 'assets/p/led-teardrop-cone-floor-lamp.webp']
  ];
  var here = location.pathname.split('/').pop() || 'collection.html';
  function build(after, phone) {
    if (!after || after.parentNode.querySelector(':scope > .v2-cat')) return;
    var id = 'v2-cat-h' + (phone ? '-p' : '');
    var s = document.createElement('section');
    s.className = 'v2-cat' + (phone ? '' : ' px'); s.setAttribute('aria-labelledby', id);
    /* the arrows sit on the photos, as on the Configurator page */
    s.innerHTML = '<div class="v2-cat-h"><h2 id="' + id + '">Discover other categories</h2></div>'
      + '<div class="v2-trw"><div class="v2-tr"></div>'
      + '<button type="button" class="v2-pa v2-pa-p" data-d="-1" aria-label="Previous categories"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5"/></svg></button>'
      + '<button type="button" class="v2-pa v2-pa-n" data-d="1" aria-label="More categories"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4.5 2.5 8 6 4.5 9.5"/></svg></button></div>';
    var tr = s.querySelector('.v2-tr');
    CATS.filter(function (c) { return c[0] !== here; }).forEach(function (c) {
      var a = document.createElement('a'); a.className = 'v2-cc'; a.href = c[0];
      a.innerHTML = '<img loading="lazy" decoding="async" alt=""><span class="v2-cat-t"><b></b><span>Discover more</span></span>';
      a.querySelector('img').src = c[2]; a.querySelector('img').alt = c[3] || ''; a.querySelector('b').textContent = c[1];
      tr.appendChild(a);
    });
    after.parentNode.insertBefore(s, after.nextSibling);
    var prev = s.querySelector('[data-d="-1"]'), next = s.querySelector('[data-d="1"]');
    function sync() { prev.disabled = tr.scrollLeft < 4; next.disabled = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 4; }
    [prev, next].forEach(function (b) { b.addEventListener('click', function () { tr.scrollBy({ left: (+b.dataset.d) * (tr.clientWidth + 6) / 3, behavior: 'smooth' }); }); });
    tr.addEventListener('scroll', function () { requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener('resize', sync); sync();
  }
  function start() {
    /* names, order and photos come from the categories in Sanity; a category with no Image uploaded yet keeps its current photo */
    if (window.ME_categories) {
      return window.ME_categories().then(function (cs) {
        if (cs.length) {
          var old = {}; CATS.forEach(function (c) { old[c[0]] = c[2]; });
          CATS = cs.map(function (c) { return [c.page, c.title, c.image ? c.image.src : old[c.page], c.image ? c.image.alt : '']; });
        }
        place();
      });
    }
    place();
  }
  function place() {
    var dg = document.querySelector('.d3 .d3-grid'); build(dg && dg.closest('section'), false);
    var pg = document.querySelector('.ph .g2'); build(pg && (pg.closest('section') || pg), true);
    /* on a phone category page the grid sits loose in the page: place the section after it */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
