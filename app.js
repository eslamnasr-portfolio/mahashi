/* ============================================================
   محاشي — متجر محاشي بيتي (نسخة تجريبية)
   Vanilla JS · hash router · cart in localStorage · AR / EN
   ============================================================ */
'use strict';

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const LS_CART = 'sofra_cart_v1';
const LS_THEME = 'sofra_theme_v1';
const LS_LANG = 'sofra_lang_v1';
const LS_ORDERS = 'sofra_orders_v1';

let LANG = 'ar';
const isEn = () => LANG === 'en';
const tx = (ar, en) => (isEn() ? en : ar);

/* static chrome strings (keys are used in index.html) */
const T = {
  ar: {
    'demo1': 'نسخة تجريبية للعرض',
    'demo2': 'مفيش بيع ولا دفع فعلي',
    'demo3': 'الطلب بيتبعت على واتساب للتجربة بس',
    'brand': 'خليها محاشي',
    'tagline': 'محاشي بيتي على أصوله',
    'nav.home': 'الرئيسية',
    'nav.menu': 'المنيو',
    'nav.offers': 'العروض',
    'nav.about': 'حكايتنا',
    'nav.contact': 'تواصل معانا',
    'cart': 'السلة',
    'menu.sections': 'الأقسام',
    'menu.store': 'المتجر',
    'menu.foot': 'توصيل داخل الزقازيق · الدفع كاش عند الاستلام',
    'shop.all': 'كل المنتجات',
    'cat.mahshi': 'محاشي',
    'cat.sweets': 'حلويات',
    'cat.drinks': 'مشروبات',
    'cat.offers': 'عروض',
    'foot.tag': 'طبيخ بيتي بيتعمل كل يوم في مطبخ بيت، بمكونات طازة ومن غير مواد حافظة. بنوصل لحد باب البيت في الزقازيق والمناطق المجاورة.',
    'foot.demo': '⚠️ الموقع ده نسخة تجريبية للعرض — مفيش بيع ولا دفع فعلي، والطلبات بتوصل على واتساب للتجربة فقط.',
    'foot.demoShort': 'نسخة تجريبية',
    'foot.menu': 'المنيو',
    'foot.store': 'المتجر',
    'foot.contact': 'تواصل',
    'foot.wa': 'واتساب',
    'foot.mail': 'إيميل',
    'foot.bottom2': 'الأسعار بالجنيه المصري · الدفع كاش عند الاستلام',
    'pay.title': 'طرق الدفع'
  },
  en: {
    'demo1': 'Demo preview',
    'demo2': 'no real selling or payment',
    'demo3': 'orders are sent to WhatsApp for testing only',
    'brand': 'Khaliha Mahashi',
    'tagline': 'Home-style stuffed vegetables',
    'nav.home': 'Home',
    'nav.menu': 'Menu',
    'nav.offers': 'Offers',
    'nav.about': 'Our story',
    'nav.contact': 'Contact',
    'cart': 'Cart',
    'menu.sections': 'Categories',
    'menu.store': 'Store',
    'menu.foot': 'Delivery in Zagazig · cash on delivery',
    'shop.all': 'All products',
    'cat.mahshi': 'Mahshi',
    'cat.sweets': 'Sweets',
    'cat.drinks': 'Drinks',
    'cat.offers': 'Offers',
    'foot.tag': 'Home cooking made fresh every day in a real home kitchen, with fresh ingredients and no preservatives. Delivered to your door in Zagazig and nearby areas.',
    'foot.demo': '⚠️ This site is a demo preview — no real selling or payment. Orders go to WhatsApp for testing only.',
    'foot.demoShort': 'demo preview',
    'foot.menu': 'Menu',
    'foot.store': 'Store',
    'foot.contact': 'Contact',
    'foot.wa': 'WhatsApp',
    'foot.mail': 'Email',
    'foot.bottom2': 'Prices in Egyptian pounds · cash on delivery',
    'pay.title': 'Payment methods'
  }
};
const t = k => (T[LANG] && T[LANG][k]) || T.ar[k] || k;

const state = {
  data: null,
  cart: {},
  route: { name: 'home', params: {}, query: {} },
  lastOrder: null
};

