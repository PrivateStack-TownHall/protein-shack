document.addEventListener('DOMContentLoaded', () => {
  const CART_KEY = 'ps_prototype_cart';
  const PROMO_KEY = 'ps_prototype_promo';

  const DEFAULT_CART = [
    {
      id: 'triple-choco-single',
      name: 'Triple Chocolate Chunk Protein Cookie',
      subtitle: '30g Protein • Dark, milk, and white chocolate chunks in high-protein whey cocoa dough.',
      pack: 'Single (90g)',
      price: 45000,
      qty: 2,
      image:
        './assets/images/img-08.png',
    },
    {
      id: 'peanut-butter-single',
      name: 'Peanut Butter Cream Protein Cookie',
      subtitle: '32g Protein • Roasted peanut butter core with toasted almond crumble.',
      pack: 'Single (95g)',
      price: 48000,
      qty: 1,
      image:
        './assets/images/img-09.png',
    },
  ];

  function formatRp(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // --- Toast ---
  let toastEl = document.getElementById('ps-toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'ps-toast';
    toastEl.className = 'ps-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }
  let toastTimer = null;

  function showToast(message) {
    toastEl.innerHTML = `<span class="material-symbols-outlined text-base text-[#f4bb92]">check_circle</span><span>${escapeHtml(message)}</span>`;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  // --- Active Nav Highlight ---
  const rawName = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const activeNavMap = {
    '': 'index.html',
    'product.html': 'cookies.html',
    'blog-detail.html': 'blog.html',
  };
  const currentNav = activeNavMap[rawName] || rawName;

  document.querySelectorAll('a[data-nav]').forEach((link) => {
    const target = (link.getAttribute('data-nav') || '').toLowerCase();
    if (target === currentNav) {
      link.classList.add('ps-nav-active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // --- Mobile Drawer ---
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!isHidden));
    });
  }

  // --- Cart Storage ---
  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw === null) {
        localStorage.setItem(CART_KEY, JSON.stringify(DEFAULT_CART));
        return DEFAULT_CART.map((item) => ({ ...item }));
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return DEFAULT_CART.map((item) => ({ ...item }));
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors in static preview
    }
  }

  function loadPromo() {
    try {
      return localStorage.getItem(PROMO_KEY) || '';
    } catch {
      return '';
    }
  }

  function savePromo(code) {
    try {
      if (code) {
        localStorage.setItem(PROMO_KEY, code);
      } else {
        localStorage.removeItem(PROMO_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  function updateCartBadges(cart) {
    const totalCount = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
    document.querySelectorAll('[data-cart-badge]').forEach((badge) => {
      badge.textContent = String(totalCount);
      badge.classList.toggle('hidden', totalCount === 0);
    });
  }

  function addToCart(item) {
    const cart = loadCart();
    const existing = cart.find((c) => c.id === item.id && c.pack === item.pack);
    if (existing) {
      existing.qty += item.qty;
    } else {
      cart.push(item);
    }
    saveCart(cart);
    updateCartBadges(cart);
    renderCartPage();
    showToast(`Added ${item.qty}x ${item.name} to box`);
  }

  // Wire global add-to-cart buttons
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-add-to-cart]');
    if (!btn) return;
    event.preventDefault();

    const id = btn.getAttribute('data-id') || 'protein-cookie';
    const name = btn.getAttribute('data-name') || 'Protein Cookie';
    const price = Number(btn.getAttribute('data-price') || 45000);
    const image = btn.getAttribute('data-image') || './assets/logo.png';
    const pack = btn.getAttribute('data-pack') || 'Single (90g)';
    const subtitle = btn.getAttribute('data-subtitle') || 'High-protein artisanal cookie baked fresh daily.';
    let qty = Number(btn.getAttribute('data-qty') || 1);

    if (btn.hasAttribute('data-use-page-qty')) {
      const pageQtyEl = document.getElementById('product-qty');
      if (pageQtyEl) {
        qty = Math.max(1, Number(pageQtyEl.textContent || 1));
      }
    }

    addToCart({ id, name, subtitle, pack, price, qty, image });
  });

  // --- Cart Page Rendering ---
  function renderCartPage() {
    const container = document.getElementById('cart-items-container');
    if (!container) return;

    const cart = loadCart();
    const promo = loadPromo().toUpperCase();
    const subtotalEl = document.getElementById('cart-subtotal');
    const shippingEl = document.getElementById('cart-shipping');
    const discountRow = document.getElementById('cart-discount-row');
    const discountEl = document.getElementById('cart-discount');
    const totalEl = document.getElementById('cart-total');
    const bannerEl = document.getElementById('cart-shipping-banner');
    const promoInput = document.getElementById('promo-input');

    if (promoInput && promo && !promoInput.value) {
      promoInput.value = promo;
    }

    if (cart.length === 0) {
      container.innerHTML = `
        <div class="p-10 bg-surface-container-low rounded-xl text-center space-y-4">
          <span class="material-symbols-outlined text-5xl text-primary">shopping_bag</span>
          <h3 class="text-2xl font-bold text-primary">Your Protein Box is Empty</h3>
          <p class="text-sm text-on-surface-variant max-w-md mx-auto">Add freshly baked high-protein cookies to fuel your recovery and hit your daily macro goals.</p>
          <a href="./cookies.html" class="inline-flex items-center gap-2 bg-signature-gradient text-on-primary px-7 py-3.5 rounded-full font-bold text-sm shadow-md hover:scale-105 transition-transform">
            Browse Protein Cookies
            <span class="material-symbols-outlined text-base">arrow_forward</span>
          </a>
        </div>
      `;
    } else {
      container.innerHTML = cart
        .map(
          (item, index) => `
          <div class="flex flex-col sm:flex-row items-center gap-6 p-6 bg-surface-container-low rounded-xl group transition-all duration-300 hover:bg-surface-container">
            <div class="w-32 h-32 flex-shrink-0 rounded-xl overflow-hidden bg-surface-container-highest">
              <img alt="${escapeHtml(item.name)}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${escapeHtml(item.image)}" />
            </div>
            <div class="flex-grow text-center sm:text-left">
              <div class="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold uppercase tracking-wider mb-2">${escapeHtml(item.pack || 'Single (90g)')}</div>
              <h3 class="text-xl font-bold text-primary mb-1"><a href="./product.html" class="hover:underline">${escapeHtml(item.name)}</a></h3>
              <p class="text-sm text-on-surface-variant mb-4">${escapeHtml(item.subtitle || 'High-protein artisanal cookie baked fresh.')}</p>
              <div class="flex items-center justify-center sm:justify-start gap-4">
                <button type="button" data-cart-remove="${index}" class="text-error flex items-center gap-1 text-xs font-semibold hover:opacity-70 transition-opacity">
                  <span class="material-symbols-outlined text-sm">delete</span>
                  Remove
                </button>
              </div>
            </div>
            <div class="flex flex-col items-center sm:items-end gap-4 min-w-[140px]">
              <span class="text-lg font-bold text-primary">${formatRp(item.price * item.qty)}</span>
              <div class="flex items-center bg-surface-container-highest rounded-full px-2 py-1">
                <button type="button" data-cart-dec="${index}" aria-label="Decrease quantity" class="p-1 hover:text-primary transition-colors">
                  <span class="material-symbols-outlined text-lg">remove</span>
                </button>
                <span class="px-4 font-bold text-sm">${item.qty}</span>
                <button type="button" data-cart-inc="${index}" aria-label="Increase quantity" class="p-1 hover:text-primary transition-colors">
                  <span class="material-symbols-outlined text-lg">add</span>
                </button>
              </div>
            </div>
          </div>
        `
        )
        .join('');
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const freeThreshold = 200000;
    const shipping = subtotal === 0 ? 0 : subtotal >= freeThreshold ? 0 : 15000;
    const discount = promo === 'PROSHA15' ? Math.round(subtotal * 0.15) : 0;
    const total = Math.max(0, subtotal - discount + shipping);

    if (subtotalEl) subtotalEl.textContent = formatRp(subtotal);
    if (shippingEl) {
      shippingEl.textContent = subtotal === 0 ? formatRp(0) : shipping === 0 ? 'FREE' : formatRp(shipping);
    }
    if (discountRow && discountEl) {
      discountRow.classList.toggle('hidden', discount === 0);
      discountEl.textContent = `-${formatRp(discount)}`;
    }
    if (totalEl) totalEl.textContent = formatRp(total);

    if (bannerEl) {
      if (subtotal === 0) {
        bannerEl.textContent = 'Orders over Rp 200.000 automatically unlock FREE flat-rate shipping.';
      } else if (subtotal >= freeThreshold) {
        bannerEl.textContent = 'Unlocked! Your order qualifies for FREE shipping (Rp 200.000+ threshold reached).';
      } else {
        bannerEl.textContent = `Add ${formatRp(freeThreshold - subtotal)} more to unlock FREE shipping (Rp 15.000 flat saved).`;
      }
    }
  }

  const cartContainer = document.getElementById('cart-items-container');
  if (cartContainer) {
    cartContainer.addEventListener('click', (event) => {
      const decBtn = event.target.closest('[data-cart-dec]');
      const incBtn = event.target.closest('[data-cart-inc]');
      const remBtn = event.target.closest('[data-cart-remove]');
      if (!decBtn && !incBtn && !remBtn) return;

      const cart = loadCart();
      if (decBtn) {
        const idx = Number(decBtn.getAttribute('data-cart-dec'));
        if (cart[idx]) {
          cart[idx].qty -= 1;
          if (cart[idx].qty <= 0) cart.splice(idx, 1);
        }
      } else if (incBtn) {
        const idx = Number(incBtn.getAttribute('data-cart-inc'));
        if (cart[idx]) {
          cart[idx].qty += 1;
        }
      } else if (remBtn) {
        const idx = Number(remBtn.getAttribute('data-cart-remove'));
        cart.splice(idx, 1);
        showToast('Item removed from your box');
      }

      saveCart(cart);
      updateCartBadges(cart);
      renderCartPage();
    });
  }

  const applyPromoBtn = document.getElementById('apply-promo-btn');
  const promoInput = document.getElementById('promo-input');
  if (applyPromoBtn && promoInput) {
    applyPromoBtn.addEventListener('click', () => {
      const code = promoInput.value.trim().toUpperCase();
      if (!code) {
        savePromo('');
        renderCartPage();
        showToast('Promo code cleared');
        return;
      }
      if (code === 'PROSHA15') {
        savePromo('PROSHA15');
        renderCartPage();
        showToast('Promo PROSHA15 applied (15% off)');
      } else {
        showToast('Invalid promo code. Try PROSHA15');
      }
    });
  }

  const checkoutBtn = document.getElementById('checkout-btn');
  const checkoutModal = document.getElementById('checkout-modal');
  const closeModalBtn = document.getElementById('close-checkout-modal');
  const resetDemoCartBtn = document.getElementById('reset-demo-cart');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const cart = loadCart();
      if (cart.length === 0) {
        showToast('Your box is empty — add cookies first');
        return;
      }
      if (checkoutModal) {
        checkoutModal.classList.remove('hidden');
        checkoutModal.classList.add('flex');
      } else {
        showToast('Demo Order Placed • Tracking: TRK-PS-2026-DEMO');
      }
    });
  }
  if (closeModalBtn && checkoutModal) {
    closeModalBtn.addEventListener('click', () => {
      checkoutModal.classList.add('hidden');
      checkoutModal.classList.remove('flex');
    });
  }
  if (resetDemoCartBtn) {
    resetDemoCartBtn.addEventListener('click', () => {
      saveCart(DEFAULT_CART.map((item) => ({ ...item })));
      savePromo('');
      if (promoInput) promoInput.value = '';
      updateCartBadges(loadCart());
      renderCartPage();
      if (checkoutModal) {
        checkoutModal.classList.add('hidden');
        checkoutModal.classList.remove('flex');
      }
      showToast('Demo box reset to default items');
    });
  }

  // --- Product Detail Interactions ---
  const mainProductImg = document.getElementById('main-product-image');
  const thumbBtns = document.querySelectorAll('[data-thumb]');
  if (mainProductImg && thumbBtns.length > 0) {
    thumbBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-thumb');
        if (src) mainProductImg.src = src;
        thumbBtns.forEach((b) => {
          b.classList.remove('border-2', 'border-primary', 'opacity-100');
          b.classList.add('opacity-60');
        });
        btn.classList.add('border-2', 'border-primary', 'opacity-100');
        btn.classList.remove('opacity-60');
      });
    });
  }

  const packButtons = document.querySelectorAll('[data-pack-option]');
  const productPriceEl = document.getElementById('product-price');
  const addToCartMainBtn = document.getElementById('add-to-cart-main');
  if (packButtons.length > 0) {
    packButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const price = Number(btn.getAttribute('data-price') || 45000);
        const packLabel = btn.getAttribute('data-pack-label') || 'Single (90g)';
        const idSuffix = btn.getAttribute('data-pack-id') || 'single';

        packButtons.forEach((b) => {
          b.classList.remove('bg-primary', 'text-on-primary');
          b.classList.add('bg-surface-container-highest', 'text-on-surface');
        });
        btn.classList.add('bg-primary', 'text-on-primary');
        btn.classList.remove('bg-surface-container-highest', 'text-on-surface');

        if (productPriceEl) productPriceEl.textContent = formatRp(price);
        if (addToCartMainBtn) {
          addToCartMainBtn.setAttribute('data-price', String(price));
          addToCartMainBtn.setAttribute('data-pack', packLabel);
          addToCartMainBtn.setAttribute('data-id', `triple-choco-${idSuffix}`);
        }
      });
    });
  }

  const qtyMinus = document.getElementById('qty-minus');
  const qtyPlus = document.getElementById('qty-plus');
  const productQty = document.getElementById('product-qty');
  if (qtyMinus && qtyPlus && productQty) {
    qtyMinus.addEventListener('click', () => {
      const current = Math.max(1, Number(productQty.textContent || 1) - 1);
      productQty.textContent = String(current);
    });
    qtyPlus.addEventListener('click', () => {
      const current = Math.min(20, Number(productQty.textContent || 1) + 1);
      productQty.textContent = String(current);
    });
  }

  // --- Category Filters (Cookies & Blog) ---
  const filterBtns = document.querySelectorAll('[data-filter]');
  const filterItems = document.querySelectorAll('[data-category]');
  if (filterBtns.length > 0 && filterItems.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = (btn.getAttribute('data-filter') || 'all').toLowerCase();

        filterBtns.forEach((b) => {
          b.classList.remove('bg-primary', 'text-on-primary', 'shadow-sm');
          b.classList.add('bg-surface-container-low', 'text-on-surface-variant');
        });
        btn.classList.add('bg-primary', 'text-on-primary', 'shadow-sm');
        btn.classList.remove('bg-surface-container-low', 'text-on-surface-variant');

        filterItems.forEach((item) => {
          const cats = (item.getAttribute('data-category') || '').toLowerCase().split(/\s+/);
          const match = selected === 'all' || cats.includes(selected);
          item.classList.toggle('hidden', !match);
        });
      });
    });
  }

  // --- Forms ---
  document.querySelectorAll('form[data-prototype-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const msg = form.getAttribute('data-success-msg') || 'Submitted! (Prototype Demo)';
      showToast(msg);
      form.reset();
    });
  });

  // Initialize badges & cart page on load
  const initialCart = loadCart();
  updateCartBadges(initialCart);
  renderCartPage();
});
