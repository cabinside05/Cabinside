(function () {
  'use strict';
  var D = window.CAB_I18N_DATA, C = window.CAB_CONFIG || {}, LANGS = ['en', 'fr', 'ar'];
  var doc = document, root = doc.documentElement;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function lang() { var l = root.lang; return LANGS.indexOf(l) > -1 ? l : 'en'; }
  function t(k) { var e = D.t[k]; return e ? e[LANGS.indexOf(lang())] : k; }

  function apply(l) {
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    var idx = LANGS.indexOf(l);
    doc.querySelectorAll('[data-i18n]').forEach(function (el) { var e = D.t[el.getAttribute('data-i18n')]; if (e) el.textContent = e[idx]; });
    doc.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (p) {
        var a = p.split(':'), e = D.t[a[1]]; if (!e) return;
        var v = e[idx]; if (el.hasAttribute('data-n')) v += ' ' + el.getAttribute('data-n');
        el.setAttribute(a[0], v);
      });
    });
    doc.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l ? 'true' : 'false'); });
    var og = doc.querySelector('meta[property="og:title"]'); if (og && doc.title) og.content = doc.title;
    config();
    doc.dispatchEvent(new CustomEvent('cablang', { detail: l }));
  }
  function setLang(l) { if (LANGS.indexOf(l) < 0) return; store('cab-lang', l); apply(l); }

  /* config: statuses, WhatsApp, socials */
  function waUrl(text) { return 'https://wa.me/' + C.whatsapp + (text ? '?text=' + encodeURIComponent(text) : ''); }
  function config() {
    var hasWa = /^\d{8,15}$/.test(C.whatsapp || '');
    doc.querySelectorAll('[data-status-for]').forEach(function (el) {
      var st = (C.products && C.products[el.getAttribute('data-status-for')] || {}).status || 'available';
      var k = 'status.' + (st === 'soldout' ? 'soldout' : st === 'low' ? 'low' : 'available');
      el.classList.toggle('is-soldout', st === 'soldout'); el.classList.toggle('is-low', st === 'low');
      el.firstElementChild.setAttribute('data-i18n', k); el.firstElementChild.textContent = t(k);
      var c = el.closest('.card,.row'); if (c) c.classList.toggle('is-soldout-card', st === 'soldout');
    });
    doc.querySelectorAll('[data-price-for]').forEach(function (el) {
      var pr = (C.products && C.products[el.getAttribute('data-price-for')] || {}).price;
      if (pr) el.textContent = Number(pr).toLocaleString('en-US') + ' ' + t('cur');
    });
    doc.querySelectorAll('[data-reserve-link]').forEach(function (a) {
      var m = /[?&]p=([^&]+)/.exec(a.getAttribute('href')); if (!m) return;
      var s = (C.products && C.products[m[1]] || {}).status === 'soldout';
      var span = a.querySelector('span[data-i18n]') || a.querySelector('span');
      if (span) { var k = s ? 'status.soldout.cta' : (a.getAttribute('data-rk') || 'card.reserve'); span.setAttribute('data-i18n', k); span.textContent = t(k); }
      if (s) a.setAttribute('href', 'contact.html'); else a.setAttribute('href', 'reserve.html?p=' + m[1]);
    });
    doc.querySelectorAll('a[data-wa]').forEach(function (a) {
      if (hasWa) {
        var nk = a.getAttribute('data-wa-nk'), p = nk ? t(nk) : a.getAttribute('data-wa-product');
        a.href = waUrl(p ? t('msg.directp') + p : t('msg.direct')); a.classList.remove('is-pending'); a.hidden = false;
      } else if (a.hasAttribute('data-wa-optional')) { a.hidden = true; }
      else { a.removeAttribute('href'); a.classList.add('is-pending'); a.setAttribute('aria-disabled', 'true'); }
    });
    doc.querySelectorAll('a[data-social]').forEach(function (a) {
      var u = C[a.getAttribute('data-social')];
      if (/^https:\/\//.test(u || '')) { a.href = u; a.classList.remove('is-pending'); a.hidden = false; }
      else if (a.closest('.wall-cta')) { a.hidden = true; }
      else { a.removeAttribute('href'); a.classList.add('is-pending'); a.setAttribute('aria-disabled', 'true'); }
    });
  }

  /* menu */
  var burger = doc.querySelector('.burger'), menu = doc.getElementById('menu');
  function menuSet(open) {
    burger.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); doc.body.classList.toggle('noscroll', open);
  }
  burger.addEventListener('click', function () { menuSet(burger.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menuSet(false); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { menuSet(false); burger.focus(); } });
  window.addEventListener('resize', function () { if (innerWidth > 980) menuSet(false); });
  menu.addEventListener('transitionend', function () { /* visibility handled in CSS */ });
  if (!menu.classList.contains('open')) menu.setAttribute('inert', '');
  new MutationObserver(function () { menu.classList.contains('open') ? menu.removeAttribute('inert') : menu.setAttribute('inert', ''); }).observe(menu, { attributes: true, attributeFilter: ['class'] });

  doc.addEventListener('click', function (e) { var b = e.target.closest('.lang button'); if (b) setLang(b.getAttribute('data-lang')); });

  /* reveal */
  var rv = doc.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el, i) { el.style.setProperty('--d', (i % 3) * 0.08 + 's'); io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* gallery */
  var gm = doc.getElementById('galMain');
  if (gm) {
    var G = JSON.parse(gm.getAttribute('data-gallery')), gi = doc.getElementById('galImg'), th = doc.querySelectorAll('[data-i]');
    th.forEach(function (b) {
      b.addEventListener('click', function () {
        var g = G[+b.getAttribute('data-i')];
        th.forEach(function (x) { x.classList.toggle('is-on', x.getAttribute('data-i') === b.getAttribute('data-i')); });
        gi.classList.add('swap');
        setTimeout(function () {
          gi.src = g.src; if (g.srcset) gi.srcset = g.srcset; else gi.removeAttribute('srcset');
          gi.width = g.w; gi.height = g.h; gi.setAttribute('data-i18n-attr', 'alt:' + g.alt); gi.alt = t(g.alt);
          gi.onload = function () { gi.classList.remove('swap'); }; setTimeout(function () { gi.classList.remove('swap'); }, 400);
        }, 180);
      });
    });
  }

  window.CAB = { t: t, lang: lang, waUrl: waUrl, config: C };
  var initial = lang(); apply(initial);
})();

(function(){function L(){return document.getElementById("lb")}
document.addEventListener("click",function(e){var lb=L();if(!lb)return;var f=e.target.closest&&e.target.closest(".rev-grid img");if(f){lb.querySelector("img").src=f.src;lb.hidden=false;return}
if(!lb.hidden&&(e.target===lb||e.target.closest("button"))){lb.hidden=true}});
document.addEventListener("keydown",function(e){var lb=L();if(lb&&e.key==="Escape")lb.hidden=true})})();
