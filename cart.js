/* CAB INSIDE cart */
(function () {
  'use strict';
  var d = document, C = window.CAB_CONFIG, FEE = 250;
  var P = {
    'old-school-casual-scarf': { img: 'casual-scarf.webp', n: ['Old School Casual scarf', 'Écharpe Old School Casual', 'وشاح Old School Casual'] },
    'double-sided-scarf': { img: 'scarf-front-600.webp', n: ['Double-sided scarf', 'Écharpe double face', 'وشاح مزدوج الوجهين'] },
    '1932-cab-cap': { img: 'cap-card-600.webp', n: ['1932 CAB Cap', 'Casquette 1932 CAB', '1932 CAB Cap'] }
  };
  var T = {
    buy: ['Buy', 'Acheter', 'شراء'], cart: ['Cart', 'Panier', 'السلة'], empty: ['Your cart is empty', 'Votre panier est vide', 'سلتك فارغة'],
    rm: ['Remove', 'Retirer', 'حذف'], dl: ['Delivery', 'Livraison', 'طريقة الاستلام'],
    meet: ['Pickup, Allées Ben Boulaïd: free', 'Retrait aux Allées Ben Boulaïd : gratuit', 'استلام في ممرات بن بولعيد: مجاني'],
    home: ['Within Batna wilaya: 250 DZD', 'Wilaya de Batna : 250 DA', 'داخل ولاية باتنة: 250 دج'],
    out: ['Outside the wilaya: after prepayment', 'Hors wilaya : après prépaiement', 'خارج الولاية: بعد دفع مسبق'],
    sub: ['Products', 'Produits', 'المنتجات'], fee: ['Delivery', 'Livraison', 'التوصيل'], total: ['Total', 'Total', 'المجموع'],
    free: ['Free', 'Gratuit', 'مجاني'],
    tbc: ['to be confirmed', 'à confirmer', 'يُحدد عند التأكيد'], send: ['Send order on WhatsApp', 'Commander sur WhatsApp', 'أرسل الطلب عبر واتساب'],
    more: ['Continue shopping', 'Continuer', 'واصل التسوق'], cur: ['DZD', 'DA', 'دج']
  };
  function li() { var i = ['en', 'fr', 'ar'].indexOf(d.documentElement.lang); return i < 0 ? 2 : i; }
  function t(k) { return T[k][li()]; }
  function money(n) { return n.toLocaleString('en-US') + ' ' + t('cur'); }
  var mem = {}, way = 'meet';
  try { mem = JSON.parse(localStorage.getItem('cab-cart')) || {}; } catch (e) {}
  function list() { return Object.keys(mem).filter(function (s) { return P[s] && mem[s] > 0 && C.products[s].status !== 'soldout'; }); }
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }

  var icon = btn('k-icon', '', open), dlg = el('dialog', 'k-drawer');
  var hdr = d.querySelector('.hdr-r'); if (hdr) hdr.insertBefore(icon, hdr.firstChild);
  
  d.body.appendChild(dlg);
  dlg.onclick = function (e) { if (e.target === dlg) dlg.close(); };
  function open() { render(); if (!dlg.open) dlg.showModal(); }
  function change(s, q) { mem[s] = Math.max(0, Math.min((mem[s] || 0) + q, C.products[s].max || 5)); save(); }
  function save() { try { localStorage.setItem('cab-cart', JSON.stringify(mem)); } catch (e) {} render(); }

  d.querySelectorAll('a[data-reserve-link]').forEach(function (a) {
    var m = /reserve\.html\?p=([^&]+)/.exec(a.getAttribute('href') || ''); if (!m || !P[m[1]]) return;
    var b = btn((a.className + ' k-buy').trim(), '', function () { if (!mem[m[1]]) change(m[1], 1); open(); });
    a.hidden = true; a.style.display = 'none'; a.parentNode.insertBefore(b, a);
  });

  function render() {
    var items = list(), n = 0, sum = 0, lines = [];
    items.forEach(function (s) { n += mem[s]; sum += mem[s] * C.products[s].price; });
    icon.textContent = '🛒 ' + n; icon.setAttribute('aria-label', t('cart') + ' ' + n);
    
    d.querySelectorAll('.k-buy').forEach(function (b) { b.textContent = t('buy'); });
    dlg.textContent = '';
    var head = el('div', 'k-head'); head.appendChild(el('h2', '', t('cart') + ' (' + n + ')')); head.appendChild(btn('k-x', '×', function () { dlg.close(); })); dlg.appendChild(head);
    if (!items.length) { dlg.appendChild(el('p', '', t('empty'))); return; }
    var body = el('div', 'k-body'), foot = el('div', 'k-foot');
    items.forEach(function (s) {
      var row = el('div', 'k-row'), pic = el('div', 'k-pic'), info = el('div', 'k-info'), q = el('div', 'k-q'), step = el('div', 'k-step'), max = C.products[s].max || 5;
      (s === 'double-sided-scarf' ? [P[s].img, 'scarf-back-600.webp'] : [P[s].img]).forEach(function (src) { var i = el('img'); i.src = src; i.alt = ''; pic.appendChild(i); });
      info.appendChild(el('b', '', P[s].n[li()])); info.appendChild(el('div', 'k-price', money(C.products[s].price * mem[s])));
      var plus = btn('', '+', function () { change(s, 1); }); plus.disabled = mem[s] >= max;
      step.appendChild(btn('', '−', function () { change(s, -1); })); step.appendChild(el('span', '', mem[s])); step.appendChild(plus);
      q.appendChild(step); q.appendChild(btn('k-rm', t('rm'), function () { mem[s] = 0; save(); }));
      info.appendChild(q); row.appendChild(pic); row.appendChild(info); body.appendChild(row);
      lines.push('- ' + P[s].n[li()] + ' × ' + mem[s]);
    });
    var f = el('fieldset'); f.appendChild(el('legend', '', t('dl')));
    ['meet', 'home', 'out'].forEach(function (v) {
      var l = el('label'), r = el('input'), parts = t(v).split(': '); r.type = 'radio'; r.name = 'k-way'; r.checked = way === v;
      r.onchange = function () { way = v; render(); };
      l.appendChild(r); l.appendChild(el('span', 'k-name', parts[0])); l.appendChild(el('span', 'k-cost', parts[1])); f.appendChild(l);
    });
    body.appendChild(f);
    var fee = way === 'home' ? FEE : 0;
    var rows = [[t('sub'), money(sum)], [t('fee'), way === 'out' ? t('tbc') : fee ? money(fee) : t('free')], [t('total'), money(sum + fee) + (way === 'out' ? ' + ' + t('fee') : '')]];
    rows.forEach(function (x, i) { var r = el('div', i === 2 ? 'k-total' : 'k-line'); r.appendChild(el('span', '', x[0])); r.appendChild(el('span', '', x[1])); foot.appendChild(r); });
    var a = el('a', 'k-send', t('send')); a.target = '_blank'; a.rel = 'noopener';
    a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(['CAB INSIDE'].concat(lines, t(way), rows.map(function (x) { return x.join(': '); })).join('\n'));
    foot.appendChild(a); foot.appendChild(btn('k-more', t('more'), function () { dlg.close(); }));
    dlg.appendChild(body); dlg.appendChild(foot);
  }
  new MutationObserver(render).observe(d.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