/* ---------------- helpers ---------------- */
const cur = () => (isEn() ? (state.data?.store.currencyEn || 'EGP') : (state.data?.store.currency || 'ج.م'));
const plain = n => `${Math.round(n).toLocaleString('en-US')} ${cur()}`;
const money = n => `${Math.round(n).toLocaleString('en-US')} <small>${cur()}</small>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const product = id => state.data.products.find(p => p.id === id);
const cat = id => state.data.categories.find(c => c.id === id);

/* localized product fields */
const pName    = p => (isEn() && p.nameEn ? p.nameEn : p.name);
const pShort   = p => (isEn() && p.shortEn ? p.shortEn : p.short);
const pDesc    = p => (isEn() && p.descEn ? p.descEn : p.desc);
const pUnit    = p => (isEn() && p.unitEn ? p.unitEn : p.unit);
const pServes  = p => (isEn() && p.servesEn ? p.servesEn : p.serves);
const pPrep    = p => (isEn() && p.prepEn ? p.prepEn : p.prep);
const pBadge   = p => (isEn() && p.badgeEn ? p.badgeEn : p.badge);
const pIng     = p => (isEn() && p.ingredientsEn ? p.ingredientsEn : p.ingredients) || [];
const cName    = c => (c ? (isEn() && c.nameEn ? c.nameEn : c.name) : '');
const catName  = id => cName(cat(id));
const catDesc  = id => { const c = cat(id); return c ? (isEn() && c.descEn ? c.descEn : c.desc) : ''; };
const sName    = () => (isEn() ? state.data.store.nameEn : state.data.store.name);
const sField   = (k, kEn) => (isEn() ? (state.data.store[kEn] || state.data.store[k]) : state.data.store[k]);
const payName  = p => (isEn() && p.nameEn ? p.nameEn : p.name);
const payDesc  = p => (isEn() && p.descEn ? p.descEn : p.desc);
const payTag   = p => (isEn() && p.tagEn ? p.tagEn : p.tag);

function discountPct(p) {
  if (!p.oldPrice || p.oldPrice <= p.price) return 0;
  return Math.round((1 - p.price / p.oldPrice) * 100);
}

function cartLines() {
  return Object.entries(state.cart)
    .map(([id, qty]) => ({ p: product(id), qty }))
    .filter(l => l.p && l.qty > 0);
}
const cartCount = () => cartLines().reduce((n, l) => n + l.qty, 0);
const subtotal = () => cartLines().reduce((n, l) => n + l.p.price * l.qty, 0);
function deliveryFee() {
  const s = state.data.store;
  if (!s.deliveryFee) return 0;
  return subtotal() >= (s.freeDeliveryOver || Infinity) ? 0 : s.deliveryFee;
}
const total = () => subtotal() + deliveryFee();

function saveCart() {
  try { localStorage.setItem(LS_CART, JSON.stringify(state.cart)); } catch (e) {}
  paintCartBadges();
}
function loadCart() {
  try { state.cart = JSON.parse(localStorage.getItem(LS_CART) || '{}') || {}; } catch (e) { state.cart = {}; }
  Object.keys(state.cart).forEach(id => { if (!product(id)) delete state.cart[id]; });
}
function paintCartBadges() {
  if (!state.data) return;
  const n = cartCount();
  const top = $('#cartBadgeTop'), fab = $('#cartBadge'), menu = $('#menuCartCount');
  if (top) { top.textContent = n; top.style.display = n ? '' : 'none'; }
  if (fab) { fab.textContent = n; fab.classList.toggle('zero', n === 0); }
  if (menu) menu.textContent = n;
}

let toastTimer;
function toast(html, ms = 2800) {
  const el = $('#toast');
  if (!el) return;
  el.innerHTML = html;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), ms);
}
function addToCart(id, qty = 1, opts = {}) {
  const p = product(id);
  if (!p) return;
  state.cart[id] = (state.cart[id] || 0) + qty;
  saveCart();
  if (opts.silent) return;
  toast(`${esc(pName(p))} ${tx('اتضاف للسلة', 'added to cart')} · <a href="#/cart">${tx('شوف السلة', 'view cart')}</a>`);
}
function setQty(id, qty) {
  if (qty <= 0) delete state.cart[id];
  else state.cart[id] = Math.min(qty, 99);
  saveCart();
}

/* ---------------- theme & language ---------------- */
const SUN  = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8z"/></svg>';

function applyTheme(mode) {
  document.documentElement.setAttribute('data-theme', mode);
  const ic = $('#themeIc'), btn = $('#themeBtn');
  if (ic) ic.innerHTML = mode === 'dark' ? SUN : MOON;
  if (btn) {
    btn.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
    btn.setAttribute('aria-label', mode === 'dark' ? tx('تبديل الوضع النهاري', 'Switch to light mode') : tx('تبديل الوضع الليلي', 'Switch to dark mode'));
    btn.setAttribute('title', mode === 'dark' ? tx('الوضع النهاري', 'Light mode') : tx('الوضع الليلي', 'Dark mode'));
  }
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', mode === 'dark' ? '#151210' : '#fbf7f0');
  try { localStorage.setItem(LS_THEME, mode); } catch (e) {}
}
function initTheme() {
  let m = null;
  try { m = localStorage.getItem(LS_THEME); } catch (e) {}
  if (!m) m = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(m);
}

function applyLang(lang) {
  LANG = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = isEn() ? 'Khaliha Mahashi | Home-style stuffed vegetables (demo)' : 'خليها محاشي | محاشي بيتي على أصوله';
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('#langSwitch button').forEach(b => {
    const on = b.dataset.lang === lang;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  try { localStorage.setItem(LS_LANG, lang); } catch (e) {}
  if (state.data) {
    applyTheme(document.documentElement.getAttribute('data-theme'));  // refresh theme button labels
    paintFooter();
    render();
  }
}
function initLang() {
  let l = 'ar';
  try { l = localStorage.getItem(LS_LANG) || 'ar'; } catch (e) {}
  LANG = l === 'en' ? 'en' : 'ar';
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
}

/* ---------------- router ---------------- */
function parseHash() {
  const raw = (location.hash || '#/').replace(/^#/, '');
  const [pathPart, queryPart] = raw.split('?');
  const segs = pathPart.split('/').filter(Boolean);
  const query = {};
  new URLSearchParams(queryPart || '').forEach((v, k) => { query[k] = v; });
  if (!segs.length) return { name: 'home', params: {}, query };
  if (segs[0] === 'shop') return { name: 'shop', params: {}, query };
  if (segs[0] === 'p' && segs[1]) return { name: 'product', params: { id: decodeURIComponent(segs[1]) }, query };
  if (segs[0] === 'cart') return { name: 'cart', params: {}, query };
  if (segs[0] === 'checkout') return { name: 'checkout', params: {}, query };
  if (segs[0] === 'done' && segs[1]) return { name: 'done', params: { id: segs[1] }, query };
  if (segs[0] === 'about' || segs[0] === 'contact') return { name: segs[0], params: {}, query };
  return { name: 'notfound', params: {}, query };
}

function render() {
  state.route = parseHash();
  const app = $('#app');
  if (!state.data) { app.innerHTML = '<div class="loading"><span class="spinner"></span></div>'; return; }
  const r = state.route;
  const views = {
    home: viewHome, shop: viewShop, product: viewProduct, cart: viewCart,
    checkout: viewCheckout, done: viewDone, about: viewAbout, contact: viewContact
  };
  app.innerHTML = (views[r.name] || viewNotFound)();
  paintNav();
  paintCartBadges();
  bindView();
  window.scrollTo(0, 0);
}

function paintNav() {
  const r = state.route;
  $$('.hnav a').forEach(a => {
    const h = a.getAttribute('href');
    let on = false;
    if (h === '#/') on = r.name === 'home';
    else if (h === '#/shop') on = r.name === 'shop' && r.query.cat !== 'offers';
    else if (h.includes('cat=offers')) on = r.name === 'shop' && r.query.cat === 'offers';
    else if (h === '#/about') on = r.name === 'about';
    else if (h === '#/contact') on = r.name === 'contact';
    a.classList.toggle('on', on);
  });
}

function paintFooter() {
  const s = state.data.store;
  const hours = $('#footHours'); if (hours) hours.textContent = sField('hours', 'hoursEn');
  const wa = $('#footWa'); if (wa) wa.href = `https://wa.me/${s.whatsapp}`;
  const ml = $('#footMail'); if (ml) ml.href = `mailto:${s.email}`;
  const row = $('#payRow');
  if (row) row.innerHTML = (state.data.payments || []).map(p => `
    <span class="payitem"><span class="paydot" style="background:${p.color}"></span><span class="payword">${esc(payName(p))}</span></span>`).join('');
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
}

/* ---------------- components ---------------- */
function stars(rating) {
  const full = Math.round(rating);
  return `<span class="stars" aria-label="${rating}/5">${'★'.repeat(full)}${'☆'.repeat(5 - full)}</span>`;
}

function cardHTML(p) {
  const d = discountPct(p);
  const tag = d
    ? `<span class="tag disc">${tx('خصم', 'Save')} ${d}%</span>`
    : (pBadge(p) ? `<span class="tag">${esc(pBadge(p))}</span>` : '');
  return `
  <article class="card">
    <a class="thumb" href="#/p/${p.id}" aria-label="${esc(pName(p))}">
      <img src="${p.image}" alt="${esc(pName(p))}" loading="lazy" width="600" height="600">
      ${tag}
    </a>
    <div class="cbody">
      <div class="cmeta">${esc(catName(p.cat))}</div>
      <h3 class="cname"><a href="#/p/${p.id}">${esc(pName(p))}</a></h3>
      <div class="cserves">${esc(pUnit(p))}</div>
      <div class="cfoot">
        <div class="priceline">
          <span class="price">${money(p.price)}</span>
          ${p.oldPrice ? `<span class="oldprice">${plain(p.oldPrice)}</span>` : ''}
        </div>
        <button class="addbtn" data-add="${p.id}" aria-label="${tx('أضف للسلة', 'Add to cart')}: ${esc(pName(p))}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          ${tx('أضف', 'Add')}
        </button>
      </div>
    </div>
  </article>`;
}
const gridHTML = list => `<div class="grid">${list.map(cardHTML).join('')}</div>`;

