/* CAB INSIDE — Cart Drawer & Checkout CRO Engine (v10)
   - Crisp inline SVG cart button with animated badge
   - 69 Algerian Wilayas (Law 26-06 / Decree 26-206, 2026) grouped: Historic 01–58 & New 59–69 (incl. 60 Barika)
   - Adaptive inline validation (Baymard standard) on blur & submit, zero focus loss
   - Flat 250 DZD delivery inside Batna wilaya per entire order + free pickup at Allées Ben Boulaïd
   - Order Reference ID (CAB-XXXX) + persistent recent-order receipt + Formspree primary + WhatsApp secondary */
(function () {
  'use strict';
  var d = document, C = window.CAB_CONFIG || {}, FEE = Number(C.deliveryFeeBatna) || 250;
  var P = {
    'old-school-casual-scarf': { img: 'casual-scarf.webp', n: ['Old School Casual Scarf', 'Écharpe Old School Casual', 'وشاح Old School Casual'] },
    'double-sided-scarf': { img: 'scarf-front-600.webp', n: ['Double-Sided Scarf', 'Écharpe double face', 'وشاح مزدوج الوجهين'] },
    '1932-cab-cap': { img: 'cap-card-600.webp', n: ['1932 Cab Cap', 'Casquette 1932 Cab', '1932 Cab Cap'] }
  };

  var WILAYAS_HIST = [
    '01 - أدرار / Adrar','02 - الشلف / Chlef','03 - الأغواط / Laghouat','04 - أم البواقي / Oum El Bouaghi',
    '05 - باتنة / Batna','06 - بجاية / Béjaïa','07 - بسكرة / Biskra','08 - بشار / Béchar',
    '09 - البليدة / Blida','10 - البويرة / Bouira','11 - تمنراست / Tamanrasset','12 - تبسة / Tébessa',
    '13 - تلمسان / Tlemcen','14 - تيارت / Tiaret','15 - تيزي وزو / Tizi Ouzou','16 - الجزائر / Alger',
    '17 - الجلفة / Djelfa','18 - جيجل / Jijel','19 - سطيف / Sétif','20 - سعيدة / Saïda',
    '21 - سكيكدة / Skikda','22 - سيدي بلعباس / Sidi Bel Abbès','23 - عنابة / Annaba','24 - قالمة / Guelma',
    '25 - قسنطينة / Constantine','26 - المدية / Médéa','27 - مستغانم / Mostaganem','28 - المسيلة / M’Sila',
    '29 - معسكر / Mascara','30 - ورقلة / Ouargla','31 - وهران / Oran','32 - البيض / El Bayadh',
    '33 - إليزي / Illizi','34 - برج بوعريريج / Bordj Bou Arréridj','35 - بومرداس / Boumerdès','36 - الطارف / El Tarf',
    '37 - تندوف / Tindouf','38 - تيسمسيلت / Tissemsilt','39 - الوادي / El Oued','40 - خنشلة / Khenchela',
    '41 - سوق أهراس / Souk Ahras','42 - تيبازة / Tipaza','43 - ميلة / Mila','44 - عين الدفلى / Aïn Defla',
    '45 - النعامة / Naâma','46 - عين تموشنت / Aïn Témouchent','47 - غرداية / Ghardaïa','48 - غليزان / Relizane',
    '49 - تيميمون / Timimoun','50 - برج باجي مختار / Bordj Badji Mokhtar','51 - أولاد جلال / Ouled Djellal','52 - بني عباس / Béni Abbès',
    '53 - عين صالح / In Salah','54 - عين قزام / In Guezzam','55 - تقرت / Touggourt','56 - جانت / Djanet',
    '57 - المغير / El M’Ghair','58 - المنيعة / El Meniaa'
  ];

  var WILAYAS_NEW = [
    '59 - أفلو / Aflou (الأغواط 03)',
    '60 - بريكة / Barika (باتنة 05)',
    '61 - القنطرة / El Kantara (بسكرة 07)',
    '62 - بئر العاتر / Bir El Ater (تبسة 12)',
    '63 - العريشة / El Aricha (تلمسان 13)',
    '64 - قصر الشلالة / Ksar Chellala (تيارت 14)',
    '65 - عين وسارة / Aïn Oussera (الجلفة 17)',
    '66 - مسعد / Messaad (الجلفة 17)',
    '67 - قصر البخاري / Ksar El Boukhari (المدية 26)',
    '68 - بوسعادة / Bou Saâda (المسيلة 28)',
    '69 - الأبيض سيدي الشيخ / El Abiodh Sidi Cheikh (البيض 32)'
  ];

  var T = {
    buy: ['Buy', 'Acheter', 'شراء'],
    add: ['Add to cart', 'Ajouter', 'أضف للسلة'],
    added: ['Added ✓', 'Ajouté ✓', 'تمت الإضافة ✓'],
    lowBadge: ['Almost sold out', 'Bientôt épuisé', 'قريب من النفاد'],
    vlowBadge: ['Very limited stock', 'Quantité très limitée', 'كمية جد محدودة'],
    toastAdded: ['Added to cart', 'Ajouté au panier', 'تمت الإضافة إلى السلة'],
    viewCart: ['View cart', 'Voir le panier', 'عرض السلة'],
    cart: ['Cart', 'Panier', 'السلة'],
    empty: ['Your cart is empty. Browse our limited drops to get started.', 'Votre panier est vide. Découvrez nos drops limités.', 'سلتك فارغة حالياً. تصفّح إصداراتنا المحدودة.'],
    rm: ['Remove', 'Retirer', 'حذف'],
    close: ['Close', 'Fermer', 'إغلاق'],
    dl: ['Receiving method', 'Mode de réception', 'طريقة الاستلام'],
    meet: ['Pickup at Allées Ben Boulaïd: free', 'Retrait aux Allées Ben Boulaïd : gratuit', 'استلام من ممرات بن بولعيد: مجاني'],
    home: ['Delivery inside Batna wilaya: ' + FEE + ' DZD', 'Livraison dans la wilaya de Batna : ' + FEE + ' DA', 'توصيل داخل ولاية باتنة: ' + FEE + ' دج'],
    out: ['Delivery outside wilaya (69 wilayas): prepaid', 'Livraison hors wilaya (69 wilayas) : prépayée', 'توصيل خارج الولاية (69 ولاية): دفع مسبق'],
    pickL: ['Pickup', 'Retrait', 'الاستلام'],
    checkout: ['Quick checkout', 'Commande rapide', 'إتمام الطلب'],
    addr: ['Town and full address', 'Commune et adresse complète', 'البلدية والعنوان الكامل'],
    addrIn: ['Neighborhood / address in Batna', 'Quartier / adresse à Batna', 'الحي / العنوان داخل باتنة'],
    errAddrEmpty: ['Enter your delivery address.', 'Entrez votre adresse de livraison.', 'أدخل عنوان التوصيل.'],
    errAddrShort: ['Please add a bit more detail (e.g. street or neighborhood).', 'Ajoutez un peu plus de détails (rue ou quartier).', 'أضف تفاصيل أكثر للعنوان (الحي أو الشارع).'],
    flatTip: ['Flat ' + FEE + ' DZD for the entire order — add another drop with zero extra delivery fee.', FEE + ' DA fixe pour toute la commande : ajoute une autre pièce sans frais en plus.', 'توصيل ثابت ' + FEE + ' دج للطلبية كلها — أضف قطعة أخرى بدون أي زيادة في التوصيل.'],
    xSellT: ['Complete your order', 'Complète ta commande', 'أكمل طلبك'],
    xAdd: ['+ Add', '+ Ajouter', '+ أضف'],
    wilayaPh: ['Select your wilaya (69 wilayas)', 'Choisissez votre wilaya (69 wilayas)', 'اختر ولايتك (69 ولاية)'],
    wGroupHist: ['Wilayas 01–58', 'Wilayas 01–58', 'الولايات 01–58'],
    wGroupNew: ['New 2026 Wilayas (59–69)', 'Nouvelles wilayas 2026 (59–69)', 'الولايات المستحدثة 2026 (59–69)'],
    wilayaLbl: ['Wilaya', 'Wilaya', 'الولاية'],
    errWilaya: ['Select your wilaya for shipping.', 'Choisissez votre wilaya de livraison.', 'اختر ولايتك للتوصيل خارج الولاية.'],
    sub: ['Products', 'Produits', 'المنتجات'],
    fee: ['Delivery', 'Livraison', 'التوصيل'],
    total: ['Total', 'Total', 'المجموع'],
    free: ['Free', 'Gratuit', 'مجاني'],
    tbc: ['to be confirmed', 'à confirmer', 'يُحدد عند التأكيد'],
    info: ['Your details', 'Vos coordonnées', 'معلومات الطلب'],
    name: ['Full name', 'Nom complet', 'الاسم الكامل'],
    phone: ['Phone number', 'Numéro de téléphone', 'رقم الهاتف'],
    phonePh: ['0550 12 34 56', '0550 12 34 56', '0550 12 34 56'],
    notes: ['Notes / preferred call or meetup time (optional)', 'Notes / horaire préféré (optionnel)', 'ملاحظات / وقت اللقاء أو الاتصال (اختياري)'],
    errNameEmpty: ['Enter your full name.', 'Entrez votre nom complet.', 'أدخل اسمك الكامل.'],
    errNameShort: ['Enter at least 2 characters.', 'Entrez au moins 2 caractères.', 'أدخل حرفين على الأقل.'],
    errPhoneEmpty: ['Enter your phone number so we can call to confirm.', 'Entrez votre numéro pour la confirmation.', 'أدخل رقم هاتفك لنتصل بك للتأكيد.'],
    errPhoneShort: ['Number looks too short — Algerian mobile numbers have 10 digits (e.g. 0669819394).', 'Numéro trop court — un mobile algérien compte 10 chiffres (ex. 0669819394).', 'الرقم ناقص — رقم الهاتف الجزائري يتكوّن من 10 أرقام (مثال: 0669819394).'],
    errPhonePrefix: ['Start with 05, 06, 07 (or +213).', 'Commencez par 05, 06 ou 07 (ou +213).', 'يجب أن يبدأ الرقم بـ 05 أو 06 أو 07 (أو +213).'],
    submit: ['Confirm & send order', 'Confirmer et envoyer', 'تأكيد وإرسال الطلب'],
    trust: ['✓ No payment now · We call you to confirm', '✓ Aucun paiement maintenant · Confirmation par appel', '✓ لا دفع الآن · نتصل بك للتأكيد قبل أي خطوة'],
    sending: ['Sending…', 'Envoi…', 'جارٍ الإرسال…'],
    okTitle: ['Order received!', 'Commande enregistrée !', 'تم تسجيل طلبك بنجاح!'],
    okBody: ['We will call you shortly to confirm your order and arrange pickup or delivery. Keep your reference number below.', 'Nous vous appellerons bientôt pour confirmer votre commande. Gardez votre référence ci-dessous.', 'سنتصل بك قريباً لتأكيد طلبك والاتفاق على الاستلام أو التوصيل. احتفظ برقم الطلب أدناه.'],
    refLbl: ['Order Ref', 'Réf. commande', 'رقم الطلب'],
    fail: ['Could not send your order. Check your connection and try again, or send via WhatsApp.', 'Impossible d’envoyer. Vérifiez votre connexion ou utilisez WhatsApp.', 'تعذّر إرسال الطلب. تحقّق من الاتصال وحاول مجدداً أو أرسل عبر واتساب.'],
    waOpt: ['Or send via WhatsApp', 'Ou envoyer sur WhatsApp', 'أو أرسل عبر واتساب'],
    waCopy: ['Send a copy on WhatsApp (optional)', 'Envoyer une copie sur WhatsApp (optionnel)', 'إرسال نسخة عبر واتساب (اختياري)'],
    lastOrder: ['View your last order receipt', 'Voir votre dernier reçu', 'عرض إيصال آخر طلب'],
    more: ['Continue shopping', 'Continuer', 'واصل التسوق'],
    browseDrops: ['Browse drops', 'Voir les drops', 'تصفّح الإصدارات'],
    cur: ['DZD', 'DA', 'دج']
  };

  function li() { var i = ['en', 'fr', 'ar'].indexOf(d.documentElement.lang); return i < 0 ? 2 : i; }
  function t(k) { return (T[k] && T[k][li()]) || k; }
  function money(n) { return Number(n).toLocaleString('en-US') + ' ' + t('cur'); }
  function clean(s, n) { return String(s || '').replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }
  function normalizeDigits(p) { return String(p || '').replace(/[\s.\-()]/g, ''); }
  function phoneError(p) {
    var s = normalizeDigits(p);
    if (!s) return t('errPhoneEmpty');
    if (/^(0|\+213|00213)[567]\d{8}$/.test(s)) return '';
    if (s.replace(/^\+213|^00213/, '0').length < 10) return t('errPhoneShort');
    return t('errPhonePrefix');
  }
  function nameError(n) {
    var s = clean(n, 60);
    if (!s) return t('errNameEmpty');
    if (s.length < 2) return t('errNameShort');
    return '';
  }
  function addrError(a) {
    var s = clean(a, 140);
    if (!s) return t('errAddrEmpty');
    if (s.length < 3) return t('errAddrShort');
    return '';
  }
  function makeRef() {
    var prefix = (C.orderPrefix || 'CAB').toUpperCase();
    var chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    var code = '';
    for (var i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return prefix + '-' + code;
  }

  var mem = {}, bn = {}, mode = 'cart', way = 'meet';
  var fs = { addr: '', name: '', phone: '', wilaya: '', notes: '' };
  var errs = { wilaya: '', name: '', phone: '', addr: '' };
  var netErr = '', lastSuccess = null, lastRef = '', toastTimer = null;

  try { mem = JSON.parse(localStorage.getItem('cab-cart')) || {}; } catch (e) {}
  var savedReceipt = null;
  try { savedReceipt = JSON.parse(localStorage.getItem('cab-last-order')) || null; } catch (e) {}

  function list(src) {
    var m = src || mem;
    return Object.keys(m).filter(function (s) {
      return P[s] && m[s] > 0 && C.products && C.products[s] && C.products[s].status !== 'soldout';
    });
  }
  function el(tag, cls, text) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function btn(cls, text, fn) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.onclick = fn;
    return b;
  }

  /* Crisp Inline SVG Cart Button */
  var icon = el('button', 'k-icon');
  icon.type = 'button';
  icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg><span class="k-icon-n">0</span>';
  var badgeEl = icon.querySelector('.k-icon-n');
  icon.onclick = function () { lastSuccess = null; netErr = ''; mode = 'cart'; open(); };

  var dlg = el('dialog', 'k-drawer');
  dlg.setAttribute('aria-modal', 'true');
  var toast = el('div', 'k-toast');
  toast.hidden = true;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  var hdr = d.querySelector('.hdr-r');
  if (hdr) hdr.insertBefore(icon, hdr.firstChild);
  d.body.appendChild(dlg);
  d.body.appendChild(toast);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  function showToast() {
    toast.textContent = '';
    toast.appendChild(el('span', '', t('toastAdded')));
    toast.appendChild(btn('k-toast-btn', t('viewCart'), function () {
      toast.hidden = true;
      lastSuccess = null;
      netErr = '';
      mode = 'cart';
      open();
    }));
    toast.hidden = false;
    toast.classList.remove('is-show');
    void toast.offsetWidth;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-show');
      setTimeout(function () { toast.hidden = true; }, 220);
    }, 3200);
  }

  function mascot() { var i = el('img', 'k-mascot'); i.src = 'mascot.webp'; i.alt = 'CAB INSIDE'; return i; }
  function open() { render(); if (!dlg.open) dlg.showModal(); }
  function maxOf(s) { return (C.products[s] && C.products[s].max) ? C.products[s].max : Infinity; }
  function save() { try { localStorage.setItem('cab-cart', JSON.stringify(mem)); } catch (e) {} render(); }
  function change(s, q) {
    var m = mode === 'buy' ? bn : mem;
    var minVal = (mode === 'buy' && list(bn).length === 1 && s === list(bn)[0]) ? 1 : 0;
    m[s] = Math.max(minVal, Math.min((m[s] || 0) + q, maxOf(s)));
    lastSuccess = null;
    save();
  }
  function pulseIcon() {
    icon.classList.remove('k-pulse');
    void icon.offsetWidth;
    icon.classList.add('k-pulse');
  }
  function updateBadge() {
    var n = 0;
    list().forEach(function (s) { n += mem[s]; });
    badgeEl.textContent = String(n);
    icon.setAttribute('aria-label', t('cart') + ' (' + n + ')');
  }
  function updateProductButtons() {
    d.querySelectorAll('.k-buy').forEach(function (b) { b.textContent = t('buy'); });
    d.querySelectorAll('.k-add').forEach(function (b) {
      if (b.dataset.flash === '1') return;
      b.textContent = t('add');
      b.disabled = false;
    });
  }

  /* Inject Buy + Add-to-Cart next to every valid reserve link */
  d.querySelectorAll('a[data-reserve-link]').forEach(function (a) {
    var m = /reserve\.html\?p=([^&]+)/.exec(a.getAttribute('href') || '');
    if (!m || !P[m[1]] || !C.products || !C.products[m[1]] || C.products[m[1]].status === 'soldout') return;
    var slug = m[1];
    var isSticky = !!a.closest('.pd-sticky');

    var buyBtn = btn((a.className + ' k-buy').trim(), t('buy'), function () {
      lastSuccess = null;
      netErr = '';
      mode = 'buy';
      bn = {};
      bn[slug] = 1;
      open();
    });

    var addBtn = btn((isSticky ? 'btn btn--line k-add' : 'btn btn--line btn--sm k-add'), t('add'), function () {
      mem[slug] = Math.min((mem[slug] || 0) + 1, maxOf(slug));
      lastSuccess = null;
      netErr = '';
      try { localStorage.setItem('cab-cart', JSON.stringify(mem)); } catch (e) {}
      updateBadge();
      pulseIcon();
      showToast();
      addBtn.dataset.flash = '1';
      addBtn.textContent = t('added');
      setTimeout(function () { delete addBtn.dataset.flash; updateProductButtons(); }, 1200);
    });

    a.hidden = true;
    a.style.display = 'none';

    if (isSticky) {
      a.parentNode.insertBefore(buyBtn, a);
      a.parentNode.insertBefore(addBtn, a);
    } else {
      var wrap = el('span', 'k-acts');
      wrap.appendChild(buyBtn);
      wrap.appendChild(addBtn);
      a.parentNode.insertBefore(wrap, a);
    }
  });

  function buildOrderText(ref, lines, sum, fee, details) {
    var parts = ['CAB INSIDE — ' + ref].concat(lines, '', t(way));
    if (way === 'out' && details && details.wilaya) parts.push(t('wilayaLbl') + ': ' + details.wilaya);
    if (details) {
      if (details.name) parts.push(t('name') + ': ' + details.name);
      if (details.phone) parts.push(t('phone') + ': ' + details.phone);
      if (details.addr && way !== 'meet') parts.push(t(way === 'home' ? 'addrIn' : 'addr') + ': ' + details.addr);
      if (details.notes) parts.push(t('notes').split(' (')[0] + ': ' + details.notes);
    }
    parts.push(
      '',
      t('sub') + ': ' + money(sum),
      t(way === 'meet' ? 'pickL' : 'fee') + ': ' + (way === 'out' ? t('tbc') : (fee ? money(fee) : t('free'))),
      t('total') + ': ' + money(sum + fee) + (way === 'out' ? ' + ' + t('fee') : '')
    );
    return parts.join('\n');
  }

  function waHref(text) {
    return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);
  }

  function appendWilayaOptions(sel) {
    var ph = el('option', '', t('wilayaPh'));
    ph.value = '';
    sel.appendChild(ph);

    var g1 = el('optgroup'); g1.label = t('wGroupHist');
    WILAYAS_HIST.forEach(function (w) {
      var o = el('option', '', w); o.value = w; if (fs.wilaya === w) o.selected = true; g1.appendChild(o);
    });
    sel.appendChild(g1);

    var g2 = el('optgroup'); g2.label = t('wGroupNew');
    WILAYAS_NEW.forEach(function (w) {
      var o = el('option', '', w); o.value = w; if (fs.wilaya === w) o.selected = true; g2.appendChild(o);
    });
    sel.appendChild(g2);
  }

  function render() {
    var buying = mode === 'buy', qty = buying ? bn : mem;
    var old = dlg.querySelector('.k-body'), top = old ? old.scrollTop : 0;
    var items = list(qty), n = 0, sum = 0, lines = [];
    items.forEach(function (s) { n += qty[s]; sum += qty[s] * C.products[s].price; });
    updateBadge();
    updateProductButtons();

    dlg.textContent = '';
    var head = el('div', 'k-head');
    head.appendChild(el('h2', '', buying ? t('checkout') : t('cart') + ' (' + n + ')'));
    var xBtn = btn('k-x', '×', function () { dlg.close(); });
    xBtn.setAttribute('aria-label', t('close'));
    head.appendChild(xBtn);
    dlg.appendChild(head);

    if (lastSuccess) {
      var box = el('div', 'k-ok');
      box.appendChild(mascot());
      box.appendChild(el('span', 'k-ok-ref', t('refLbl') + ': ' + lastRef));
      box.appendChild(el('h3', '', t('okTitle')));
      box.appendChild(el('p', '', t('okBody')));
      box.appendChild(el('pre', 'k-ok-msg', lastSuccess));
      if (/^\d{8,15}$/.test(C.whatsapp || '')) {
        var waDone = el('a', 'k-wa-btn', t('waCopy'));
        waDone.target = '_blank'; waDone.rel = 'noopener'; waDone.href = waHref(lastSuccess);
        box.appendChild(waDone);
      }
      box.appendChild(btn('k-more', t('more'), function () { lastSuccess = null; dlg.close(); }));
      dlg.appendChild(box);
      return;
    }

    if (!items.length) {
      var emp = el('div', 'k-empty');
      emp.appendChild(mascot());
      emp.appendChild(el('p', '', t('empty')));
      var br = el('a', 'btn btn--primary', t('browseDrops'));
      br.href = 'drops.html';
      br.onclick = function () { dlg.close(); };
      emp.appendChild(br);
      if (savedReceipt && savedReceipt.msg) {
        var lastB = el('div', 'k-last-banner');
        lastB.appendChild(el('span', '', t('refLbl') + ': ' + savedReceipt.ref));
        lastB.appendChild(btn('', t('lastOrder'), function () {
          lastRef = savedReceipt.ref;
          lastSuccess = savedReceipt.msg;
          render();
        }));
        emp.appendChild(lastB);
      }
      dlg.appendChild(emp);
      return;
    }

    var body = el('div', 'k-body'), foot = el('div', 'k-foot');

    if (savedReceipt && savedReceipt.msg) {
      var rb = el('div', 'k-last-banner');
      rb.appendChild(el('span', '', t('refLbl') + ': ' + savedReceipt.ref));
      rb.appendChild(btn('', t('lastOrder'), function () {
        lastRef = savedReceipt.ref;
        lastSuccess = savedReceipt.msg;
        render();
      }));
      body.appendChild(rb);
    }

    items.forEach(function (s) {
      var prod = C.products[s];
      var row = el('div', 'k-row'), pic = el('div', 'k-pic'), info = el('div', 'k-info'), q = el('div', 'k-q'), step = el('div', 'k-step'), max = maxOf(s);
      (s === 'double-sided-scarf' ? [P[s].img, 'scarf-back-600.webp'] : [P[s].img]).forEach(function (src) {
        var im = el('img'); im.src = src; im.alt = ''; pic.appendChild(im);
      });
      info.appendChild(el('b', '', P[s].n[li()]));
      info.appendChild(el('div', 'k-price', money(prod.price * qty[s])));
      if (prod.status === 'low') {
        info.appendChild(el('div', 'k-stock', prod.label === 'status.vlow' ? t('vlowBadge') : t('lowBadge')));
      }
      var minus = btn('', '−', function () { change(s, -1); });
      minus.disabled = buying && items.length === 1 && qty[s] <= 1;
      var plus = btn('', '+', function () { change(s, 1); });
      plus.disabled = qty[s] >= max;
      step.appendChild(minus);
      step.appendChild(el('span', '', String(qty[s])));
      step.appendChild(plus);
      q.appendChild(step);
      if (!buying || items.length > 1) {
        q.appendChild(btn('k-rm', t('rm'), function () { qty[s] = 0; save(); }));
      }
      info.appendChild(q);
      row.appendChild(pic);
      row.appendChild(info);
      body.appendChild(row);
      lines.push('- ' + P[s].n[li()] + ' × ' + qty[s]);
    });

    /* Delivery Selector */
    var f = el('fieldset');
    f.appendChild(el('legend', '', t('dl')));
    ['meet', 'home', 'out'].forEach(function (v) {
      var l = el('label', 'k-radio'), r = el('input'), parts = t(v).split(': ');
      r.type = 'radio'; r.name = 'k-way'; r.checked = way === v;
      r.onchange = function () {
        if (way !== v) fs.addr = '';
        way = v; errs.addr = ''; errs.wilaya = ''; netErr = '';
        render();
      };
      l.appendChild(r);
      l.appendChild(el('span', 'k-name', parts[0]));
      l.appendChild(el('span', 'k-cost', parts[1]));
      f.appendChild(l);
    });
    if (way === 'home') f.appendChild(el('div', 'k-tip', t('flatTip')));
    body.appendChild(f);

    var fee = way === 'home' ? FEE : 0;
    var hasFormspree = /^https:\/\/formspree\.io\/f\//.test(C.formEndpoint || '');
    var waLink = null;

    function updateWaHref() {
      if (!waLink) return;
      waLink.href = waHref(buildOrderText('WEB', lines, sum, fee, fs));
    }

    function setFieldErr(wrap, inp, msg) {
      var oldErr = wrap.querySelector('.k-err');
      if (msg) {
        inp.classList.add('k-inp--bad');
        inp.setAttribute('aria-invalid', 'true');
        if (!oldErr) { oldErr = el('span', 'k-err'); oldErr.id = inp.id + '-err'; wrap.appendChild(oldErr); }
        oldErr.textContent = msg;
        inp.setAttribute('aria-describedby', oldErr.id);
      } else {
        inp.classList.remove('k-inp--bad');
        inp.removeAttribute('aria-invalid');
        inp.removeAttribute('aria-describedby');
        if (oldErr) oldErr.remove();
      }
    }

    var cf = null, wilayaWrap = null, wilayaSel = null, nameWrap = null, nameInp = null, phoneWrap = null, phoneInp = null, addrWrap = null, addrInp = null;
    if (hasFormspree) {
      cf = el('div', 'k-form');
      cf.appendChild(el('div', 'k-form-t', t('info')));

      if (way === 'out') {
        wilayaWrap = el('div', 'k-fld');
        wilayaSel = el('select', 'k-inp');
        wilayaSel.id = 'k_wilaya'; wilayaSel.name = 'k_wilaya';
        appendWilayaOptions(wilayaSel);
        wilayaSel.onchange = function () {
          fs.wilaya = wilayaSel.value;
          errs.wilaya = fs.wilaya ? '' : t('errWilaya');
          setFieldErr(wilayaWrap, wilayaSel, errs.wilaya);
          updateWaHref();
        };
        wilayaWrap.appendChild(wilayaSel);
        if (errs.wilaya) setFieldErr(wilayaWrap, wilayaSel, errs.wilaya);
        cf.appendChild(wilayaWrap);
      }

      nameWrap = el('div', 'k-fld');
      nameInp = el('input', 'k-inp');
      nameInp.id = 'k_name'; nameInp.type = 'text'; nameInp.name = 'k_name'; nameInp.autocomplete = 'name';
      nameInp.placeholder = t('name'); nameInp.value = fs.name;
      nameInp.oninput = function () {
        fs.name = nameInp.value;
        if (errs.name) { errs.name = nameError(fs.name); setFieldErr(nameWrap, nameInp, errs.name); }
        updateWaHref();
      };
      nameInp.onblur = function () {
        if (fs.name) { errs.name = nameError(fs.name); setFieldErr(nameWrap, nameInp, errs.name); }
      };
      nameWrap.appendChild(nameInp);
      if (errs.name) setFieldErr(nameWrap, nameInp, errs.name);
      cf.appendChild(nameWrap);

      phoneWrap = el('div', 'k-fld');
      phoneInp = el('input', 'k-inp');
      phoneInp.id = 'k_phone'; phoneInp.type = 'tel'; phoneInp.inputMode = 'tel'; phoneInp.name = 'k_phone';
      phoneInp.autocomplete = 'tel'; phoneInp.dir = 'ltr';
      phoneInp.placeholder = t('phone') + ' (' + t('phonePh') + ')'; phoneInp.value = fs.phone;
      phoneInp.oninput = function () {
        fs.phone = phoneInp.value;
        if (errs.phone) { errs.phone = phoneError(fs.phone); setFieldErr(phoneWrap, phoneInp, errs.phone); }
        updateWaHref();
      };
      phoneInp.onblur = function () {
        if (fs.phone) { errs.phone = phoneError(fs.phone); setFieldErr(phoneWrap, phoneInp, errs.phone); }
      };
      phoneWrap.appendChild(phoneInp);
      if (errs.phone) setFieldErr(phoneWrap, phoneInp, errs.phone);
      cf.appendChild(phoneWrap);

      if (way !== 'meet') {
        addrWrap = el('div', 'k-fld');
        addrInp = el('input', 'k-inp');
        addrInp.id = 'k_addr'; addrInp.type = 'text'; addrInp.name = 'k_addr'; addrInp.autocomplete = 'street-address';
        addrInp.placeholder = t(way === 'home' ? 'addrIn' : 'addr'); addrInp.value = fs.addr;
        addrInp.oninput = function () {
          fs.addr = addrInp.value;
          if (errs.addr) { errs.addr = addrError(fs.addr); setFieldErr(addrWrap, addrInp, errs.addr); }
          updateWaHref();
        };
        addrInp.onblur = function () {
          if (fs.addr) { errs.addr = addrError(fs.addr); setFieldErr(addrWrap, addrInp, errs.addr); }
        };
        addrWrap.appendChild(addrInp);
        if (errs.addr) setFieldErr(addrWrap, addrInp, errs.addr);
        cf.appendChild(addrWrap);
      }

      var notesInp = el('textarea', 'k-inp k-notes');
      notesInp.rows = 2; notesInp.name = 'k_notes';
      notesInp.placeholder = t('notes'); notesInp.value = fs.notes;
      notesInp.oninput = function () { fs.notes = notesInp.value; updateWaHref(); };
      cf.appendChild(notesInp);

      if (netErr) cf.appendChild(el('div', 'k-err-box', netErr));
      body.appendChild(cf);
    }

    /* Non-intrusive 1-tap cross-sell (shown in BOTH cart and buy-now mode!) */
    var extras = Object.keys(P).filter(function (s) {
      return !qty[s] && C.products && C.products[s] && C.products[s].status !== 'soldout';
    });
    if (extras.length) {
      var xs = el('div', 'k-xsell');
      xs.appendChild(el('div', 'k-xsell-t', t('xSellT')));
      var xlist = el('div', 'k-xsell-l');
      extras.forEach(function (s) {
        var c = el('div', 'k-xsell-c');
        var im = el('img'); im.src = P[s].img; im.alt = ''; c.appendChild(im);
        var meta = el('div', 'k-xsell-m');
        meta.appendChild(el('span', 'k-xsell-n', P[s].n[li()]));
        meta.appendChild(el('span', 'k-xsell-p', money(C.products[s].price)));
        c.appendChild(meta);
        c.appendChild(btn('k-xsell-b', t('xAdd'), function () {
          qty[s] = (qty[s] || 0) + 1;
          save();
          pulseIcon();
        }));
        xlist.appendChild(c);
      });
      xs.appendChild(xlist);
      body.appendChild(xs);
    }

    /* Totals Footer */
    [
      [t('sub'), money(sum)],
      [t(way === 'meet' ? 'pickL' : 'fee'), way === 'out' ? t('tbc') : (fee ? money(fee) : t('free'))],
      [t('total'), money(sum + fee) + (way === 'out' ? ' + ' + t('fee') : '')]
    ].forEach(function (x, i) {
      var r = el('div', i === 2 ? 'k-total' : 'k-line');
      r.appendChild(el('span', '', x[0]));
      r.appendChild(el('span', '', x[1]));
      foot.appendChild(r);
    });

    if (hasFormspree) {
      var subBtn = btn('k-send', t('submit'), function () {
        netErr = '';
        errs.wilaya = way === 'out' && !fs.wilaya ? t('errWilaya') : '';
        errs.name = nameError(fs.name);
        errs.phone = phoneError(fs.phone);
        errs.addr = way !== 'meet' ? addrError(fs.addr) : '';

        if (wilayaSel) setFieldErr(wilayaWrap, wilayaSel, errs.wilaya);
        setFieldErr(nameWrap, nameInp, errs.name);
        setFieldErr(phoneWrap, phoneInp, errs.phone);
        if (addrInp) setFieldErr(addrWrap, addrInp, errs.addr);

        var firstBad = errs.wilaya ? wilayaSel : errs.name ? nameInp : errs.phone ? phoneInp : errs.addr ? addrInp : null;
        if (firstBad) {
          firstBad.scrollIntoView({ block: 'center', behavior: 'smooth' });
          firstBad.focus({ preventScroll: true });
          return;
        }

        subBtn.disabled = true;
        subBtn.textContent = t('sending');
        var ref = makeRef();
        var cleanName = clean(fs.name, 60), cleanPhone = clean(fs.phone, 20), cleanAddr = clean(fs.addr, 140), cleanNotes = clean(fs.notes, 400);
        var arItems = items.map(function (s) {
          return '- ' + P[s].n[2] + ' × ' + qty[s] + ' (' + (C.products[s].price * qty[s]).toLocaleString('en-US') + ' دج)';
        }).join('\n');

        var payload = {
          _subject: 'CAB INSIDE — طلب جديد #' + ref,
          order_ref: ref,
          name: cleanName,
          phone: cleanPhone,
          delivery: T[way][2],
          wilaya: way === 'out' ? fs.wilaya : '05 - باتنة / Batna',
          items: arItems,
          subtotal: sum.toLocaleString('en-US') + ' دج',
          delivery_fee: way === 'out' ? T.tbc[2] : (fee ? fee.toLocaleString('en-US') + ' دج (للطلبية كلها)' : T.free[2]),
          total: (sum + fee).toLocaleString('en-US') + ' دج' + (way === 'out' ? ' + التوصيل' : ''),
          address: way === 'meet' ? '—' : cleanAddr,
          notes: cleanNotes
        };

        function sendOrder(attempt) {
          return fetch(C.formEndpoint, {
            method: 'POST',
            headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          })
            .then(function (res) {
              return res.json().catch(function () { return {}; }).then(function (body) {
                if (!res.ok || body.ok === false || (body.errors && body.errors.length)) {
                  var err = new Error('HTTP ' + res.status);
                  err.noRetry = res.status >= 400 && res.status < 500;
                  throw err;
                }
                return body;
              });
            })
            .catch(function (err) {
              if (attempt < 1 && !err.noRetry) {
                return new Promise(function (resolve) { setTimeout(resolve, 1200); })
                  .then(function () { return sendOrder(attempt + 1); });
              }
              throw err;
            });
        }

        sendOrder(0)
          .then(function () {
            var msg = buildOrderText(ref, lines, sum, fee, { name: cleanName, phone: cleanPhone, wilaya: fs.wilaya, addr: cleanAddr, notes: cleanNotes });
            lastRef = ref;
            lastSuccess = msg;
            savedReceipt = { ref: ref, msg: msg };
            try { localStorage.setItem('cab-last-order', JSON.stringify(savedReceipt)); } catch (e) {}
            if (buying) bn = {}; else mem = {};
            fs = { addr: '', name: '', phone: '', wilaya: '', notes: '' };
            errs = { wilaya: '', name: '', phone: '', addr: '' };
            try { localStorage.setItem('cab-cart', JSON.stringify(mem)); } catch (e) {}
            render();
          })
          .catch(function (err) {
            netErr = t('fail') + (err && err.message && err.message.indexOf('HTTP ') === 0 ? ' (' + err.message + ')' : '');
            subBtn.disabled = false;
            subBtn.textContent = t('submit');
            render();
          });
      });
      foot.appendChild(subBtn);
      foot.appendChild(el('div', 'k-trust', t('trust')));
    }

    if (/^\d{8,15}$/.test(C.whatsapp || '')) {
      waLink = el('a', hasFormspree ? 'k-wa-link' : 'k-send', t('waOpt'));
      waLink.target = '_blank'; waLink.rel = 'noopener';
      updateWaHref();
      foot.appendChild(waLink);
    }
    foot.appendChild(btn('k-more', t('more'), function () { dlg.close(); }));

    dlg.appendChild(body);
    dlg.appendChild(foot);
    body.scrollTop = top;
  }

  new MutationObserver(render).observe(d.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();

  var qb = /[?&]buy=([^&]+)/.exec(location.search);
  if (qb && P[qb[1]] && C.products && C.products[qb[1]] && C.products[qb[1]].status !== 'soldout') {
    mode = 'buy'; bn[qb[1]] = 1; open();
  }
})();
