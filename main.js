/* CAB INSIDE — Main Site Logic (v10)
   Language switching, config-driven status/prices, accessible menu, gallery sync, carousel lightbox */
(function () {
  'use strict';
  var D = window.CAB_I18N_DATA, C = window.CAB_CONFIG || {}, LANGS = ['en', 'fr', 'ar'];
  var doc = document, root = doc.documentElement;

  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }
    catch (e) { return null; }
  }
  function lang() { var l = root.lang; return LANGS.indexOf(l) > -1 ? l : 'ar'; }
  function t(k) { var e = D && D.t && D.t[k]; return e ? e[LANGS.indexOf(lang())] : k; }

  function apply(l) {
    root.lang = l;
    root.dir = l === 'ar' ? 'rtl' : 'ltr';
    var idx = LANGS.indexOf(l);
    doc.querySelectorAll('[data-i18n]').forEach(function (el) {
      var e = D && D.t && D.t[el.getAttribute('data-i18n')];
      if (e) el.textContent = e[idx];
    });
    doc.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (p) {
        var a = p.split(':'), e = D && D.t && D.t[a[1]];
        if (!e) return;
        var v = e[idx];
        if (el.hasAttribute('data-n')) v += ' ' + el.getAttribute('data-n');
        el.setAttribute(a[0], v);
      });
    });
    doc.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l ? 'true' : 'false');
    });
    var og = doc.querySelector('meta[property="og:title"]');
    if (og && doc.title) og.content = doc.title;
    config();
    doc.dispatchEvent(new CustomEvent('cablang', { detail: l }));
  }

  function setLang(l) {
    if (LANGS.indexOf(l) < 0) return;
    store('cab-lang', l);
    apply(l);
  }

  function waUrl(text) {
    return 'https://wa.me/' + C.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  function config() {
    var hasWa = /^\d{8,15}$/.test(C.whatsapp || '');
    doc.querySelectorAll('[data-status-for]').forEach(function (el) {
      var slug = el.getAttribute('data-status-for');
      var prod = (C.products && C.products[slug]) || {};
      var st = prod.status || 'available';
      var isVlow = st === 'low' && prod.label === 'status.vlow';
      var k = prod.label && st !== 'soldout' ? prod.label : 'status.' + (st === 'soldout' ? 'soldout' : st === 'low' ? 'low' : 'available');
      el.classList.toggle('is-soldout', st === 'soldout');
      el.classList.toggle('is-low', st === 'low' && !isVlow);
      el.classList.toggle('is-vlow', isVlow);
      if (el.firstElementChild) {
        el.firstElementChild.setAttribute('data-i18n', k);
        el.firstElementChild.textContent = t(k);
      }
      var c = el.closest('.card');
      if (c) c.classList.toggle('is-soldout-card', st === 'soldout');
    });

    /* Dynamic featured main product (order: -1 + localized badge) */
    var feat = C.featuredProduct || '';
    doc.querySelectorAll('.card[data-slug]').forEach(function (c) {
      var slug = c.getAttribute('data-slug');
      var isFeat = !!feat && slug === feat && ((C.products && C.products[slug] || {}).status !== 'soldout');
      c.classList.toggle('is-featured', isFeat);
      var oldB = c.querySelector('.featured-badge');
      if (isFeat) {
        if (!oldB) {
          var imgWrap = c.querySelector('.card-img');
          if (imgWrap) {
            oldB = doc.createElement('span');
            oldB.className = 'featured-badge';
            oldB.setAttribute('data-i18n', 'badge.featured');
            imgWrap.appendChild(oldB);
          }
        }
        if (oldB) oldB.textContent = t('badge.featured');
      } else if (oldB) {
        oldB.remove();
      }
    });

    doc.querySelectorAll('[data-price-for]').forEach(function (el) {
      var slug = el.getAttribute('data-price-for');
      var pr = (C.products && C.products[slug] || {}).price;
      if (pr) el.textContent = Number(pr).toLocaleString('en-US') + ' ' + t('cur');
    });

    doc.querySelectorAll('[data-reserve-link]').forEach(function (a) {
      var m = /[?&]p=([^&]+)/.exec(a.getAttribute('href') || '');
      if (!m) return;
      var s = (C.products && C.products[m[1]] || {}).status === 'soldout';
      var span = a.querySelector('span[data-i18n]') || a.querySelector('span');
      if (span) {
        var k = s ? 'status.soldout.cta' : (a.getAttribute('data-rk') || 'card.reserve');
        span.setAttribute('data-i18n', k);
        span.textContent = t(k);
      }
      a.setAttribute('href', s ? 'contact.html' : 'reserve.html?p=' + m[1]);
    });

    doc.querySelectorAll('a[data-wa]').forEach(function (a) {
      if (hasWa) {
        var nk = a.getAttribute('data-wa-nk');
        var p = nk ? t(nk) : a.getAttribute('data-wa-product');
        a.href = waUrl(p ? t('msg.directp') + p : t('msg.direct'));
        a.classList.remove('is-pending');
        a.hidden = false;
      } else if (a.hasAttribute('data-wa-optional')) {
        a.hidden = true;
      } else {
        a.removeAttribute('href');
        a.classList.add('is-pending');
        a.setAttribute('aria-disabled', 'true');
      }
    });

    doc.querySelectorAll('a[data-social]').forEach(function (a) {
      var u = C[a.getAttribute('data-social')];
      if (/^https:\/\//.test(u || '')) {
        a.href = u;
        a.classList.remove('is-pending');
        a.hidden = false;
      } else if (a.closest('.wall-cta')) {
        a.hidden = true;
      } else {
        a.removeAttribute('href');
        a.classList.add('is-pending');
        a.setAttribute('aria-disabled', 'true');
      }
    });
  }

  /* Accessible Mobile Menu */
  var burger = doc.querySelector('.burger'), menu = doc.getElementById('menu');
  function menuSet(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.classList.toggle('open', open);
    doc.body.classList.toggle('noscroll', open);
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { menuSet(burger.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menuSet(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { menuSet(false); burger.focus(); }
    });
    window.addEventListener('resize', function () { if (innerWidth > 980) menuSet(false); });
    if (!menu.classList.contains('open')) menu.setAttribute('inert', '');
    new MutationObserver(function () {
      menu.classList.contains('open') ? menu.removeAttribute('inert') : menu.setAttribute('inert', '');
    }).observe(menu, { attributes: true, attributeFilter: ['class'] });
  }

  doc.addEventListener('click', function (e) {
    var b = e.target.closest('.lang button');
    if (b) setLang(b.getAttribute('data-lang'));
  });

  /* Scroll Reveal */
  var rv = doc.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    rv.forEach(function (el, i) { el.style.setProperty('--d', (i % 4) * 0.06 + 's'); io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* Product Gallery & Face Switcher Sync */
  var gm = doc.getElementById('galMain');
  if (gm) {
    var G = [];
    try { G = JSON.parse(gm.getAttribute('data-gallery') || '[]'); } catch (e) {}
    var gi = doc.getElementById('galImg');
    var btns = doc.querySelectorAll('[data-i]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var idx = +b.getAttribute('data-i');
        var g = G[idx];
        if (!g || !gi) return;
        btns.forEach(function (x) {
          var on = +x.getAttribute('data-i') === idx;
          x.classList.toggle('is-on', on);
          if (x.tagName === 'BUTTON') x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        gi.classList.add('swap');
        setTimeout(function () {
          gi.src = g.src;
          if (g.srcset) gi.srcset = g.srcset; else gi.removeAttribute('srcset');
          if (g.w) gi.width = g.w;
          if (g.h) gi.height = g.h;
          if (g.alt) {
            gi.setAttribute('data-i18n-attr', 'alt:' + g.alt);
            gi.alt = t(g.alt);
          }
          gi.onload = function () { gi.classList.remove('swap'); };
          setTimeout(function () { gi.classList.remove('swap'); }, 300);
        }, 140);
      });
    });
  }

  /* Reviews Studio: Filter Tabs + Show More + Filter-Aware Carousel Lightbox (v11) */
  (function () {
    var grid = doc.querySelector('.rev-grid');
    var tabs = Array.prototype.slice.call(doc.querySelectorAll('.rev-tab[data-filter]'));
    var moreBtn = doc.getElementById('revMore');
    var expanded = false, activeFilter = 'all';

    function applyReviewFilter() {
      if (!grid) return;
      var figs = Array.prototype.slice.call(grid.querySelectorAll('figure'));
      var limit = Number(grid.getAttribute('data-collapse') || 0);
      figs.forEach(function (fig, i) {
        var cat = fig.getAttribute('data-cat') || 'all';
        var match = activeFilter === 'all' || cat === activeFilter;
        fig.classList.toggle('is-filtered-out', !match);
        var hideByCollapse = activeFilter === 'all' && limit > 0 && !expanded && i >= limit;
        fig.classList.toggle('is-collapsed', hideByCollapse);
      });
      if (moreBtn) {
        moreBtn.parentElement.hidden = activeFilter !== 'all';
        var count = moreBtn.getAttribute('data-more-count') || '';
        var lbl = moreBtn.querySelector('[data-i18n]');
        if (lbl) {
          lbl.setAttribute('data-i18n', expanded ? 'rev.less' : 'rev.more');
          lbl.textContent = t(expanded ? 'rev.less' : 'rev.more');
        }
        var bdi = moreBtn.querySelector('bdi');
        if (bdi) bdi.hidden = expanded;
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeFilter = tab.getAttribute('data-filter') || 'all';
        tabs.forEach(function (x) {
          var on = x === tab;
          x.classList.toggle('is-on', on);
          x.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        applyReviewFilter();
      });
    });

    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        expanded = !expanded;
        applyReviewFilter();
      });
    }
    doc.addEventListener('cablang', applyReviewFilter);
    applyReviewFilter();

    /* Lightbox (dynamically cycles ONLY currently visible images) */
    var lb = doc.getElementById('lb');
    if (!lb || !grid) return;
    var allImgs = Array.prototype.slice.call(grid.querySelectorAll('img'));
    var lbImg = lb.querySelector('img');
    var closeBtn = lb.querySelector('.lb-close') || lb.querySelector('button');
    var prevBtn = lb.querySelector('.lb-prev');
    var nextBtn = lb.querySelector('.lb-next');
    var countEl = lb.querySelector('.lb-count');
    var cur = 0, visibleImgs = [], opener = null, touchX = 0;

    function refreshVisible() {
      visibleImgs = allImgs.filter(function (im) {
        var fig = im.closest('figure');
        return !fig || (!fig.classList.contains('is-filtered-out') && !fig.classList.contains('is-collapsed'));
      });
      if (!visibleImgs.length) visibleImgs = allImgs;
    }

    function show(idx) {
      if (!visibleImgs.length) return;
      cur = (idx + visibleImgs.length) % visibleImgs.length;
      var src = visibleImgs[cur];
      lbImg.src = src.currentSrc || src.src;
      lbImg.alt = src.alt || '';
      if (countEl) countEl.textContent = (cur + 1) + ' / ' + visibleImgs.length;
      if (prevBtn) prevBtn.hidden = visibleImgs.length < 2;
      if (nextBtn) nextBtn.hidden = visibleImgs.length < 2;
    }

    function openAt(imgEl) {
      refreshVisible();
      opener = imgEl || null;
      var idx = visibleImgs.indexOf(imgEl);
      show(idx < 0 ? 0 : idx);
      lb.hidden = false;
      doc.body.classList.add('noscroll');
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      if (lb.hidden) return;
      lb.hidden = true;
      doc.body.classList.remove('noscroll');
      if (opener && opener.focus) opener.focus();
    }

    allImgs.forEach(function (im) {
      im.tabIndex = 0;
      im.setAttribute('role', 'button');
      im.addEventListener('click', function () { openAt(im); });
      im.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAt(im); }
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', function (e) { e.stopPropagation(); show(cur - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function (e) { e.stopPropagation(); show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });

    lb.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length) touchX = e.touches[0].clientX;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (!e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 45) {
        var rtl = root.dir === 'rtl';
        var goNext = rtl ? dx > 0 : dx < 0;
        show(cur + (goNext ? 1 : -1));
      }
    }, { passive: true });

    doc.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(cur + (root.dir === 'rtl' ? -1 : 1));
      else if (e.key === 'ArrowLeft') show(cur + (root.dir === 'rtl' ? 1 : -1));
    });
  })();

  window.CAB = { t: t, lang: lang, waUrl: waUrl, config: C };
  apply(lang());
})();