/* ---------------- home ---------------- */
function viewHome() {
  const { categories, products, testimonials, payments } = state.data;
  const s = state.data.store;
  const deals = products.filter(p => discountPct(p) > 0).slice(0, 4);
  const featured = products.filter(p => p.featured).slice(0, 8);

  const catTiles = categories.map(c => {
    const first = products.find(p => p.cat === c.id);
    const count = products.filter(p => p.cat === c.id).length;
    return `<a class="cattile" href="#/shop?cat=${c.id}">
      ${first ? `<img src="${first.image}" alt="" loading="lazy">` : ''}
      <span class="ct"><b>${esc(cName(c))}</b><span>${count} ${tx('منتج', 'items')}</span></span>
    </a>`;
  }).join('');

  const payCards = (payments || []).map(p => `
    <div class="paycard">
      <div class="pc-top"><span class="paydot big" style="background:${p.color}"></span><b>${esc(payName(p))}</b><span class="pc-tag">${esc(payTag(p))}</span></div>
      <p>${esc(payDesc(p))}</p>
    </div>`).join('');

  return `
  <section class="hero">
    <div class="wrap herogrid">
      <div>
        <span class="eyebrow">🏠 ${tx('مطبخ بيت', 'A home kitchen')} · ${esc(sField('area', 'areaEn'))}</span>
        <h1>${tx('طبيخ بيتي طازة،<br>يوصلك سخن على باب البيت', 'Fresh home cooking,<br>delivered hot to your door')}</h1>
        <p class="lead">${tx('ورق عنب وكرنب وباذنجان وفلفل وكوسة، ملفوفين بإيد ومستويين في صلصة الطماطم، مع حلويات بالسمن البلدي ومشروبات طبيعية. بنلف كل يوم بكميات محدودة، والطلب بيوصلك في نفس اليوم.',
          'Vine leaves, cabbage, aubergine, peppers and courgette, hand-rolled and simmered in tomato sauce, with desserts made with ghee and natural drinks. We roll in limited batches every day, and your order arrives the same day.')}</p>
        <div class="herobtns">
          <a class="btn" href="#/shop">${tx('اطلب من المنيو', 'Order from the menu')}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>
          </a>
          <a class="linkbtn" href="#/shop?cat=offers">${tx('شوف العروض', 'See the offers')}</a>
        </div>
        <div class="herochips">
          <span class="chip">🚚 <b>${plain(s.deliveryFee)}</b> ${tx('توصيل', 'delivery')} · ${tx('مجاني فوق', 'free over')} ${plain(s.freeDeliveryOver)}</span>
          <span class="chip">🕒 ${esc(sField('deliveryTime', 'deliveryTimeEn'))}</span>
          <span class="chip">💵 ${tx('الدفع كاش عند الاستلام', 'Cash on delivery')}</span>
        </div>
      </div>
      <figure class="herofig">
        <img src="images/hero.jpg" alt="${tx('سفرة أكل بيتي مصري', 'Egyptian home food spread')}" width="1400" height="960">
      </figure>
    </div>
  </section>

  <section class="sec">
    <div class="wrap">
      <div class="sechead">
        <div>
          <div class="sec-eyebrow">${tx('أقسام المتجر', 'Shop by category')}</div>
          <h2>${tx('نبدأ بإيه النهارده؟', 'What are we having today?')}</h2>
        </div>
        <a class="linkbtn" href="#/shop">${tx('كل المنتجات', 'All products')}</a>
      </div>
      <div class="catgrid">${catTiles}</div>
    </div>
  </section>

  ${deals.length ? `
  <section class="sec">
    <div class="wrap">
      <div class="sechead">
        <div>
          <div class="sec-eyebrow">${tx('خصومات الأسبوع', 'This week’s discounts')}</div>
          <h2>${tx('عروض على الأسعار', 'Price offers')}</h2>
          <p class="sub">${tx('أسعار مخفضة على اختيارات من المنيو، والسعر القديم مشطوب جنب الجديد.', 'Discounted picks from the menu — the old price is struck through next to the new one.')}</p>
        </div>
        <a class="linkbtn" href="#/shop?cat=offers">${tx('كل العروض', 'All offers')}</a>
      </div>
      ${gridHTML(deals)}
    </div>
  </section>` : ''}

  <section class="sec">
    <div class="wrap">
      <div class="sechead">
        <div>
          <div class="sec-eyebrow">${tx('الأكثر طلبًا', 'Most ordered')}</div>
          <h2>${tx('اللي بيطلبه الناس كل يوم', 'What people order every day')}</h2>
        </div>
        <a class="linkbtn" href="#/shop">${tx('المنيو كامل', 'Full menu')}</a>
      </div>
      ${gridHTML(featured)}
    </div>
  </section>

  <section class="sec">
    <div class="wrap">
      <div class="promo">
        <img src="images/box-mahshi.jpg" alt="">
        <div class="promoin">
          <div class="eb">${tx('بوكس المحاشي', 'Mahshi box')}</div>
          <h3>${tx('عزومة 6 أفراد جاهزة على السفرة', 'A six-person spread, ready to serve')}</h3>
          <p>${tx('ورق عنب + كرنب + باذنجان + فلفل + كوسة في بوكس واحد، بسعر أقل 100 جنيه من لو طلبتهم لوحدهم.', 'Vine leaves, cabbage, aubergine, peppers and courgette in one box, 100 EGP less than ordering them separately.')}</p>
          <a class="btn" href="#/p/box-mahshi">${tx('اطلب البوكس', 'Order the box')}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="sec">
    <div class="wrap">
      <div class="sechead"><div><div class="sec-eyebrow">${tx('بيشتغل إزاي', 'How it works')}</div><h2>${tx('تلات خطوات وطلبك عندك', 'Three steps to your order')}</h2></div></div>
      <div class="steps">
        <div class="step"><span class="n">1</span><div><b>${tx('اختار من المنيو', 'Pick from the menu')}</b><span>${tx('حط اللي يعجبك في السلة، والأسعار واضحة مع الخصومات.', 'Add what you like to the cart — prices and discounts are shown clearly.')}</span></div></div>
        <div class="step"><span class="n">2</span><div><b>${tx('ابعت الطلب واتساب', 'Send the order on WhatsApp')}</b><span>${tx('اكتب اسمك وموبايلك وعنوانك، والطلب بيتبعت جاهز على واتساب.', 'Add your name, phone and address — the order is sent to WhatsApp ready to go.')}</span></div></div>
        <div class="step"><span class="n">3</span><div><b>${tx('يوصلك سخن', 'Arrives hot')}</b><span>${esc(sField('deliveryTime', 'deliveryTimeEn'))} ${tx('داخل', 'in')} ${esc(sField('area', 'areaEn'))}.</span></div></div>
      </div>
    </div>
  </section>

  <section class="sec">
    <div class="wrap">
      <div class="sechead">
        <div>
          <div class="sec-eyebrow">${tx('الدفع', 'Payment')}</div>
          <h2>${tx('طرق الدفع', 'Payment methods')}</h2>
          <p class="sub">${tx('كل الطرق معروضة للعرض بس — مفيش بوابة دفع حقيقية في النسخة التجريبية.', 'All methods are shown for display only — there is no real payment gateway in this demo.')}</p>
        </div>
      </div>
      <div class="paygrid">${payCards}</div>
      <div class="notice">${tx('⚠️ في النسخة التجريبية مفيش أي تحويل فلوس فعلي. لو حبيت تشتري، اختار طريقة الدفع في صفحة إتمام الطلب وهتظهر في رسالة الواتساب بس.', '⚠️ No money moves in this demo. If you check out, your chosen method is only written into the WhatsApp message.')}</div>
    </div>
  </section>

  <section class="sec">
    <div class="wrap">
      <div class="sechead"><div><div class="sec-eyebrow">${tx('كلام العملاء', 'Customer words')}</div><h2>${tx('رأي اللي جربوا', 'What customers say')}</h2></div></div>
      <div class="testigrid">
        ${testimonials.map(x => `<div class="testi">${stars(x.stars)}<p>${esc(isEn() && x.textEn ? x.textEn : x.text)}</p><div class="who">— ${esc(isEn() && x.nameEn ? x.nameEn : x.name)}</div></div>`).join('')}
      </div>
      <div class="notice">⚠️ ${esc(sField('demoNote', 'demoNoteEn'))}</div>
    </div>
  </section>`;
}

