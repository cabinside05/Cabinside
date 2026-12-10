(function () {
  'use strict';
  var D = window.CAB_I18N_DATA, CAB = window.CAB, $ = function (id) { return document.getElementById(id); };
  var form = $('rform'), sel = { product: $('product') };
  var lastMsg = '';
  function soldout(slug) { return ((CAB.config.products || {})[slug] || {}).status === 'soldout'; }
  function pn(p) { return p.ok ? CAB.t(p.ok) : (p.nk ? CAB.t(p.nk) : p.name); }
  function pnAr(p) { return p.ok ? D.t[p.ok][2] : p.name; }
  function fillSelects() {
    var pv = sel.product.value, q = new URLSearchParams(location.search).get('p');
    sel.product.innerHTML = '<option value="">' + CAB.t('f.product.ph') + '</option>' + D.products.map(function (p) {
      return '<option value="' + p.slug + '"' + (soldout(p.slug) ? ' disabled' : '') + '>' + pn(p) + (soldout(p.slug) ? ' — ' + CAB.t('status.soldout') : '') + '</option>';
    }).join('');
    sel.product.value = pv || (q && !soldout(q) ? q : '');
    if (!sel.product.value) sel.product.value = '';
  }
  function clean(s, n) { return String(s || '').replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }

  function fail(id, key) { var f = form.querySelector('[data-f="' + id + '"]'); f.classList.add('bad'); var e = $(id + '-e'); e.setAttribute('data-key', key); e.textContent = CAB.t(key); var i = $(id); i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', (i.getAttribute('aria-describedby') || '').replace(id + '-e', '').trim() + ' ' + id + '-e'); }
  function clearErr() { form.querySelectorAll('.fld.bad').forEach(function (f) { f.classList.remove('bad'); }); form.querySelectorAll('.err').forEach(function (e) { e.textContent = ''; e.removeAttribute('data-key'); }); form.querySelectorAll('[aria-invalid]').forEach(function (i) { i.removeAttribute('aria-invalid'); }); }
  function phoneOk(p) { return /^(0|\+213|00213)[567]\d{8}$/.test(String(p).replace(/[\s.\-()]/g, '')); }

  function validate() {
    clearErr(); var bad = [];
    var v = { name: clean($('name').value, 60), phone: clean($('phone').value, 20), product: sel.product.value, qty: parseInt($('qty').value, 10), availability: clean($('availability').value, 120), notes: clean($('notes').value, 400) };
    if (v.name.length < 2) bad.push(['name', 'f.err.name']);
    if (!phoneOk(v.phone)) bad.push(['phone', 'f.err.phone']);
    if (!v.product) bad.push(['product', 'f.err.product']); else if (soldout(v.product)) bad.push(['product', 'f.err.soldout']);
    if (!(v.qty >= 1 && v.qty <= 10)) bad.push(['qty', 'f.err.qty']);
    if (v.availability.length < 2) bad.push(['availability', 'f.err.avail']);
    bad.forEach(function (b) { fail(b[0], b[1]); });
    if (bad.length) { $(bad[0][0]).focus(); return null; }
    return v;
  }

  function build(v) {
    var p = D.products.filter(function (x) { return x.slug === v.product; })[0];
    var lines = ['*' + CAB.t('msg.title') + '*', '',
      CAB.t('msg.name') + ': ' + v.name, CAB.t('msg.phone') + ': ' + v.phone, CAB.t('msg.product') + ': ' + pn(p),
      CAB.t('msg.qty') + ': ' + v.qty, CAB.t('msg.avail') + ': ' + v.availability];
    if (v.notes) lines.push(CAB.t('msg.notes') + ': ' + v.notes);
    lines.push('', '_' + CAB.t('msg.foot') + '_');
    return lines.join('\n');
  }

  function show(msg, scroll) {
    lastMsg = msg; $('msg').textContent = msg;
    var has = /^\d{8,15}$/.test(CAB.config.whatsapp || ''), a = $('openwa');
    a.hidden = !has; if (has) a.href = CAB.waUrl(msg);
    var r = $('result'), was = r.hidden; r.hidden = false;
    if (scroll || was) { r.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); r.focus({ preventScroll: true }); }
  }
  var lastV = null;
  function send(v) {
    lastV = v;
    var btn = form.querySelector('button[type=submit]'), lab = btn.firstElementChild, fe = $('form-err');
    var p = D.products.filter(function (x) { return x.slug === v.product; })[0];
    btn.disabled = true; lab.setAttribute('data-i18n', 'rv.sending'); lab.textContent = CAB.t('rv.sending'); fe.hidden = true;
    var data = { _subject: 'CAB INSIDE — طلب حجز جديد', name: v.name, phone: v.phone, product: pnAr(p), qty: v.qty, availability: v.availability, notes: v.notes, _gotcha: (form.querySelector('[name=_gotcha]') || {}).value || '' };
    fetch(CAB.config.formEndpoint || form.action, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (res) { if (!res.ok) throw new Error(res.status); form.hidden = true; show(build(v), true); })
      .catch(function () { fe.hidden = false; fe.focus && fe.setAttribute('tabindex', '-1'); fe.focus(); })
      .then(function () { btn.disabled = false; lab.setAttribute('data-i18n', 'f.submit'); lab.textContent = CAB.t('f.submit'); });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = validate(); if (v) send(v); });
  $('copy').addEventListener('click', function () {
    var b = this.firstElementChild;
    function done() { b.textContent = CAB.t('res.copied'); setTimeout(function () { b.textContent = CAB.t('res.copy'); }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastMsg).then(done, fallback); else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = lastMsg; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (x) {} ta.remove(); }
  });
  form.addEventListener('input', function (e) { var f = e.target.closest('.fld.bad'); if (f) { f.classList.remove('bad'); f.querySelector('.err').textContent = ''; e.target.removeAttribute('aria-invalid'); } });
  document.addEventListener('cablang', function () {
    fillSelects();
    form.querySelectorAll('.err[data-key]').forEach(function (e) { e.textContent = CAB.t(e.getAttribute('data-key')); });
    var r = $('result'); if (!r.hidden && lastV) show(build(lastV), false);
  });
  fillSelects();
})();
