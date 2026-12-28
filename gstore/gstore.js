// gstore demo page: navigation, language switch, cart and order preview. Nothing is sent anywhere.
{
const ar = document.documentElement.lang === 'ar';
const T = ar ? {
  cart: 'السلة', empty: 'السلة فاضية. ضيف جهاز من المنتجات.', price: '[السعر] د.أ',
  wa: 'اطلب عالواتساب', cod: 'اطلب والدفع عند الاستلام', name: 'الاسم', phone: 'رقم الموبايل', city: 'المدينة',
  confirm: 'تأكيد الطلب', close: 'إغلاق', less: 'أقل', more: 'أكثر', added: 'انضاف للسلة.',
  waT: 'بالمتجر الحقيقي، هالزر بيفتح واتساب على رقم المتجر [رقم الواتساب] مع محتوى السلة.',
  codT: 'هاي نسخة عرض، الطلب ما انبعت لحدا.', contactT: 'هاي نسخة عرض، الرسالة ما انبعتت.', other: 'index.html'
} : {
  cart: 'Your cart', empty: 'Your cart is empty. Add a device from the products.', price: '[PRICE] JOD',
  wa: 'Order on WhatsApp', cod: 'Order, pay on delivery', name: 'Name', phone: 'Mobile number', city: 'City',
  confirm: 'Confirm order', close: 'Close', less: 'Less', more: 'More', added: 'Added to your cart.',
  waT: 'In the real store, this button opens WhatsApp to [STORE NUMBER] with your cart filled in.',
  codT: 'This is a demo. No order was sent.', contactT: 'This is a demo. No message was sent.', other: 'ar.html'
};
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const targets = ['gs-top', 'gs-products', 'gs-about', 'gs-contact'];
const navBtns = [...document.querySelectorAll('[data-act="n.go"]')];
const go = (id, i) => {
  const el = document.getElementById(id); if (el) el.scrollIntoView({ block: 'start' });
  navBtns.forEach((b, j) => { b.style.color = j === i ? '#5ec8d8' : '#f2eef5'; });
};
const products = [...document.querySelectorAll('#gs-products article')].map((a) => ({
  name: a.querySelector('h3').textContent + ' ' + a.querySelector('strong').textContent,
  img: a.querySelector('img').getAttribute('src')
}));
const cart = {};
const cartBtn = $('[data-act="openCart"]');
const count = () => Object.values(cart).reduce((n, q) => n + q, 0);

let toastEl;
function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.setAttribute('role', 'status');
    toastEl.style.cssText = 'position:fixed;bottom:16px;left:16px;right:16px;margin:0 auto;max-width:520px;z-index:30;background:#f3f1f4;color:#1a1220;border-radius:16px;padding:12px 16px;font-size:15px;line-height:1.4;box-shadow:0 8px 24px rgba(0,0,0,.45)';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg; toastEl.hidden = false;
  clearTimeout(toastEl.t); toastEl.t = setTimeout(() => { toastEl.hidden = true; }, 3500);
}
function badge() {
  let b = cartBtn.querySelector('.gs-count');
  if (!b) { b = document.createElement('span'); b.className = 'gs-count'; b.style.cssText = 'position:absolute;top:-4px;inset-inline-end:-4px;background:#ff2a2a;color:#fff;border-radius:999px;min-width:20px;height:20px;font:700 12px/20px sans-serif;text-align:center;padding:0 4px'; cartBtn.appendChild(b); }
  const n = count(); b.textContent = n; b.hidden = n === 0;
  cartBtn.setAttribute('aria-label', T.cart + ' (' + n + ')');
}