/* ---------------- shop ---------------- */
function viewShop() {
  const q = state.route.query;
  const activeCat = (q.cat && cat(q.cat)) ? q.cat : 'all';
  const c = cat(activeCat);
  const title = c ? cName(c) : tx('المنيو كامل', 'Full menu');
  const sub = c ? catDesc(activeCat) : tx('كل الأكلات والحلويات والمشروبات اللي بنعملها في المطبخ.', 'Every dish, dessert and drink we make in the kitchen.');

  return `
  <section class="cartpage">
    <div class="wrap">
      <div class="pagehead">
        <div class="crumbs"><a href="#/">${tx('الرئيسية', 'Home')}</a> <span>/</span> <span>${esc(title)}</span></div>
        <h1>${esc(title)}</h1>
        <p>${esc(sub)}</p>
      </div>

      <div class="shopbar">
        <div class="searchbox">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>
          <input type="search" id="q" placeholder="${tx('دوّر على طبق… كفتة، كنافة، ليمون', 'Search a dish… kofta, kunafa, lemon')}" aria-label="${tx('بحث في المنتجات', 'Search products')}" value="${esc(q.q || '')}">
        </div>
        <div class="filters" role="group" aria-label="${tx('فلترة بالأقسام', 'Filter by category')}">
          <a class="fbtn ${activeCat === 'all' ? 'on' : ''}" href="#/shop">${tx('الكل', 'All')}</a>
          ${state.data.categories.map(x => `<a class="fbtn ${activeCat === x.id ? 'on' : ''}" href="#/shop?cat=${x.id}">${esc(cName(x))}</a>`).join('')}
        </div>
      </div>

      <div class="sortrow">
        <span id="countLbl"></span>
        <label style="display:flex;align-items:center;gap:8px">${tx('ترتيب', 'Sort')}
          <select id="sort" aria-label="${tx('ترتيب المنتجات', 'Sort products')}">
            <option value="feat">${tx('الأنسب', 'Recommended')}</option>
            <option value="low">${tx('السعر: من الأقل', 'Price: low to high')}</option>
            <option value="high">${tx('السعر: من الأعلى', 'Price: high to low')}</option>
            <option value="disc">${tx('أعلى خصم', 'Biggest discount')}</option>
            <option value="rate">${tx('الأعلى تقييمًا', 'Top rated')}</option>
          </select>
        </label>
      </div>

      <div id="shopResults"></div>
    </div>
  </section>`;
}

function shopList() {
  const q = state.route.query;
  const activeCat = (q.cat && cat(q.cat)) ? q.cat : 'all';
  const term = ($('#q')?.value || '').trim().toLowerCase();
  const sort = $('#sort')?.value || 'feat';

  let list = state.data.products.filter(p => activeCat === 'all' || p.cat === activeCat);
  if (term) {
    list = list.filter(p => [p.name, p.nameEn || '', p.short, p.shortEn || '', pDesc(p), pIng(p).join(' ')]
      .join(' ').toLowerCase().includes(term));
  }
  const by = {
    feat: (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.reviews || 0) - (a.reviews || 0),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    disc: (a, b) => discountPct(b) - discountPct(a),
    rate: (a, b) => (b.rating || 0) - (a.rating || 0)
  };
  list = list.slice().sort(by[sort] || by.feat);

  const lbl = $('#countLbl');
  if (lbl) lbl.textContent = `${list.length} ${tx('منتج', 'items')}${term ? ` ${tx('لـ', 'for')} «${term}»` : ''}`;

  const box = $('#shopResults');
  if (!box) return;
  box.innerHTML = list.length
    ? gridHTML(list)
    : `<div class="empty"><b>${tx('مفيش نتايج', 'No results')}</b>${tx('جرّب كلمة تانية أو شوف قسم مختلف.', 'Try another word or a different category.')}
       <div style="margin-top:18px"><a class="btn ghost" href="#/shop">${tx('كل المنتجات', 'All products')}</a></div></div>`;
}

