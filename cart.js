/* CAB INSIDE cart — v14: Buy + side Add-to-Cart, no artificial stock cap, flat 250 DZD per order, 1-tap cross-sell, delivery incentive, trust line, Formspree checkout + optional WhatsApp, 58 wilayas, toast, auto-focus validation */
(function () {
  'use strict';
  var d = document, C = window.CAB_CONFIG, FEE = 250;
  var P = {
    'old-school-casual-scarf': { img: 'casual-scarf.webp', n: ['Old School Casual scarf', 'Écharpe Old School Casual', 'وشاح Old School Casual'] },
    'double-sided-scarf': { img: 'scarf-front-600.webp', n: ['Double-sided scarf', 'Écharpe double face', 'وشاح مزدوج الوجهين'] },
    '1932-cab-cap': { img: 'cap-card-600.webp', n: ['1932 CAB Cap', 'Casquette 1932 CAB', '1932 CAB Cap'] }
  };
  var WILAYAS = [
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
  var T = {
    buy: ['Buy', 'Acheter', 'شراء'],
    add: ['Add to cart', 'Ajouter', 'أضف للسلة'],
    added: ['Added ✓', 'Ajouté ✓', 'تمت الإضافة ✓'],
    lowBadge: ['Limited stock', 'Stock limité', 'كمية قليلة'],
    vlowBadge: ['Very limited stock', 'Quantité très limitée', 'كمية جد محدودة'],
    toastAdded: ['Added to cart', 'Ajouté au panier', 'تمت الإضافة إلى السلة'],
    viewCart: ['View cart', 'Voir le panier', 'عرض السلة'],
    cart: ['Cart', 'Panier', 'السلة'],
    empty: ['Your cart is empty', 'Votre panier est vide', 'سلتك فارغة'],
    rm: ['Remove', 'Retirer', 'حذف'],
    dl: ['Receiving method', 'Mode de réception', 'طريقة الاستلام'],
    meet: ['Pickup at Allées Ben Boulaïd: free', 'Retrait aux Allées Ben Boulaïd : gratuit', 'استلام من ممرات بن بولعيد: مجاني'],
    home: ['Delivery inside Batna wilaya: 250 DZD', 'Livraison dans la wilaya de Batna : 250 DA', 'توصيل داخل ولاية باتنة: 250 دج'],
    out: ['Delivery outside the wilaya: prepaid', 'Livraison hors wilaya : prépayée', 'توصيل خارج الولاية: بعد دفع مسبق'],
    pickL: ['Pickup', 'Retrait', 'الاستلام'],
    checkout: ['Checkout', 'Commander', 'إتمام الشراء'],
    addr: ['Town and address', 'Commune et adresse', 'البلدية والعنوان'],
    addrIn: ['Address', 'Adresse', 'العنوان'],
    errAddrIn: ['Enter your address.', 'Entrez votre adresse.', 'أدخل العنوان.'],
    errAddr: ['Enter your town and address.', 'Entrez votre commune et adresse.', 'أدخل البلدية والعنوان.'],
    flatTip: ['Flat 250 DZD for the whole order — add another piece with zero extra delivery fee.', '250 DA fixe par commande : ajoute une autre pièce sans frais de livraison en plus.', 'توصيل ثابت 250 دج للطلبية كلها — أضف قطعة ثانية بدون أي زيادة في التوصيل.'],
    xSellT: ['Complete your order', 'Complète ta commande', 'أكمل طلبك'],
    xAdd: ['+ Add', '+ Ajouter', '+ أضف'],
    wilayaPh: ['Select your wilaya', 'Choisissez votre wilaya', 'اختر ولايتك'],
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
    notes: ['Notes / meetup time (optional)', 'Notes / horaire (optionnel)', 'ملاحظات / وقت اللقاء (اختياري)'],
    errName: ['Enter your full name.', 'Entrez votre nom complet.', 'أدخل اسمك الكامل.'],
    errPhone: ['Enter a valid Algerian mobile number.', 'Entrez un numéro mobile algérien valide.', 'أدخل رقم هاتف جزائري صالح.'],
    submit: ['Confirm & send order', 'Confirmer et envoyer', 'تأكيد وإرسال الطلب'],
    trust: ['✓ No payment now · We call you to confirm', '✓ Aucun paiement maintenant · Confirmation par appel', '✓ لا دفع الآن · نتصل بك للتأكيد قبل أي خطوة'],
    sending: ['Sending…', 'Envoi…', 'جارٍ الإرسال…'],
    okTitle: ['Order received!', 'Commande enregistrée !', 'تم تسجيل طلبك بنجاح!'],
    okBody: ['We will call you shortly to confirm your order and arrange pickup or delivery.', 'Nous vous appellerons bientôt pour confirmer votre commande.', 'سنتصل بك قريباً لتأكيد طلبك والاتفاق على الاستلام أو التوصيل.'],
    fail: ['Could not send your order. Check your connection and try again, or send via WhatsApp.', 'Impossible d’envoyer. Vérifiez votre connexion ou utilisez WhatsApp.', 'تعذّر إرسال الطلب. تحقّق من الاتصال وحاول مجدداً أو أرسل عبر واتساب.'],
    waOpt: ['Or send via WhatsApp', 'Ou envoyer sur WhatsApp', 'أو أرسل عبر واتساب'],
    waCopy: ['Send a copy on WhatsApp (optional)', 'Envoyer une copie sur WhatsApp (optionnel)', 'إرسال نسخة عبر واتساب (اختياري)'],
    more: ['Continue shopping', 'Continuer', 'واصل التسوق'],
    cur: ['DZD', 'DA', 'دج']
  };

  function li() { var i = ['en', 'fr', 'ar'].indexOf(d.documentElement.lang); return i < 0 ? 2 : i; }
  function t(k) { return T[k][li()]; }
  function money(n) { return n.toLocaleString('en-US') + ' ' + t('cur'); }
  function clean(s, n) { return String(s || '').replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }
  function phoneOk(p) { return /^(0|\+213|00213)[567]\d{8}$/.test(String(p || '').replace(/[\s.\-()]/g, '')); }

  var mem = {}, bn = {}, mode = 'cart', way = 'meet', fs = { addr: '', name: '', phone: '', wilaya: '', notes: '', gotcha: '' };
  var lastSuccess = null, formErr = '', formErrField = '', toastTimer = null;
  try { mem = JSON.parse(localStorage.getItem('cab-cart')) || {}; } catch (e) {}

  function list(src) {
    var m = src || mem;
    return Object.keys(m).filter(function (s) {
      return P[s] && m[s] > 0 && C.products[s] && C.products[s].status !== 'soldout';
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

  var icon = btn('k-icon', '', function () { lastSuccess = null; formErr = ''; formErrField = ''; mode = 'cart'; open(); });
  var dlg = el('dialog', 'k-drawer');
  var toast = el('div', 'k-toast');
  toast.hidden = true;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  var hdr = d.querySelector('.hdr-r');
  if (hdr) hdr.insertBefore(icon, hdr.firstChild);

  d.body.appendChild(dlg);
  d.body.appendChild(toast);
  dlg.onclick = function (e) { if (e.target === dlg) dlg.close(); };

  function showToast() {
    toast.textContent = '';
    toast.appendChild(el('span', '', t('toastAdded')));
    toast.appendChild(btn('k-toast-btn', t('viewCart'), function () {
      toast.hidden = true;
      lastSuccess = null;
      mode = 'cart';
      formErr = '';
      formErrField = '';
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
    m[s] = Math.max(mode === 'buy' ? 1 : 0, Math.min((m[s] || 0) + q, maxOf(s)));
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
    icon.textContent = '🛒 ' + n;
    icon.setAttribute('aria-label', t('cart') + ' ' + n);
  }
  function updateProductButtons() {
    d.querySelectorAll('.k-buy').forEach(function (b) { b.textContent = t('buy'); });
    d.querySelectorAll('.k-add').forEach(function (b) {
      if (b.dataset.flash === '1') return;
      b.textContent = t('add');
      b.disabled = false;
    });
  }

  /* Inject Buy (primary) + Add to Cart (secondary side option) next to every valid reserve link */
  d.querySelectorAll('a[data-reserve-link]').forEach(function (a) {
    var m = /reserve\.html\?p=([^&]+)/.exec(a.getAttribute('href') || '');
    if (!m || !P[m[1]] || !C.products[m[1]] || C.products[m[1]].status === 'soldout') return;
    var slug = m[1];
    var isSticky = !!a.closest('.pd-sticky');

    var buyBtn = btn((a.className + ' k-buy').trim(), '', function () {
      lastSuccess = null;
      formErr = '';
      formErrField = '';
      mode = 'buy'; bn = {}; bn[slug] = 1;
      open();
    });

    var addBtn = btn((isSticky ? 'btn btn--line k-add k-add--sm' : 'btn btn--line btn--sm k-add'), '', function () {
      var cur = mem[slug] || 0, mx = maxOf(slug);
      mem[slug] = Math.min(cur + 1, mx);
      lastSuccess = null;
      formErr = '';
      formErrField = '';
      try { localStorage.setItem('cab-cart', JSON.stringify(mem)); } catch (e) {}
      updateBadge();
      pulseIcon();
      showToast();
      addBtn.dataset.flash = '1';
      addBtn.textContent = t('added');
      setTimeout(function () {
        delete addBtn.dataset.flash;
        updateProductButtons();
      }, 1200);
    });
    addBtn.dataset.slug = slug;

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

  function buildOrderText(items, lines, sum, fee, details) {
    var rows = [
      [t('sub'), money(sum)],
      [t(way === 'meet' ? 'pickL' : 'fee'), way === 'out' ? t('tbc') : fee ? money(fee) : t('free')],
      [t('total'), money(sum + fee) + (way === 'out' ? ' + ' + t('fee') : '')]
    ];
    var parts = ['CAB INSIDE'].concat(lines, t(way));
    if (way === 'out' && details && details.wilaya) {
      parts.push(t('wilayaLbl') + ': ' + details.wilaya);
    }
    if (details) {
      if (details.name) parts.push(t('name') + ': ' + details.name);
      if (details.phone) parts.push(t('phone') + ': ' + details.phone);
      if (details.addr && way !== 'meet') parts.push(t(way === 'home' ? 'addrIn' : 'addr') + ': ' + details.addr);
      if (details.notes) parts.push(t('notes').split(' (')[0] + ': ' + details.notes);
    }
    parts = parts.concat(rows.map(function (x) { return x.join(': '); }));
    return parts.join('\n');
  }

  function waHref(text) {
    return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text);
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
    head.appendChild(btn('k-x', '×', function () { dlg.close(); }));
    dlg.appendChild(head);

    if (lastSuccess) {
      var box = el('div', 'k-ok');
      box.appendChild(mascot());
      box.appendChild(el('h3', '', t('okTitle')));
      box.appendChild(el('p', '', t('okBody')));
      box.appendChild(el('pre', 'k-ok-msg', lastSuccess));
      if (/^\d{8,15}$/.test(C.whatsapp || '')) {
        var waDone = el('a', 'k-wa', t('waCopy'));
        waDone.target = '_blank';
        waDone.rel = 'noopener';
        waDone.href = waHref(lastSuccess);
        box.appendChild(waDone);
      }
      box.appendChild(btn('k-more', t('more'), function () { lastSuccess = null; dlg.close(); }));
      dlg.appendChild(box);
      return;
    }

    if (!items.length) {
      dlg.appendChild(mascot());
      dlg.appendChild(el('p', '', t('empty')));
      return;
    }

    var body = el('div', 'k-body'), foot = el('div', 'k-foot');
    items.forEach(function (s) {
      var prod = C.products[s];
      var row = el('div', 'k-row'), pic = el('div', 'k-pic'), info = el('div', 'k-info'), q = el('div', 'k-q'), step = el('div', 'k-step'), max = maxOf(s);
      (s === 'double-sided-scarf' ? [P[s].img, 'scarf-back-600.webp'] : [P[s].img]).forEach(function (src) {
        var i = el('img'); i.src = src; i.alt = ''; pic.appendChild(i);
      });
      info.appendChild(el('b', '', P[s].n[li()]));
      info.appendChild(el('div', 'k-price', money(prod.price * qty[s])));
      if (prod.status === 'low') {
        info.appendChild(el('div', 'k-stock', prod.label === 'status.vlow' ? t('vlowBadge') : t('lowBadge')));
      }
      var plus = btn('', '+', function () { change(s, 1); });
      plus.disabled = qty[s] >= max;
      step.appendChild(btn('', '−', function () { change(s, -1); }));
      step.appendChild(el('span', '', qty[s]));
      step.appendChild(plus);
      q.appendChild(step);
      if (!buying) q.appendChild(btn('k-rm', t('rm'), function () { mem[s] = 0; save(); }));
      info.appendChild(q);
      row.appendChild(pic);
      row.appendChild(info);
      body.appendChild(row);
      lines.push('- ' + P[s].n[li()] + ' × ' + qty[s]);
    });

    /* One-tap cross-sell: encourage adding another available drop for zero extra delivery */
    var xs = null;
    var extras = buying ? [] : Object.keys(P).filter(function (s) {
      return !mem[s] && C.products[s] && C.products[s].status !== 'soldout';
    });
    if (extras.length) {
      xs = el('div', 'k-xsell');
      xs.appendChild(el('div', 'k-xsell-t', t('xSellT')));
      var xlist = el('div', 'k-xsell-l');
      extras.forEach(function (s) {
        var c = el('div', 'k-xsell-c');
        var im = el('img'); im.src = P[s].img; im.alt = ''; c.appendChild(im);
        var meta = el('div', 'k-xsell-m');
        meta.appendChild(el('span', 'k-xsell-n', P[s].n[li()]));
        meta.appendChild(el('span', 'k-xsell-p', money(C.products[s].price)));
        c.appendChild(meta);
        c.appendChild(btn('k-xsell-b', t('xAdd'), function () { change(s, 1); pulseIcon(); }));
        xlist.appendChild(c);
      });
      xs.appendChild(xlist);
    }

    /* Delivery selector — 250 DZD is flat per entire order when way === 'home' */
    var f = el('fieldset');
    f.appendChild(el('legend', '', t('dl')));
    ['meet', 'home', 'out'].forEach(function (v) {
      var l = el('label'), r = el('input'), parts = t(v).split(': ');
      r.type = 'radio'; r.name = 'k-way'; r.checked = way === v;
      r.onchange = function () { if (way !== v) fs.addr = ''; way = v; formErr = ''; formErrField = ''; render(); };
      l.appendChild(r);
      l.appendChild(el('span', 'k-name', parts[0]));
      l.appendChild(el('span', 'k-cost', parts[1]));
      f.appendChild(l);
    });
    if (way === 'home' && !buying) {
      f.appendChild(el('div', 'k-tip', t('flatTip')));
    }
    body.appendChild(f);

    var fee = way === 'home' ? FEE : 0;
    var hasFormspree = /^https:\/\/formspree\.io\/f\//.test(C.formEndpoint || '');
    var waLink = null;
    var focusTarget = null;

    if (hasFormspree) {
      var cf = el('div', 'k-form');
      cf.appendChild(el('div', 'k-form-t', t('info')));

      var wilayaSel = null;
      if (way === 'out') {
        wilayaSel = el('select', 'k-inp' + (formErrField === 'wilaya' ? ' k-inp--bad' : ''));
        wilayaSel.name = 'k_wilaya';
        var phOpt = el('option', '', t('wilayaPh'));
        phOpt.value = '';
        wilayaSel.appendChild(phOpt);
        WILAYAS.forEach(function (w) {
          var o = el('option', '', w);
          o.value = w;
          if (fs.wilaya === w) o.selected = true;
          wilayaSel.appendChild(o);
        });
        wilayaSel.onchange = function () {
          fs.wilaya = wilayaSel.value;
          if (formErrField === 'wilaya') { formErr = ''; formErrField = ''; }
          updateWaHref();
        };
        cf.appendChild(wilayaSel);
        if (formErrField === 'wilaya') focusTarget = wilayaSel;
      }

      var nameInp = el('input', 'k-inp' + (formErrField === 'name' ? ' k-inp--bad' : ''));
      nameInp.type = 'text'; nameInp.name = 'k_name'; nameInp.autocomplete = 'name';
      nameInp.placeholder = t('name'); nameInp.value = fs.name;
      nameInp.oninput = function () {
        fs.name = nameInp.value;
        if (formErrField === 'name') { nameInp.classList.remove('k-inp--bad'); formErrField = ''; }
        updateWaHref();
      };
      if (formErrField === 'name') focusTarget = nameInp;

      var phoneInp = el('input', 'k-inp' + (formErrField === 'phone' ? ' k-inp--bad' : ''));
      phoneInp.type = 'tel'; phoneInp.name = 'k_phone'; phoneInp.autocomplete = 'tel'; phoneInp.dir = 'ltr';
      phoneInp.placeholder = t('phone') + ' (' + t('phonePh') + ')'; phoneInp.value = fs.phone;
      phoneInp.oninput = function () {
        fs.phone = phoneInp.value;
        if (formErrField === 'phone') { phoneInp.classList.remove('k-inp--bad'); formErrField = ''; }
        updateWaHref();
      };
      if (formErrField === 'phone') focusTarget = phoneInp;

      var notesInp = el('textarea', 'k-inp k-notes');
      notesInp.rows = 2; notesInp.name = 'k_notes';
      notesInp.placeholder = t('notes'); notesInp.value = fs.notes;
      notesInp.oninput = function () { fs.notes = notesInp.value; updateWaHref(); };

      var gotcha = el('input');
      gotcha.type = 'text'; gotcha.name = '_gotcha'; gotcha.tabIndex = -1; gotcha.autocomplete = 'off';
      gotcha.style.display = 'none'; gotcha.value = fs.gotcha;
      gotcha.oninput = function () { fs.gotcha = gotcha.value; };

      var addrInp = null;
      if (way !== 'meet') {
        addrInp = el('input', 'k-inp' + (formErrField === 'addr' ? ' k-inp--bad' : ''));
        addrInp.autocomplete = 'street-address'; addrInp.placeholder = t(way === 'home' ? 'addrIn' : 'addr'); addrInp.value = fs.addr;
        addrInp.oninput = function () { fs.addr = addrInp.value; updateWaHref(); };
        if (formErrField === 'addr') focusTarget = addrInp;
      }
      cf.appendChild(nameInp);
      cf.appendChild(phoneInp);
      if (addrInp) cf.appendChild(addrInp);
      cf.appendChild(notesInp);
      cf.appendChild(gotcha);

      if (formErr) cf.appendChild(el('p', 'k-err', formErr));
      body.appendChild(cf);
    }
    if (xs) body.appendChild(xs);

    var rows = [
      [t('sub'), money(sum)],
      [t(way === 'meet' ? 'pickL' : 'fee'), way === 'out' ? t('tbc') : fee ? money(fee) : t('free')],
      [t('total'), money(sum + fee) + (way === 'out' ? ' + ' + t('fee') : '')]
    ];
    rows.forEach(function (x, i) {
      var r = el('div', i === 2 ? 'k-total' : 'k-line');
      r.appendChild(el('span', '', x[0]));
      r.appendChild(el('span', '', x[1]));
      foot.appendChild(r);
    });

    function updateWaHref() {
      if (!waLink) return;
      waLink.href = waHref(buildOrderText(items, lines, sum, fee, fs));
    }

    if (hasFormspree) {
      var subBtn = btn('k-send', t('submit'), function () {
        var name = clean(fs.name, 60), phone = clean(fs.phone, 20), notes = clean(fs.notes, 400);
        if (way === 'out' && !fs.wilaya) {
          formErr = t('errWilaya'); formErrField = 'wilaya'; render(); return;
        }
        if (name.length < 2) {
          formErr = t('errName'); formErrField = 'name'; render(); return;
        }
        if (!phoneOk(phone)) {
          formErr = t('errPhone'); formErrField = 'phone'; render(); return;
        }
        if (way !== 'meet' && clean(fs.addr, 120).length < 3) {
          formErr = t(way === 'home' ? 'errAddrIn' : 'errAddr'); formErrField = 'addr'; render(); return;
        }
        formErr = '';
        formErrField = '';
        subBtn.disabled = true;
        subBtn.textContent = t('sending');

        var arItems = items.map(function (s) {
          return '- ' + P[s].n[2] + ' × ' + qty[s] + ' (' + (C.products[s].price * qty[s]).toLocaleString('en-US') + ' دج)';
        }).join('\n');
        var payload = {
          _subject: 'CAB INSIDE — طلب جديد من السلة',
          name: name,
          phone: phone,
          delivery: T[way][2],
          wilaya: way === 'out' ? fs.wilaya : '05 - باتنة / Batna',
          items: arItems,
          subtotal: sum.toLocaleString('en-US') + ' دج',
          delivery_fee: way === 'out' ? T.tbc[2] : (fee ? fee.toLocaleString('en-US') + ' دج (للطلبية كلها)' : T.free[2]),
          total: (sum + fee).toLocaleString('en-US') + ' دج' + (way === 'out' ? ' + التوصيل' : ''),
          address: way === 'meet' ? '—' : clean(fs.addr, 120),
          notes: notes,
          _gotcha: fs.gotcha || ''
        };

        fetch(C.formEndpoint, {
          method: 'POST',
          headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
          .then(function (res) {
            if (!res.ok) throw new Error(res.status);
            lastSuccess = buildOrderText(items, lines, sum, fee, { name: name, phone: phone, wilaya: fs.wilaya, addr: fs.addr, notes: notes });
            if (buying) bn = {}; else mem = {};
            fs = { addr: '', name: '', phone: '', wilaya: '', notes: '', gotcha: '' };
            try { localStorage.setItem('cab-cart', JSON.stringify(mem)); } catch (e) {}
            render();
          })
          .catch(function () {
            formErr = t('fail');
            formErrField = '';
            render();
          });
      });
      foot.appendChild(subBtn);
      foot.appendChild(el('div', 'k-trust', t('trust')));
    }

    if (/^\d{8,15}$/.test(C.whatsapp || '')) {
      waLink = el('a', hasFormspree ? 'k-wa' : 'k-send', t('waOpt'));
      waLink.target = '_blank';
      waLink.rel = 'noopener';
      updateWaHref();
      foot.appendChild(waLink);
    }

    foot.appendChild(btn('k-more', t('more'), function () { dlg.close(); }));
    dlg.appendChild(body);
    dlg.appendChild(foot);

    body.scrollTop = top;

    if (focusTarget) {
      setTimeout(function () {
        try { focusTarget.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
        try { focusTarget.focus({ preventScroll: true }); } catch (e) {}
      }, 20);
    }
  }

  new MutationObserver(render).observe(d.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
  var qb = /[?&]buy=([^&]+)/.exec(location.search);
  if (qb && P[qb[1]] && C.products[qb[1]] && C.products[qb[1]].status !== 'soldout') { mode = 'buy'; bn[qb[1]] = 1; open(); }
})();