let drawer, codOpen = false;
const field = 'min-height:44px;font-size:16px;border:0;border-radius:8px;background:#082a3b;color:#fff;padding:0 12px';
const pill = (bg, fg, border) => `border-radius:999px;min-height:52px;font-size:16px;font-weight:600;font-family:inherit;cursor:pointer;background:${bg};color:${fg};border:${border}`;
function drawCart() {
  const items = Object.keys(cart).map((i) => ({ i, p: products[i], q: cart[i] }));
  drawer.querySelector('.gs-body').innerHTML = (items.length ? items.map(({ i, p, q }) =>
    `<div style="display:flex;align-items:center;gap:12px;background:#002132;border:2px solid #8e5fc0;border-radius:16px;padding:10px">
      <img src="${esc(p.img)}" alt="" style="width:56px;height:56px;object-fit:contain">
      <div style="flex:1;min-width:0"><strong style="display:block">${esc(p.name)}</strong><span style="color:#ff4a4a;font-size:14px">${T.price}</span></div>
      <div style="display:flex;align-items:center;border:1px solid #8e5fc0;border-radius:999px;overflow:hidden">
        <button type="button" data-q="-1" data-i="${i}" aria-label="${T.less}" style="width:36px;height:44px;background:#34495a;color:#fff;border:0;font-size:18px;cursor:pointer">−</button>
        <span style="min-width:28px;text-align:center;font-weight:700">${q}</span>
        <button type="button" data-q="1" data-i="${i}" aria-label="${T.more}" style="width:36px;height:44px;background:#34495a;color:#fff;border:0;font-size:18px;cursor:pointer">+</button>
      </div></div>`).join('') +
    `<button type="button" data-o="wa" style="${pill('#c48ff0', '#1a1220', '0')}">${T.wa}</button>
     <button type="button" data-o="cod" style="${pill('transparent', '#5ec8d8', '1px solid #555')}">${T.cod}</button>` +
    (codOpen ? `<form style="background:#021d2a;border:2px solid #8e5fc0;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:8px">
      <label for="gs-name" style="color:#c48ff0">${T.name}</label><input id="gs-name" style="${field}">
      <label for="gs-phone" style="color:#c48ff0">${T.phone}</label><input id="gs-phone" type="tel" style="${field}">
      <label for="gs-city" style="color:#c48ff0">${T.city}</label><input id="gs-city" style="${field}">
      <button type="submit" style="margin-top:6px;${pill('#5ec8d8', '#0b2430', '0')}">${T.confirm}</button></form>` : '')
    : `<p style="margin:0;color:#c8bfd0">${T.empty}</p>`);
}
function openCart() {
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:20;display:flex;justify-content:flex-end';
    drawer.innerHTML = `<div role="dialog" aria-label="${T.cart}" style="width:min(100%,420px);height:100%;overflow-y:auto;background:#1a1220;border-inline-start:3px solid #8e5fc0;padding:20px;box-sizing:border-box;display:flex;flex-direction:column;gap:14px">
      <div style="display:flex;align-items:center;justify-content:space-between"><h2 style="margin:0;color:#c48ff0;font-size:26px">${T.cart}</h2>
      <button type="button" data-o="close" aria-label="${T.close}" style="background:none;border:0;color:#fff;font-size:26px;width:44px;height:44px;cursor:pointer">×</button></div>
      <div class="gs-body" style="display:flex;flex-direction:column;gap:14px"></div></div>`;
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) return closeCart();
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.q) { const i = b.dataset.i; cart[i] = Math.min((cart[i] || 0) + Number(b.dataset.q), 9); if (cart[i] <= 0) delete cart[i]; badge(); drawCart(); }
      else if (b.dataset.o === 'close') closeCart();
      else if (b.dataset.o === 'wa') toast(T.waT);
      else if (b.dataset.o === 'cod') { codOpen = !codOpen; drawCart(); }
    });
    drawer.addEventListener('submit', (e) => { e.preventDefault(); codOpen = false; drawCart(); toast(T.codT); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.style.display !== 'none') closeCart(); });
    document.body.appendChild(drawer);
  }
  drawer.style.display = 'flex'; drawCart();
  const c = drawer.querySelector('[data-o="close"]'); if (c) c.focus();
}
function closeCart() { drawer.style.display = 'none'; codOpen = false; cartBtn.focus(); }

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el || el.tagName === 'FORM') return;
  const a = el.dataset.act, i = Number(el.dataset.ix);
  if (a === 'goTop') go('gs-top', 0);
  else if (a === 'n.go') go(targets[i], i);
  else if (a === 'goProducts') go('gs-products', 1);
  else if (a === 'toggleLang') location.href = T.other;
  else if (a === 'openCart') openCart();
  else if (a === 'p.add') { cart[i] = Math.min((cart[i] || 0) + 1, 9); badge(); toast(T.added); }
});
const contact = $('form[data-act="sendContact"]');
if (contact) contact.addEventListener('submit', (e) => { e.preventDefault(); contact.reset(); toast(T.contactT); });
badge();
}
