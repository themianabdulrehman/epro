// ===========================
//   ePro Electronics — script.js
// ===========================

// ---- Product Data ----
const products = [
  { id:1,  name:'iPhone 15 Pro Max',   category:'phones',   price:1199, old:1399, rating:4.9, reviews:1240, icon:'fas fa-mobile-alt',   badge:'New',  desc:'6.7" Super Retina XDR, A17 Pro chip, 48MP camera system' },
  { id:2,  name:'Samsung Galaxy S24',  category:'phones',   price:899,  old:1099, rating:4.8, reviews:872,  icon:'fas fa-mobile-alt',   badge:'Hot',  desc:'Dynamic AMOLED 2X, Snapdragon 8 Gen 3, 200MP camera' },
  { id:3,  name:'MacBook Pro 16"',     category:'laptops',  price:2499, old:2799, rating:4.9, reviews:654,  icon:'fas fa-laptop',       badge:'New',  desc:'M3 Max chip, 36GB RAM, 22hr battery life, Liquid Retina XDR' },
  { id:4,  name:'Dell XPS 15',         category:'laptops',  price:1799, old:1999, rating:4.7, reviews:430,  icon:'fas fa-laptop',       badge:null,   desc:'Intel Core i9, RTX 4070, 32GB DDR5, 4K OLED display' },
  { id:5,  name:'Sony WH-1000XM5',     category:'audio',    price:279,  old:349,  rating:4.9, reviews:3200, icon:'fas fa-headphones',   badge:'Sale', desc:'Industry-leading ANC, 30hr battery, multipoint connect' },
  { id:6,  name:'AirPods Pro 2',       category:'audio',    price:249,  old:299,  rating:4.8, reviews:2800, icon:'fas fa-headphones-alt',badge:'Hot', desc:'Adaptive Transparency, H2 chip, USB-C, personalized ANC' },
  { id:7,  name:'Apple Watch Ultra 2', category:'watches',  price:799,  old:899,  rating:4.8, reviews:560,  icon:'fas fa-clock',        badge:'New',  desc:'49mm titanium case, 60hr battery, dual-frequency GPS' },
  { id:8,  name:'Samsung Galaxy Watch 6',category:'watches',price:329, old:399,  rating:4.7, reviews:340,  icon:'fas fa-clock',        badge:null,   desc:'Advanced health sensors, sapphire crystal, IP68' },
  { id:9,  name:'Sony A7 IV',          category:'cameras',  price:2499, old:2799, rating:4.9, reviews:720,  icon:'fas fa-camera',       badge:null,   desc:'33MP full-frame BSI CMOS, 4K 60fps, 5-axis IBIS' },
  { id:10, name:'DJI Pocket 3',        category:'cameras',  price:519,  old:599,  rating:4.8, reviews:480,  icon:'fas fa-video',        badge:'New',  desc:'1-inch CMOS, 4K 120fps, magnetic modular design' },
  { id:11, name:'PS5 Pro',             category:'gaming',   price:699,  old:799,  rating:4.9, reviews:2100, icon:'fas fa-gamepad',      badge:'Hot',  desc:'8K gaming, 45% faster GPU, PlayStation Spectral SR' },
  { id:12, name:'ROG Ally X',          category:'gaming',   price:899,  old:999,  rating:4.7, reviews:670,  icon:'fas fa-gamepad',      badge:'New',  desc:'AMD Z1 Extreme, 1080p 120Hz IPS, 80Wh battery' },
];

let cart = [];
let activeFilter = 'all';

// ---- Loader ----
window.addEventListener('load', () => {
  const fill = document.getElementById('loaderFill');
  let w = 0;
  const interval = setInterval(() => {
    w += Math.random() * 15 + 5;
    if (w >= 100) { w = 100; clearInterval(interval); }
    fill.style.width = w + '%';
    if (w === 100) {
      setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
        document.body.style.overflow = 'auto';
        initAnimations();
      }, 400);
    }
  }, 80);
});
document.body.style.overflow = 'hidden';

// ---- Custom Cursor ----
const cursor = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursorTrail');
let mx = -100, my = -100, tx = -100, ty = -100;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px'; cursor.style.top = my + 'px';
});
(function animateTrail() {
  tx += (mx - tx) * 0.12; ty += (my - ty) * 0.12;
  cursorTrail.style.left = tx + 'px'; cursorTrail.style.top = ty + 'px';
  requestAnimationFrame(animateTrail);
})();
document.querySelectorAll('a, button, .cat-card, .product-card, .filter-btn, input, textarea').forEach(el => {
  el.addEventListener('mouseenter', () => { cursor.classList.add('hover'); cursorTrail.classList.add('hover'); });
  el.addEventListener('mouseleave', () => { cursor.classList.remove('hover'); cursorTrail.classList.remove('hover'); });
});