/* ---------------- product ---------------- */
function viewProduct() {
  const p = product(state.route.params.id);
  if (!p) return viewNotFound();
  const s = state.data.store;
  const d = discountPct(p);
  const related = state.data.products.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  const saved = p.oldPrice ? p.oldPrice - p.price : 0;

  return `
  <section class="pdp">
    <div class="wrap">
      <div class="crumbs">
        <a href="#/">${tx('الرئيسية', 'Home')}</a> <span>/</span>
        <a href="#/shop?cat=${p.cat}">${esc(catName(p.cat))}</a> <span>/</span>
        <span>${esc(pName(p))}</span>
      </div>

      <div class="pdpgrid">
        <figure class="pdpfig">
          <img src="${p.image}" alt="${esc(pName(p))}" width="900" height="900">
        </figure>

        <div>
          <div class="pdpbadges">
            ${d ? `<span class="badge disc">${tx('خصم', 'Save')} ${d}%</span>` : ''}
            ${pBadge(p) ? `<span class="badge">${esc(pBadge(p))}</span>` : ''}
            <span class="badge green">${tx('طازة كل يوم', 'Fresh daily')}</span>
          </div>
          <h1>${esc(pName(p))}</h1>
          <div class="ratingrow">${stars(p.rating)} <span>${p.rating} · ${p.reviews} ${tx('تقييم', 'reviews')}</span></div>
          <p class="short">${esc(pShort(p))}</p>

          <div class="priceblock">
            <span class="big">${money(p.price)}</span>
            ${p.oldPrice ? `<span class="old">${plain(p.oldPrice)}</span>` : ''}
            ${d ? `<span class="save">${tx('توفير', 'Save')} ${plain(saved)}</span>` : ''}
            <span class="unit">${esc(pUnit(p))}</span>
          </div>

          <div class="buyrow">
            <div class="qty">
              <button type="button" data-step="-1" aria-label="${tx('أقل', 'Less')}">−</button>
              <input type="number" id="qtyInput" value="1" min="1" max="99" inputmode="numeric" aria-label="${tx('الكمية', 'Quantity')}">
              <button type="button" data-step="1" aria-label="${tx('أكتر', 'More')}">+</button>
            </div>
            <button class="btn" id="addPdp" data-id="${p.id}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.2l2.6 11.4h10.1l2.1-8.2H6.2"/><circle cx="9.5" cy="19.3" r="1.5"/><circle cx="17.6" cy="19.3" r="1.5"/></svg>
              ${tx('ضيف للسلة', 'Add to cart')}
            </button>
          </div>

          <dl class="detailgrid">
            <div class="drow"><dt>${tx('يكفي', 'Serves')}</dt><dd>${esc(pServes(p) || '—')}</dd></div>
            <div class="drow"><dt>${tx('التحضير', 'Reheat')}</dt><dd>${esc(pPrep(p) || '—')}</dd></div>
            <div class="drow"><dt>${tx('التوصيل', 'Delivery')}</dt><dd>${esc(sField('deliveryTime', 'deliveryTimeEn'))} · ${esc(sField('area', 'areaEn'))}</dd></div>
            <div class="drow"><dt>${tx('الدفع', 'Payment')}</dt><dd>${tx('كاش عند الاستلام', 'Cash on delivery')}</dd></div>
          </dl>

          <div class="descblock">
            <h3>${tx('عن الطبق', 'About the dish')}</h3>
            <p>${esc(pDesc(p))}</p>
            ${pIng(p).length ? `<ul class="inglist">${pIng(p).map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
          </div>
        </div>
      </div>

      ${related.length ? `
      <section class="sec">
        <div class="sechead"><div><div class="sec-eyebrow">${tx('من نفس القسم', 'From the same category')}</div><h2>${tx('جرّب كمان', 'Try these too')}</h2></div>
          <a class="linkbtn" href="#/shop?cat=${p.cat}">${tx('كل', 'All')} ${esc(catName(p.cat))}</a></div>
        ${gridHTML(related)}
      </section>` : ''}
    </div>
  </section>`;
}

/* ---------------- cart ---------------- */
function viewCart() {
  const lines = cartLines();
  const s = state.data.store;

  if (!lines.length) {
    return `<section class="cartpage"><div class="wrap">
      <div class="pagehead"><h1>${tx('سلة المشتريات', 'Your cart')}</h1></div>
      <div class="empty"><b>${tx('السلة فاضية', 'Your cart is empty')}</b>
        ${tx('لسه مختارتش حاجة. ابدأ من المنيو وشوف الأكل الجاهز.', 'Nothing here yet. Start from the menu and see what is cooking.')}
        <div style="margin-top:18px"><a class="btn" href="#/shop">${tx('شوف المنيو', 'See the menu')}</a></div>
      </div></div></section>`;
  }

  const sub = subtotal(), fee = deliveryFee(), tot = total();
  const toFree = s.freeDeliveryOver - sub;

  return `
  <section class="cartpage">
    <div class="wrap">
      <div class="pagehead">
        <div class="crumbs"><a href="#/">${tx('الرئيسية', 'Home')}</a> <span>/</span> <span>${tx('السلة', 'Cart')}</span></div>
        <h1>${tx('سلة المشتريات', 'Your cart')}</h1>
        <p>${cartCount()} ${tx('قطعة في السلة', 'items in the cart')}</p>
      </div>

      <div class="cartlayout">
        <div class="cartlist">
          ${lines.map(({ p, qty }) => `
          <div class="crow">
            <a href="#/p/${p.id}"><img src="${p.image}" alt="${esc(pName(p))}" loading="lazy"></a>
            <div class="info">
              <div class="nm"><a href="#/p/${p.id}">${esc(pName(p))}</a></div>
              <div class="un">${esc(pUnit(p))}</div>
              <div class="rowbottom">
                <div class="qty">
                  <button type="button" data-cq="${p.id}" data-dir="-1" aria-label="${tx('أقل', 'Less')}">−</button>
                  <input type="number" value="${qty}" min="1" max="99" data-cqin="${p.id}" aria-label="${esc(pName(p))}">
                  <button type="button" data-cq="${p.id}" data-dir="1" aria-label="${tx('أكتر', 'More')}">+</button>
                </div>
                <div style="display:flex;align-items:center;gap:12px">
                  <span class="lprice">${money(p.price * qty)}</span>
                  <button class="rm" data-rm="${p.id}">${tx('إزالة', 'Remove')}</button>
                </div>
              </div>
            </div>
          </div>`).join('')}
        </div>

        <aside class="cartsum">
          <h3>${tx('ملخص الطلب', 'Order summary')}</h3>
          <div class="srow"><span>${tx('المجموع الفرعي', 'Subtotal')}</span><span>${plain(sub)}</span></div>
          <div class="srow"><span>${tx('التوصيل', 'Delivery')}</span><span class="${fee === 0 ? 'free' : ''}">${fee === 0 ? tx('مجاني', 'Free') : plain(fee)}</span></div>
          <div class="srow total"><span>${tx('الإجمالي', 'Total')}</span><span>${plain(tot)}</span></div>
          ${toFree > 0
            ? `<div class="freebar">${tx('ضيف', 'Add')} <b>${plain(toFree)}</b> ${tx('كمان وتوصيلك يبقى مجاني.', 'more and delivery is free.')}</div>`
            : `<div class="freebar">🎉 ${tx('توصيلك مجاني.', 'Your delivery is free.')}</div>`}
          <a class="btn block" href="#/checkout">${tx('إتمام الطلب', 'Checkout')}</a>
          <a class="btn ghost block" href="#/shop" style="margin-top:8px">${tx('كمّل تسوق', 'Continue shopping')}</a>
          <div class="safenote">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="m9 12 2 2 4-4"/></svg>
            ${tx('مفيش دفع أونلاين في النسخة التجريبية — الطلب بيتبعت على واتساب والدفع كاش عند الاستلام.', 'No online payment in this demo — the order goes to WhatsApp and you pay cash on delivery.')}
          </div>
        </aside>
      </div>
    </div>
  </section>`;
}

/* ---------------- checkout ---------------- */
function viewCheckout() {
  const lines = cartLines();
  const s = state.data.store;
  if (!lines.length) {
    return `<section class="cartpage"><div class="wrap"><div class="pagehead"><h1>${tx('إتمام الطلب', 'Checkout')}</h1></div>
      <div class="empty"><b>${tx('السلة فاضية', 'Your cart is empty')}</b>${tx('ضيف حاجة للسلة الأول وبعدين كمّل الطلب.', 'Add something to the cart first.')}
      <div style="margin-top:18px"><a class="btn" href="#/shop">${tx('شوف المنيو', 'See the menu')}</a></div></div></div></section>`;
  }
  const sub = subtotal(), fee = deliveryFee(), tot = total();
  const belowMin = sub < (s.minOrder || 0);

  return `
  <section class="cartpage">
    <div class="wrap">
      <div class="pagehead">
        <div class="crumbs"><a href="#/">${tx('الرئيسية', 'Home')}</a> <span>/</span> <a href="#/cart">${tx('السلة', 'Cart')}</a> <span>/</span> <span>${tx('إتمام الطلب', 'Checkout')}</span></div>
        <h1>${tx('إتمام الطلب', 'Checkout')}</h1>
        <p>${tx('املأ البيانات والطلب هيتبعت على واتساب جاهز — من غير أي دفع أونلاين.', 'Fill in your details and the order is sent to WhatsApp ready to go — no online payment.')}</p>
      </div>

      ${belowMin ? `<div class="notice" style="border-color:var(--accent);color:var(--accent)">${tx('أقل قيمة للطلب', 'Minimum order is')} ${plain(s.minOrder)} — ${tx('ضيف', 'add')} ${plain(s.minOrder - sub)} ${tx('كمان عشان تكمل.', 'more to continue.')}</div>` : ''}

      <div class="checkoutgrid">
        <form class="formcard" id="orderForm" novalidate>
          <h3>${tx('بيانات التوصيل', 'Delivery details')}</h3>
          <p class="hint">${tx('كل الحقول المعلّمة بـ * مطلوبة.', 'Fields marked * are required.')}</p>

          <div class="frow two">
            <div class="field" id="f-name">
              <label for="name">${tx('الاسم', 'Name')} <span class="req">*</span></label>
              <input id="name" name="name" type="text" autocomplete="name" placeholder="${tx('مثال: أحمد محمد', 'e.g. Ahmed Mohamed')}">
              <div class="err">${tx('اكتب اسمك (3 حروف على الأقل)', 'Enter your name (at least 3 characters)')}</div>
            </div>
            <div class="field" id="f-phone">
              <label for="phone">${tx('رقم الموبايل', 'Mobile number')} <span class="req">*</span></label>
              <input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr" style="text-align:end">
              <div class="err">${tx('اكتب رقم موبايل مصري صحيح (11 رقم يبدأ بـ 01)', 'Enter a valid Egyptian mobile (11 digits starting 01)')}</div>
            </div>
          </div>

          <div class="frow two">
            <div class="field" id="f-area">
              <label for="area">${tx('المنطقة', 'Area')} <span class="req">*</span></label>
              <select id="area" name="area">
                <option value="">${tx('اختار المنطقة', 'Choose an area')}</option>
                <option>${tx('الزقازيق — وسط البلد', 'Zagazig — downtown')}</option>
                <option>${tx('الزقازيق — القومية', 'Zagazig — El-Qawmeya')}</option>
                <option>${tx('الزقازيق — الجامعة', 'Zagazig — university')}</option>
                <option>${tx('كفر صقر', 'Kafr Saqr')}</option>
                <option>${tx('منطقة تانية (اكتبها في الملاحظات)', 'Other area (write it in the notes)')}</option>
              </select>
              <div class="err">${tx('اختار المنطقة', 'Choose an area')}</div>
            </div>
            <div class="field" id="f-time">
              <label for="time">${tx('وقت التوصيل المفضل', 'Preferred delivery time')}</label>
              <select id="time" name="time">
                <option>${tx('في أقرب وقت', 'As soon as possible')}</option>
                <option>${tx('بعد الظهر (2 – 5 م)', 'Afternoon (2–5 PM)')}</option>
                <option>${tx('بالليل (6 – 10 م)', 'Evening (6–10 PM)')}</option>
              </select>
            </div>
          </div>

          <div class="field" id="f-address">
            <label for="address">${tx('العنوان بالتفصيل', 'Full address')} <span class="req">*</span></label>
            <textarea id="address" name="address" placeholder="${tx('اسم الشارع، رقم العمارة، الدور، علامة مميزة', 'Street, building number, floor, a landmark')}"></textarea>
            <div class="err">${tx('اكتب عنوان واضح (10 حروف على الأقل)', 'Enter a clear address (at least 10 characters)')}</div>
          </div>

          <div class="field" id="f-notes">
            <label for="notes">${tx('ملاحظات على الطلب', 'Order notes')}</label>
            <textarea id="notes" name="notes" placeholder="${tx('مثال: من غير شطة، أو كارت إهداء باسم…', 'e.g. no chilli, or a gift card in the name of…')}"></textarea>
          </div>

          <div class="field">
            <label>${tx('طريقة الدفع', 'Payment method')}</label>
            <div id="payOptions">
              ${(state.data.payments || []).map((p, i) => `
              <label class="payopt ${i === 0 ? 'on' : ''}">
                <input type="radio" name="pay" value="${p.id}" ${i === 0 ? 'checked' : ''}>
                <span><span class="pt">${esc(payName(p))}</span><span class="ps">${esc(payDesc(p))}</span></span>
              </label>`).join('')}
            </div>
            <div class="formnote">${tx('كل الطرق للعرض بس — اختيارك بيتكتب في رسالة الواتساب، ومفيش أي تحويل فلوس فعلي.', 'All methods are display only — your choice is written into the WhatsApp message and no money moves.')}</div>
          </div>

          <div class="sendrow">
            <button type="submit" class="btn wa" ${belowMin ? 'disabled' : ''}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.2 1.2-1.7 1.2-.4 0-1 .1-3.2-.9-2.6-1.2-4.3-4-4.4-4.2-.1-.2-1-1.4-1-2.6s.6-1.8.9-2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.5c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.2.1.4.1.6-.1l.8-1c.2-.2.3-.2.6-.1l1.8.9c.3.1.5.2.5.3.1.2.1.9-.1 1.5Z"/></svg>
              ${tx('ابعت الطلب على واتساب', 'Send the order on WhatsApp')}
            </button>
            <button type="button" class="btn ghost" id="sendMail" ${belowMin ? 'disabled' : ''}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6 8.5-6"/></svg>
              ${tx('ابعت بالإيميل', 'Send by email')}
            </button>
          </div>
          <div class="formnote">⚠️ ${esc(sField('demoNote', 'demoNoteEn'))}</div>
        </form>

        <aside class="cartsum">
          <h3>${tx('طلبك', 'Your order')}</h3>
          ${lines.map(({ p, qty }) => `<div class="miniitem"><img src="${p.image}" alt="" loading="lazy"><span>${esc(pName(p))}</span><span class="q">×${qty}</span></div>`).join('')}
          <div class="srow" style="margin-top:12px"><span>${tx('المجموع الفرعي', 'Subtotal')}</span><span>${plain(sub)}</span></div>
          <div class="srow"><span>${tx('التوصيل', 'Delivery')}</span><span class="${fee === 0 ? 'free' : ''}">${fee === 0 ? tx('مجاني', 'Free') : plain(fee)}</span></div>
          <div class="srow total"><span>${tx('الإجمالي', 'Total')}</span><span>${plain(tot)}</span></div>
          <a class="linkbtn" href="#/cart" style="margin-top:14px">${tx('تعديل السلة', 'Edit cart')}</a>
        </aside>
      </div>
    </div>
  </section>`;
}

/* ---------------- done ---------------- */
function viewDone() {
  const o = state.lastOrder ||
    (JSON.parse(localStorage.getItem(LS_ORDERS) || '[]').find(x => x.id === state.route.params.id));
  if (!o) return viewNotFound();
  return `
  <section class="cartpage">
    <div class="wrap">
      <div class="success">
        <div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12.5 5 5L20 6.5"/></svg></div>
        <h1>${tx('تمام، طلبك جاهز للإرسال', 'Done — your order is ready to send')}</h1>
        <p>${tx('فتحنا لك واتساب برسالة فيها كل تفاصيل الطلب — ابعت الرسالة وهنأكدلك الطلب على طول.',
          'We opened WhatsApp with a message holding every order detail — send it and we will confirm right away.')}</p>
        <div class="ordnum">${tx('رقم الطلب', 'Order no.')}: ${esc(o.id)}</div>
        <p style="font-size:13px">${esc(o.summary)}</p>
        <div>
          <a class="btn wa" href="${o.waLink}" target="_blank" rel="noopener">${tx('افتح واتساب تاني', 'Open WhatsApp again')}</a>
          <a class="btn ghost" href="#/shop">${tx('كمّل تسوق', 'Continue shopping')}</a>
        </div>
        <div class="notice" style="text-align:start;margin-top:26px">⚠️ ${esc(sField('demoNote', 'demoNoteEn'))}<br>
          ${tx('لو الواتساب مش مفتوح عندك، ابعت الطلب على الإيميل:', 'If WhatsApp did not open, email the order to:')} <b dir="ltr">${esc(state.data.store.email)}</b></div>
      </div>
    </div>
  </section>`;
}

/* ---------------- static pages ---------------- */
function viewAbout() {
  const s = state.data.store;
  return `
  <section class="content wrap">
    <div class="crumbs"><a href="#/">${tx('الرئيسية', 'Home')}</a> <span>/</span> <span>${tx('حكايتنا', 'Our story')}</span></div>
    <h1>${tx('مطبخ بيت، مش مطعم', 'A home kitchen, not a restaurant')}</h1>
    <p>${tx(`خليها محاشي بدأت من مطبخ بيت في ${sField('area', 'areaEn')}، بفكرة واحدة: إن الأكل اللي بيوصلك يبقى زي اللي بيتطبخ في بيتك بالظبط — مكونات طازة، بهارات بيتي، ومن غير مواد حافظة أو مكسبات طعم.`,
      `Mahashi started in a home kitchen in ${sField('area', 'areaEn')} with one idea: what reaches your door should taste like it was cooked in your own home — fresh ingredients, our own spice mixes, and no preservatives or flavour enhancers.`)}</p>
    <div class="statrow">
      <div class="stat"><b>+1,200</b><span>${tx('طلب اتوصل', 'orders delivered')}</span></div>
      <div class="stat"><b>4.9</b><span>${tx('تقييم العملاء', 'customer rating')}</span></div>
      <div class="stat"><b>16</b><span>${tx('طبق في المنيو', 'dishes on the menu')}</span></div>
    </div>
    <h2>${tx('بنشتغل إزاي', 'How we work')}</h2>
    <ul>
      <li>${tx('بنشتري الخضار واللحمة كل يوم الصبح من نفس التاجر.', 'We buy vegetables and meat every morning from the same supplier.')}</li>
      <li>${tx('بنطبخ بكميات محدودة، ولو الكمية خلصت بنقولك بصراحة.', 'We cook in limited batches, and if something runs out we say so.')}</li>
      <li>${tx(`بنوصل في نفس اليوم داخل ${sField('area', 'areaEn')}، والتوصيل ${s.deliveryFee} جنيه ومجاني فوق ${s.freeDeliveryOver} جنيه.`,
        `We deliver the same day in ${sField('area', 'areaEn')} — delivery ${s.deliveryFee} EGP, free over ${s.freeDeliveryOver} EGP.`)}</li>
      <li>${tx('الدفع كاش عند الاستلام — مفيش دفع أونلاين.', 'Cash on delivery — no online payment.')}</li>
    </ul>
    <h2>${tx('الأسعار والخصومات', 'Prices and discounts')}</h2>
    <p>${tx('كل الأسعار بالجنيه المصري. الخصومات بتظهر على المنتج نفسه: السعر القديم مشطوب، وجنبه السعر الجديد ونسبة الخصم. البوكسات بتتغير كل أسبوع.',
      'All prices are in Egyptian pounds. Discounts show on the product itself: the old price struck through next to the new price and the discount percentage. Bundles change weekly.')}</p>
    <div class="notice">⚠️ ${esc(sField('demoNote', 'demoNoteEn'))}<br>
      ${tx('الموقع ده نسخة تجريبية للعرض فقط: مفيش بيع فعلي، والصور توضيحية، والطلب بيتبعت على واتساب للتجربة.',
        'This site is a demo preview: no real selling, images are illustrative, and orders go to WhatsApp for testing.')}</div>
    <div style="margin-top:24px"><a class="btn" href="#/shop">${tx('شوف المنيو', 'See the menu')}</a></div>
  </section>`;
}

function viewContact() {
  const s = state.data.store;
  const wa = `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(tx('مرحبًا خليها محاشي، عايز أستفسر عن الطلبات', 'Hi Khaliha Mahashi, I would like to ask about orders'))}`;
  const mail = `mailto:${s.email}?subject=${encodeURIComponent(tx('استفسار من موقع خليها محاشي', 'Question from the Khaliha Mahashi site'))}`;
  return `
  <section class="content wrap">
    <div class="crumbs"><a href="#/">${tx('الرئيسية', 'Home')}</a> <span>/</span> <span>${tx('تواصل معانا', 'Contact')}</span></div>
    <h1>${tx('تواصل معانا', 'Contact us')}</h1>
    <p>${tx('أي سؤال عن طلب، أو لو عايز تعرف إيه اللي مطبوخ النهارده — كلمنا على واتساب أسرع.', 'Any question about an order, or want to know what is cooking today? WhatsApp is fastest.')}</p>
    <div class="contactgrid">
      <a class="ccard" href="${wa}" target="_blank" rel="noopener">
        <span class="ic"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.2 1.2-1.7 1.2-.4 0-1 .1-3.2-.9-2.6-1.2-4.3-4-4.4-4.2-.1-.2-1-1.4-1-2.6s.6-1.8.9-2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.5c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.2.1.4.1.6-.1l.8-1c.2-.2.3-.2.6-.1l1.8.9c.3.1.5.2.5.3.1.2.1.9-.1 1.5Z"/></svg></span>
        <span><b>${tx('واتساب', 'WhatsApp')}</b><span>${esc(s.phoneDisplay)}</span></span>
      </a>
      <a class="ccard" href="${mail}">
        <span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6 8.5-6"/></svg></span>
        <span><b>${tx('إيميل', 'Email')}</b><span>${esc(s.email)}</span></span>
      </a>
      <div class="ccard">
        <span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg></span>
        <span><b>${tx('مواعيد العمل', 'Opening hours')}</b><span class="rtlfix">${esc(sField('hours', 'hoursEn'))}</span></span>
      </div>
      <div class="ccard">
        <span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>
        <span><b>${tx('مكان التوصيل', 'Delivery area')}</b><span class="rtlfix">${esc(sField('address', 'addressEn'))}</span></span>
      </div>
    </div>
    <div class="notice">⚠️ ${esc(sField('demoNote', 'demoNoteEn'))}</div>
  </section>`;
}

function viewNotFound() {
  return `<section class="content wrap" style="text-align:center">
    <h1>${tx('الصفحة مش موجودة', 'Page not found')}</h1>
    <p>${tx('يمكن اللينك قديم أو فيه غلطة. ارجع للرئيسية أو شوف المنيو.', 'The link may be old or mistyped. Go back home or open the menu.')}</p>
    <div style="margin-top:22px"><a class="btn" href="#/">${tx('الرئيسية', 'Home')}</a>
      <a class="btn ghost" href="#/shop">${tx('المنيو', 'Menu')}</a></div>
  </section>`;
}

/* ---------------- order ---------------- */
function orderNumber() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `SF-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.floor(Math.random() * 900) + 100}`;
}

function buildOrder(form) {
  const s = state.data.store;
  const lines = cartLines();
  const id = orderNumber();
  const sub = subtotal(), fee = deliveryFee(), tot = total();
  const pay = (state.data.payments || []).find(p => p.id === form.pay);
  const L = isEn();
  const body = [
    `*${L ? 'New order from' : 'طلب جديد من'} ${sName()}* (${tx('نسخة تجريبية', 'demo')})`,
    `${L ? 'Order no.' : 'رقم الطلب'}: ${id}`,
    '',
    `${L ? 'Name' : 'الاسم'}: ${form.name}`,
    `${L ? 'Mobile' : 'الموبايل'}: ${form.phone}`,
    `${L ? 'Area' : 'المنطقة'}: ${form.area}`,
    `${L ? 'Address' : 'العنوان'}: ${form.address}`,
    `${L ? 'Preferred time' : 'وقت التوصيل'}: ${form.time}`,
    form.notes ? `${L ? 'Notes' : 'ملاحظات'}: ${form.notes}` : null,
    `${L ? 'Payment' : 'طريقة الدفع'}: ${pay ? payName(pay) : form.pay}`,
    '',
    `*${L ? 'Items' : 'الطلبات'}:*`,
    ...lines.map(({ p, qty }) => `• ${pName(p)} × ${qty} = ${p.price * qty} ${cur()}`),
    '',
    `${L ? 'Subtotal' : 'المجموع الفرعي'}: ${sub} ${cur()}`,
    `${L ? 'Delivery' : 'التوصيل'}: ${fee === 0 ? tx('مجاني', 'free') : fee + ' ' + cur()}`,
    `*${L ? 'Total' : 'الإجمالي'}: ${tot} ${cur()}*`,
    '',
    L ? '— sent from the Khaliha Mahashi demo site' : '— رسالة من موقع خليها محاشي (نسخة تجريبية)'
  ].filter(x => x !== null).join('\n');

  return {
    id, body, form,
    summary: `${cartCount()} ${tx('قطعة', 'items')} · ${tx('الإجمالي', 'total')} ${tot} ${cur()}`,
    waLink: `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(body)}`,
    mailLink: `mailto:${s.email}?subject=${encodeURIComponent(`${tx('طلب', 'Order')} ${id} — ${sName()}`)}&body=${encodeURIComponent(body)}`,
    total: tot,
    lines: lines.map(({ p, qty }) => ({ id: p.id, name: pName(p), qty, price: p.price })),
    at: new Date().toISOString()
  };
}

function validateForm(f) {
  const v = {
    name: f.name.value.trim(),
    phone: f.phone.value.replace(/[\s\-()]/g, ''),
    area: f.area.value,
    address: f.address.value.trim(),
    time: f.time.value,
    notes: f.notes.value.trim(),
    pay: (f.querySelector('input[name="pay"]:checked') || {}).value || 'cod'
  };
  const bad = [];
  const mark = (id, ok) => { $('#' + id)?.classList.toggle('bad', !ok); if (!ok) bad.push(id); };
  mark('f-name', v.name.length >= 3);
  mark('f-phone', /^(?:\+?20)?0?1[0125]\d{8}$/.test(v.phone));
  mark('f-area', !!v.area);
  mark('f-address', v.address.length >= 10);
  return { ok: bad.length === 0, values: v, firstBad: bad[0] };
}

/* ---------------- view bindings (fresh nodes only) ---------------- */
function bindView() {
  const r = state.route.name;

  if (r === 'shop') {
    shopList();
    $('#q')?.addEventListener('input', shopList);
    $('#sort')?.addEventListener('change', shopList);
  }

  if (r === 'product') {
    const inp = $('#qtyInput');
    $$('[data-step]').forEach(b => b.addEventListener('click', () => {
      inp.value = Math.min(99, Math.max(1, (+inp.value || 1) + (+b.dataset.step)));
    }));
    $('#addPdp')?.addEventListener('click', () => {
      addToCart($('#addPdp').dataset.id, Math.max(1, +inp.value || 1));
    });
  }

  if (r === 'checkout') {
    const form = $('#orderForm');
    if (!form) return;

    const place = order => {
      state.lastOrder = order;
      try {
        const all = JSON.parse(localStorage.getItem(LS_ORDERS) || '[]');
        all.unshift(order);
        localStorage.setItem(LS_ORDERS, JSON.stringify(all.slice(0, 20)));
      } catch (e) {}
      state.cart = {};
      saveCart();
      location.hash = `#/done/${order.id}`;
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      const { ok, values, firstBad } = validateForm(form);
      if (!ok) {
        $('#' + firstBad)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        $('#' + firstBad)?.querySelector('input,textarea,select')?.focus();
        toast(tx('راجع البيانات الناقصة', 'Check the missing details'));
        return;
      }
      const order = buildOrder(values);
      place(order);
      window.open(order.waLink, '_blank', 'noopener');
    });

    $('#sendMail')?.addEventListener('click', () => {
      const { ok, values, firstBad } = validateForm(form);
      if (!ok) {
        $('#' + firstBad)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        toast(tx('راجع البيانات الناقصة', 'Check the missing details'));
        return;
      }
      const order = buildOrder(values);
      place(order);
      window.location.href = order.mailLink;
    });

    form.addEventListener('input', e => {
      const f = e.target.closest('.field');
      if (f) f.classList.remove('bad');
    });

    $$('.payopt input').forEach(inp => inp.addEventListener('change', () => {
      $$('.payopt').forEach(l => l.classList.remove('on'));
      inp.closest('.payopt').classList.add('on');
    }));
  }
}

