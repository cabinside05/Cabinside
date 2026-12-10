(function () {
  'use strict';
  var D = window.CAB_I18N_DATA, CAB = window.CAB, $ = function (id) { return document.getElementById(id); };
  var form = $('rform'), sel = { product: $('product'), wilaya: $('wilaya') };
  var BATNA = '05', lastMsg = '';

  function soldout(slug) { return ((CAB.config.products || {})[slug] || {}).status === 'soldout'; }
  function fillSelects() {
    var l = CAB.lang(), pv = sel.product.value, wv = sel.wilaya.value;
    var q = new URLSearchParams(location.search).get('p');
    sel.product.innerHTML = '<option value="">' + CAB.t('f.product.ph') + '</option>' + D.products.map(function (p) {
      return '<option value="' + p.slug + '"' + (soldout(p.slug) ? ' disabled' : '') + '>' + p.name + (soldout(p.slug) ? ' — ' + CAB.t('status.soldout') : '') + '</option>';
    }).join('');
    sel.wilaya.innerHTML = '<option value="">' + CAB.t('f.wilaya.ph') + '</option>' + D.wilayas.map(function (w) {
      return '<option value="' + w.c + '">' + w.c + ' — ' + (l === 'ar' ? w.a : w.l) + '</option>';
    }).join('');
    sel.product.value = pv || (q && !soldout(q) ? q : '');
    if (!sel.product.value) sel.product.value = '';
    sel.wilaya.value = wv;
    method();
  }
  function method() {
    var o = $('method'), w = sel.wilaya.value, k = !w ? 'f.method.none' : (w === BATNA ? 'f.method.batna' : 'f.method.other');
    o.setAttribute('data-i18n', k); o.textContent = CAB.t(k);
  }
  function methodText() { return CAB.t(sel.wilaya.value === BATNA ? 'f.method.batna' : 'f.method.other'); }
  function clean(s, n) { return String(s || '').replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }

  function fail(id, key) { var f = form.querySelector('[data-f="' + id + '"]'); f.classList.add('bad'); var e = $(id + '-e'); e.setAttribute('data-key', key); e.textContent = CAB.t(key); var i = $(id); i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', (i.getAttribute('aria-describedby') || '').replace(id + '-e', '').trim() + ' ' + id + '-e'); }
  function clearErr() { form.querySelectorAll('.fld.bad').forEach(function (f) { f.classList.remove('bad'); }); form.querySelectorAll('.err').forEach(function (e) { e.textContent = ''; e.removeAttribute('data-key'); }); form.querySelectorAll('[aria-invalid]').forEach(function (i) { i.removeAttribute('aria-invalid'); }); }
  function phoneOk(p) { return /^(0|\+213|00213)[567]\d{8}$/.test(String(p).replace(/[\s.\-()]/g, '')); }

  function validate() {
    clearErr(); var bad = [];
    var v = { name: clean($('name').value, 60), phone: clean($('phone').value, 20), product: sel.product.value, qty: parseInt($('qty').value, 10), wilaya: sel.wilaya.value, muni: clean($('muni').value, 60), notes: clean($('notes').value, 400) };
    if (v.name.length < 2) bad.push(['name', 'f.err.name']);
    if (!phoneOk(v.phone)) bad.push(['phone', 'f.err.phone']);
    if (!v.product) bad.push(['product', 'f.err.product']); else if (soldout(v.product)) bad.push(['product', 'f.err.soldout']);
    if (!(v.qty >= 1 && v.qty <= 10)) bad.push(['qty', 'f.err.qty']);
    if (!v.wilaya) bad.push(['wilaya', 'f.err.wilaya']);
    if (v.muni.length < 2) bad.push(['muni', 'f.err.muni']);
    bad.forEach(function (b) { fail(b[0], b[1]); });
    if (bad.length) { $(bad[0][0]).focus(); return null; }
    return v;
  }

  function build(v) {
    var l = CAB.lang(), p = D.products.filter(function (x) { return x.slug === v.product; })[0], w = D.wilayas.filter(function (x) { return x.c === v.wilaya; })[0];
    var lines = ['*' + CAB.t('msg.title') + '*', '',
      CAB.t('msg.name') + ': ' + v.name, CAB.t('msg.phone') + ': ' + v.phone, CAB.t('msg.product') + ': ' + p.name,
      CAB.t('msg.qty') + ': ' + v.qty, CAB.t('msg.wilaya') + ': ' + v.wilaya + ' — ' + (l === 'ar' ? w.a : w.l), CAB.t('msg.muni') + ': ' + v.muni,
      CAB.t('msg.method') + ': ' + methodText()];
    if (v.notes) lines.push(CAB.t('msg.notes') + ': ' + v.notes);
    lines.push('', '_' + CAB.t('msg.foot') + '_');
    return lines.join('\n');
  }

  function show(msg) {
    lastMsg = msg; $('msg').textContent = msg;
    var has = /^\d{8,15}$/.test(CAB.config.whatsapp || ''), a = $('openwa');
    a.hidden = !has; $('nonum').hidden = has;
    if (has) a.href = CAB.waUrl(msg);
    var r = $('result'); r.hidden = false; r.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); r.focus({ preventScroll: true });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); var v = validate(); if (v) show(build(v)); });
  $('copy').addEventListener('click', function () {
    var b = this.firstElementChild;
    function done() { b.textContent = CAB.t('res.copied'); setTimeout(function () { b.textContent = CAB.t('res.copy'); }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastMsg).then(done, fallback); else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = lastMsg; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (x) {} ta.remove(); }
  });
  sel.wilaya.addEventListener('change', method);
  form.addEventListener('input', function (e) { var f = e.target.closest('.fld.bad'); if (f) { f.classList.remove('bad'); f.querySelector('.err').textContent = ''; e.target.removeAttribute('aria-invalid'); } });
  document.addEventListener('cablang', function () {
    fillSelects();
    form.querySelectorAll('.err[data-key]').forEach(function (e) { e.textContent = CAB.t(e.getAttribute('data-key')); });
    var r = $('result'); if (!r.hidden) { var v = validate(); if (v) show(build(v)); }
  });
  fillSelects();
})();