// ---- Navbar ----
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  document.getElementById('backToTop').classList.toggle('visible', window.scrollY > 400);
});
hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// ---- Back to Top ----
document.getElementById('backToTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ---- Search ----
const searchBtn = document.getElementById('searchBtn');
const searchClose = document.getElementById('searchClose');
const searchOverlay = document.getElementById('searchOverlay');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

searchBtn.addEventListener('click', () => {
  searchOverlay.classList.add('open');
  setTimeout(() => searchInput.focus(), 200);
});
searchClose.addEventListener('click', () => searchOverlay.classList.remove('open'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { searchOverlay.classList.remove('open'); cartSidebar.classList.remove('open'); cartOverlay.classList.remove('open'); }
});
searchInput.addEventListener('input', () => {
  const q = searchInput.value.toLowerCase().trim();
  searchResults.innerHTML = '';
  if (!q) return;
  const found = products.filter(p => p.name.toLowerCase().includes(q) || p.category.includes(q));
  if (found.length === 0) {
    searchResults.innerHTML = '<p style="color:var(--text3);font-size:0.9rem">No products found.</p>';
    return;
  }
  found.slice(0, 6).forEach(p => {
    const div = document.createElement('div');
    div.className = 'search-result-item';
    div.innerHTML = `<i class="${p.icon}" style="color:var(--accent)"></i><span>${p.name}</span><span style="color:var(--accent);font-weight:700;margin-left:auto">$${p.price}</span>`;
    div.addEventListener('click', () => {
      searchOverlay.classList.remove('open');
      document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
      filterProducts(p.category);
    });
    searchResults.appendChild(div);
  });
});

// ---- Cart ----
const cartBtn = document.getElementById('cartBtn');
const cartClose = document.getElementById('cartClose');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartFooter = document.getElementById('cartFooter');
const cartTotal = document.getElementById('cartTotal');

cartBtn.addEventListener('click', () => { cartSidebar.classList.add('open'); cartOverlay.classList.add('open'); });
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

function closeCart() { cartSidebar.classList.remove('open'); cartOverlay.classList.remove('open'); }

function addToCart(product) {
  const existing = cart.find(i => i.id === product.id);
  if (existing) {
    existing.qty++;
    showToast(`<i class="fas fa-check-circle"></i> Added another ${product.name}`);
  } else {
    cart.push({ ...product, qty: 1 });
    showToast(`<i class="fas fa-check-circle"></i> ${product.name} added to cart`);
  }
  renderCart();
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('open');
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  renderCart();
}

function renderCart() {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);

  cartCount.textContent = count;
  cartCount.classList.toggle('visible', count > 0);
  cartTotal.textContent = '$' + total.toFixed(2);
  cartFooter.style.display = cart.length ? 'block' : 'none';

  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="cart-empty"><i class="fas fa-cart-plus"></i><p>Your cart is empty</p></div>';
    return;
  }
  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item-card">
      <div class="cart-item-icon"><i class="${item.icon}"></i></div>
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>$${item.price} × ${item.qty}</p>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})"><i class="fas fa-times"></i></button>
    </div>
  `).join('');
}

// ---- Products Grid ----
function renderProducts(filter = 'all') {
  const grid = document.getElementById('productsGrid');
  const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);
  grid.innerHTML = filtered.map((p, i) => `
    <div class="product-card" style="animation-delay:${i * 0.05}s" data-category="${p.category}">
      ${p.badge ? `<span class="product-badge${p.badge === 'New' ? ' new' : ''}">${p.badge}</span>` : ''}
      <div class="product-img">
        <i class="${p.icon}"></i>
        <div class="product-img-overlay">
          <button class="product-action-btn" title="Quick View" onclick="quickView(${p.id})"><i class="fas fa-eye"></i></button>
          <button class="product-action-btn" title="Wishlist" onclick="wishlist(${p.id}, this)"><i class="fas fa-heart"></i></button>
        </div>
      </div>
      <div class="product-body">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="product-stars">${'★'.repeat(Math.floor(p.rating))}${p.rating % 1 ? '½' : ''}</span>
          <span class="product-reviews">(${p.reviews.toLocaleString()})</span>
        </div>
        <div class="product-footer">
          <div>
            <span class="product-price">$${p.price}</span>
            ${p.old ? `<span class="product-old-price">$${p.old}</span>` : ''}
          </div>
          <button class="product-cart-btn" onclick="addToCart(products.find(x=>x.id===${p.id}))">
            <i class="fas fa-cart-plus"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function filterProducts(cat) {
  activeFilter = cat;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === cat));
  document.querySelectorAll('.cat-card').forEach(c => c.classList.toggle('active', c.dataset.cat === cat));
  renderProducts(cat);
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => filterProducts(btn.dataset.filter));
});
document.querySelectorAll('.cat-card').forEach(card => {
  card.addEventListener('click', () => {
    filterProducts(card.dataset.cat);
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
  });
});