/* ---------------- chrome ---------------- */
function initChrome() {
  $('#themeBtn')?.addEventListener('click', () => {
    const curTheme = document.documentElement.getAttribute('data-theme');
    applyTheme(curTheme === 'dark' ? 'light' : 'dark');
  });

  $$('#langSwitch button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lang !== LANG) applyLang(b.dataset.lang);
  }));

  // delegated cart actions (bound once)
  const app = $('#app');
  app.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) { addToCart(add.dataset.add, 1); return; }

    const step = e.target.closest('[data-cq]');
    if (step) {
      const id = step.dataset.cq;
      setQty(id, (state.cart[id] || 0) + (+step.dataset.dir));
      render();
      return;
    }
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      setQty(rm.dataset.rm, 0);
      toast(tx('اتشال من السلة', 'Removed from cart'));
      render();
    }
  });
  app.addEventListener('change', e => {
    const inp = e.target.closest('[data-cqin]');
    if (inp) { setQty(inp.dataset.cqin, Math.max(0, +inp.value || 0)); render(); }
  });

  // side menu
  const menu = $('#sideMenu'), scrim = $('#scrim');
  const openMenu = () => {
    menu.classList.add('on');
    scrim.hidden = false;
    requestAnimationFrame(() => scrim.classList.add('on'));
    menu.setAttribute('aria-hidden', 'false');
    $('#openMenu')?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };
  const closeMenu = () => {
    menu.classList.remove('on');
    scrim.classList.remove('on');
    setTimeout(() => { scrim.hidden = true; }, 260);
    menu.setAttribute('aria-hidden', 'true');
    $('#openMenu')?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };
  $('#openMenu')?.addEventListener('click', openMenu);
  $('#closeMenu')?.addEventListener('click', closeMenu);
  scrim?.addEventListener('click', closeMenu);
  $$('[data-menu-close]').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('hashchange', closeMenu);
}

/* ---------------- boot ---------------- */
async function boot() {
  initLang();
  initTheme();
  initChrome();

  try {
    const res = await fetch('data/products.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    state.data = await res.json();
  } catch (err) {
    $('#app').innerHTML = `<section class="content wrap">
      <h1>${tx('مش قادرين نحمّل المنتجات', 'Could not load the products')}</h1>
      <p>${tx('ملف البيانات data/products.json مش متاح. لو بتفتح الموقع من الملفات مباشرة، شغّله من سيرفر محلي.', 'The data file data/products.json is unavailable. Serve the site over HTTP rather than opening the file directly.')}</p></section>`;
    console.error(err);
    return;
  }

  applyLang(LANG);   // fills static strings, footer, and renders the first view
  window.addEventListener('hashchange', render);
}

document.addEventListener('DOMContentLoaded', boot);