// ---- Quick View ----
function quickView(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  showToast(`<i class="fas fa-eye"></i> ${p.name} — ${p.desc}`);
}

// ---- Wishlist ----
function wishlist(id, btn) {
  const icon = btn.querySelector('i');
  icon.style.color = icon.style.color === 'var(--accent3)' ? '' : 'var(--accent3)';
  const p = products.find(x => x.id === id);
  showToast(`<i class="fas fa-heart" style="color:var(--accent3)"></i> ${p.name} ${icon.style.color ? 'saved to wishlist' : 'removed from wishlist'}`);
}

// ---- Toast ----
const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(html) {
  clearTimeout(toastTimer);
  toastEl.innerHTML = html;
  toastEl.classList.add('show');
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
}

// ---- Checkout ----
document.querySelector('.btn-checkout').addEventListener('click', () => {
  if (cart.length === 0) return;
  showToast('<i class="fas fa-check-circle"></i> Order placed! Thank you for shopping at ePro 🎉');
  cart = [];
  renderCart();
  closeCart();
});

// ---- Newsletter ----
document.getElementById('newsletterForm').addEventListener('submit', e => {
  e.preventDefault();
  showToast('<i class="fas fa-envelope"></i> Subscribed! Welcome to ePro deals 🎉');
  e.target.reset();
});

// ---- Contact Form ----
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  showToast('<i class="fas fa-paper-plane"></i> Message sent! We\'ll get back to you soon.');
  e.target.reset();
});

// ---- Countdown ----
function updateCountdown() {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const diff = target - now;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  document.getElementById('cdHours').textContent = String(h).padStart(2,'0');
  document.getElementById('cdMins').textContent  = String(m).padStart(2,'0');
  document.getElementById('cdSecs').textContent  = String(s).padStart(2,'0');
}
setInterval(updateCountdown, 1000);
updateCountdown();

// ---- Counter Animations ----
function animateCounters() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = parseFloat(el.dataset.target);
    const isFloat = target % 1 !== 0;
    let start = 0;
    const duration = 1800;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const val = target * ease;
      el.textContent = isFloat ? val.toFixed(1) : Math.floor(val);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// ---- Scroll Reveal ----
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('revealed');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal-section').forEach(s => revealObserver.observe(s));

// ---- Hero Counter Trigger ----
const heroSection = document.getElementById('home');
const heroObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { animateCounters(); heroObserver.unobserve(e.target); }});
}, { threshold: 0.3 });
heroObserver.observe(heroSection);

// ---- Init ----
function initAnimations() {
  renderProducts();
  animateCounters();
}

// ---- Particle Effect on Click ----
document.addEventListener('click', e => {
  for (let i = 0; i < 6; i++) {
    const spark = document.createElement('div');
    spark.style.cssText = `
      position:fixed; left:${e.clientX}px; top:${e.clientY}px;
      width:6px; height:6px; border-radius:50%;
      background:var(--accent); pointer-events:none; z-index:9997;
      transform:translate(-50%,-50%);
    `;
    document.body.appendChild(spark);
    const angle = (i / 6) * Math.PI * 2;
    const dist = 40 + Math.random() * 30;
    spark.animate([
      { transform: `translate(-50%,-50%) translate(0,0)`, opacity: 1 },
      { transform: `translate(-50%,-50%) translate(${Math.cos(angle)*dist}px, ${Math.sin(angle)*dist}px)`, opacity: 0 }
    ], { duration: 500 + Math.random() * 300, easing: 'ease-out' }).onfinish = () => spark.remove();
  }
});
