const state = {
  user: null,
  products: [],
  categories: [],
  promos: [],
  blogPosts: [],
  cart: { items: [], itemCount: 0, subtotal: 0, impact: { co2SavedKg: 0, plasticAvoidedGrams: 0, waterSavedLiters: 0 } },
  appliedPromo: null,
  filters: {
    q: '',
    category: 'All',
    cert: 'All',
    ecoScore: 'All',
    maxPrice: 3000,
    sort: 'featured',
  },
  blogCategory: 'All',
};

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

const CATEGORY_ICONS = {
  'Zero Waste Home': '🌿',
  'Personal Care': '🫧',
  'Sustainable Fashion': '🧵',
  'Kitchen & Dining': '🫙',
  'Solar & Eco Tech': '☀️',
  'Eco Stationery': '🌱',
};

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

function getGuestCart() {
  try {
    return JSON.parse(localStorage.getItem('ecocart_guest_cart') || '[]');
  } catch {
    return [];
  }
}

function saveGuestCart(items) {
  localStorage.setItem('ecocart_guest_cart', JSON.stringify(items));
}

function renderProductArtwork(product) {
  const bg = product.imageTheme?.bg || '#e9f5db';
  const accent = product.imageTheme?.accent || '#2d6a4f';
  const icon = product.imageTheme?.icon || 'leaf';

  const shapes = {
    brush: `<rect x="42" y="24" width="36" height="12" rx="6" fill="${accent}"/><rect x="56" y="34" width="8" height="44" rx="4" fill="${accent}" opacity="0.82"/><path d="M40 78h40l-4 16H44l-4-16z" fill="${accent}" opacity="0.4"/>`,
    wrap: `<rect x="30" y="34" width="60" height="52" rx="10" fill="${accent}" opacity="0.22"/><path d="M32 48c16-14 40-14 56 0v26c-16 12-40 12-56 0V48z" fill="${accent}" opacity="0.78"/><circle cx="60" cy="60" r="10" fill="#fff" opacity="0.7"/>`,
    soap: `<rect x="30" y="42" width="60" height="38" rx="14" fill="${accent}"/><path d="M42 54c8-6 28-6 36 0" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.75"/><circle cx="84" cy="30" r="6" fill="${accent}" opacity="0.4"/><circle cx="96" cy="40" r="4" fill="${accent}" opacity="0.3"/>`,
    spark: `<path d="M46 28c14 0 24 10 24 24v38" stroke="${accent}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M36 90h48" stroke="${accent}" stroke-width="6" stroke-linecap="round"/><circle cx="78" cy="36" r="8" fill="${accent}" opacity="0.35"/>`,
    tote: `<path d="M44 42V34a16 16 0 0 1 32 0v8" stroke="${accent}" stroke-width="5" fill="none"/><rect x="32" y="42" width="56" height="50" rx="8" fill="${accent}" opacity="0.88"/><path d="M48 64c8-6 16-6 24 0" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`,
    shoe: `<path d="M26 74c8-16 16-24 26-26l14 14h24c6 0 10 5 10 12v8H26v-8z" fill="${accent}"/><rect x="26" y="80" width="74" height="8" rx="4" fill="#fff" opacity="0.75"/>`,
    bottle: `<rect x="48" y="20" width="24" height="10" rx="3" fill="${accent}" opacity="0.65"/><rect x="40" y="30" width="40" height="64" rx="14" fill="${accent}"/><path d="M48 56h24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`,
    bowl: `<rect x="30" y="34" width="60" height="10" rx="5" fill="${accent}" opacity="0.65"/><path d="M34 46h52l-6 42H40l-6-42z" fill="${accent}" opacity="0.88"/><rect x="44" y="58" width="32" height="16" rx="4" fill="#fff" opacity="0.35"/>`,
    sun: `<circle cx="60" cy="58" r="18" fill="${accent}"/><path d="M60 24v10M60 82v10M26 58h10M84 58h10M36 34l7 7M77 75l7 7M84 34l-7 7M43 75l-7 7" stroke="${accent}" stroke-width="4.5" stroke-linecap="round"/>`,
    phone: `<rect x="40" y="22" width="40" height="76" rx="10" fill="${accent}"/><rect x="46" y="30" width="28" height="56" rx="5" fill="#fff" opacity="0.32"/><circle cx="60" cy="44" r="6" fill="#fff" opacity="0.8"/>`,
    notebook: `<rect x="34" y="24" width="52" height="70" rx="8" fill="${accent}"/><rect x="42" y="24" width="6" height="70" fill="#fff" opacity="0.3"/><circle cx="64" cy="54" r="11" fill="#fff" opacity="0.78"/>`,
    pen: `<path d="M78 24l14 14-42 42-18 4 4-18 42-42z" fill="${accent}"/><path d="M70 32l14 14" stroke="#fff" stroke-width="3"/>`,
    leaf: `<path d="M84 28C52 28 34 48 34 78c0 4 1 8 2 11 26-2 48-24 48-61z" fill="${accent}"/>`,
  };

  return `
    <div class="product-media" style="background:${bg};">
      <span class="eco-badge ${product.ecoScore === 'A+' ? 'a-plus' : product.ecoScore === 'A' ? 'a' : 'b-plus'}">
        Eco-Score ${escapeHtml(product.ecoScore)}
      </span>
      <svg viewBox="0 0 120 116" width="118" height="114" aria-hidden="true">
        ${shapes[icon] || shapes.leaf}
      </svg>
    </div>
  `;
}

async function loadImpactSummary() {
  try {
    const data = await window.EcoAPI.getImpactSummary();
    const c = data.community;
    document.getElementById('communityCo2').textContent = `${c.co2SavedKg.toLocaleString()}`;
    document.getElementById('communityPlastic').textContent = `${c.plasticAvoidedKg.toLocaleString()}`;
    document.getElementById('communityWater').textContent = `${c.waterSavedLiters.toLocaleString()}`;
    document.getElementById('communityTrees').textContent = `${c.treesPlanted.toLocaleString()}`;
    document.getElementById('communityProducts').textContent = c.verifiedProducts;
    document.getElementById('communityOrders').textContent = c.totalOrders;
  } catch (err) {
    console.error(err);
  }
}

async function loadCategories() {
  try {
    const data = await window.EcoAPI.getCategories();
    state.categories = data.categories;
    renderCategories();
  } catch (err) {
    console.error(err);
  }
}

function renderCategories() {
  const grid = document.getElementById('categoriesGrid');
  const allActive = state.filters.category === 'All';

  const cards = [
    `<button class="category-card ${allActive ? 'active' : ''}" data-cat="All" type="button">
      <span class="category-icon">🌍</span>
      <strong>All Eco Goods</strong>
      <small>Browse full catalog</small>
    </button>`,
    ...state.categories.map(
      (cat) => `
      <button class="category-card ${state.filters.category === cat.name ? 'active' : ''}" data-cat="${escapeHtml(cat.name)}" type="button">
        <span class="category-icon">${CATEGORY_ICONS[cat.name] || '🌿'}</span>
        <strong>${escapeHtml(cat.name)}</strong>
        <small>${cat.count} items • ~${cat.avgCo2SavedKg}kg CO₂ saved</small>
      </button>`
    ),
  ];

  grid.innerHTML = cards.join('');
  grid.querySelectorAll('.category-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filters.category = btn.dataset.cat;
      document.getElementById('categoryFilter').value = btn.dataset.cat;
      renderCategories();
      loadProducts();
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

async function loadProducts() {
  try {
    const data = await window.EcoAPI.getProducts(state.filters);
    state.products = data.products;
    renderProducts();
  } catch (err) {
    document.getElementById('productsGrid').innerHTML = `<p class="muted">${escapeHtml(err.message)}</p>`;
  }
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const countEl = document.getElementById('resultCount');
  countEl.textContent = `${state.products.length} sustainable product${state.products.length === 1 ? '' : 's'} found`;

  if (state.products.length === 0) {
    grid.innerHTML = `
      <div class="promo-card" style="grid-column:1/-1;text-align:center;">
        <h3>No matching eco-products found</h3>
        <p class="muted">Try clearing one of your search or sustainability filters.</p>
      </div>`;
    return;
  }

  const wishlistSet = new Set((state.user?.wishlist || []).map(String));

  grid.innerHTML = state.products
    .map((p) => {
      const saved = wishlistSet.has(String(p._id));
      return `
      <article class="product-card" data-id="${p._id}">
        <div class="product-open" data-id="${p._id}">
          ${renderProductArtwork(p)}
        </div>
        <button class="wishlist-btn ${saved ? 'saved' : ''}" data-wish="${p._id}" type="button" title="Save to wishlist">
          ${saved ? '♥' : '♡'}
        </button>
        <div class="product-body">
          <div class="product-meta-row">
            <span>${escapeHtml(p.category)}</span>
            <span>★ ${p.rating.toFixed(1)} (${p.reviewCount})</span>
          </div>
          <h3 class="product-title product-open" data-id="${p._id}">${escapeHtml(p.name)}</h3>
          <p class="product-desc">${escapeHtml(p.shortDescription)}</p>
          <div class="impact-chips">
            <span class="impact-chip">-${p.impact.co2SavedKg}kg CO₂</span>
            <span class="impact-chip">-${p.impact.plasticAvoidedGrams}g plastic</span>
          </div>
          <div class="product-foot">
            <div class="price-wrap">
              <span class="price">${formatINR(p.price)}</span>
              ${p.originalPrice ? `<span class="price-old">${formatINR(p.originalPrice)}</span>` : ''}
            </div>
            <div class="card-actions">
              <button class="btn btn-outline btn-sm product-open" data-id="${p._id}" type="button">Details</button>
              <button class="btn btn-primary btn-sm add-cart-btn" data-id="${p._id}" type="button">Add</button>
            </div>
          </div>
        </div>
      </article>`;
    })
    .join('');

  grid.querySelectorAll('.product-open').forEach((el) => {
    el.addEventListener('click', () => openProductModal(el.dataset.id));
  });

  grid.querySelectorAll('.add-cart-btn').forEach((btn) => {
    btn.addEventListener('click', () => addProductToCart(btn.dataset.id, 1));
  });

  grid.querySelectorAll('.wishlist-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!state.user) {
        openAccountModal();
        showToast('Sign in to save items to your EcoCart wishlist.');
        return;
      }
      try {
        const res = await window.EcoAPI.toggleWishlist(btn.dataset.wish);
        state.user.wishlist = res.wishlist;
        renderProducts();
      } catch (err) {
        showToast(err.message);
      }
    });
  });
}

async function openProductModal(productId) {
  const backdrop = document.getElementById('productModalBackdrop');
  const container = document.getElementById('productDetailContent');
  backdrop.classList.remove('hidden');
  container.innerHTML = '<p class="muted">Loading product &amp; sustainability specs...</p>';

  try {
    const { product: p, reviews } = await window.EcoAPI.getProductDetail(productId);
    container.innerHTML = `
      <div class="detail-grid">
        <div class="detail-visual" style="background:${p.imageTheme?.bg || '#e9f5db'}">
          ${renderProductArtwork(p)}
        </div>
        <div>
          <span class="eyebrow">${escapeHtml(p.category)}</span>
          <h2 id="detailTitle">${escapeHtml(p.name)}</h2>
          <p class="muted" style="margin:0.45rem 0 0.7rem;">★ ${p.rating.toFixed(1)} (${p.reviewCount} reviews) • ${p.stock} in stock</p>
          <div class="price-wrap" style="margin-bottom:0.8rem;">
            <span class="price" style="font-size:1.4rem;">${formatINR(p.price)}</span>
            ${p.originalPrice ? `<span class="price-old">${formatINR(p.originalPrice)}</span>` : ''}
          </div>
          <p>${escapeHtml(p.description)}</p>
          <div class="cert-tags">
            ${(p.certifications || []).map((c) => `<span class="cert-tag">${escapeHtml(c)}</span>`).join('')}
          </div>
          <div class="spec-list">
            <div><strong>Materials:</strong> ${escapeHtml((p.materials || []).join(', '))}</div>
            <div><strong>Origin:</strong> ${escapeHtml(p.origin)}</div>
            <div><strong>End-of-Life:</strong> ${escapeHtml(p.endOfLife)}</div>
            <div><strong>Verified Impact per Unit:</strong> -${p.impact.co2SavedKg}kg CO₂ • -${p.impact.plasticAvoidedGrams}g plastic • ${p.impact.waterSavedLiters}L water saved</div>
          </div>
          <div style="display:flex;gap:0.7rem;align-items:center;">
            <input type="number" id="detailQtyInput" min="1" max="${p.stock}" value="1" style="width:74px;padding:0.55rem;border:1px solid var(--line);border-radius:10px;" />
            <button class="btn btn-primary btn-lg" id="detailAddBtn" type="button">Add to EcoCart</button>
          </div>
        </div>
      </div>

      <div class="reviews-box">
        <h3>Verified Eco-Buyer Reviews (${reviews.length})</h3>
        <div style="margin:0.8rem 0 1.2rem;">
          ${
            reviews.length
              ? reviews
                  .map(
                    (r) => `
              <div class="review-item">
                <div style="display:flex;justify-content:space-between;margin-bottom:0.25rem;">
                  <strong>${escapeHtml(r.title)}</strong>
                  <span>${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
                </div>
                <p style="margin:0 0 0.35rem;font-size:0.9rem;">${escapeHtml(r.comment)}</p>
                <small class="muted">By ${escapeHtml(r.authorName)} • ${new Date(r.createdAt).toLocaleDateString()}</small>
              </div>`
                  )
                  .join('')
              : '<p class="muted">No reviews yet. Be the first to share your experience!</p>'
          }
        </div>

        <form class="form-stack" id="reviewForm">
          <h4>Leave a Review</h4>
          <div style="display:grid;grid-template-columns:130px 1fr;gap:0.75rem;">
            <label>
              Rating
              <select id="reviewRating" required>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </label>
            <label>
              Headline
              <input type="text" id="reviewTitle" placeholder="e.g. Durable and zero plastic!" required />
            </label>
          </div>
          <label>
            Comment
            <textarea id="reviewComment" rows="2" placeholder="How did this eco-swap perform?" required></textarea>
          </label>
          <button type="submit" class="btn btn-outline" style="align-self:flex-start;">Submit Review</button>
        </form>
      </div>
    `;

    document.getElementById('detailAddBtn').addEventListener('click', () => {
      const qty = Math.max(1, Number(document.getElementById('detailQtyInput').value) || 1);
      addProductToCart(p._id, qty);
      backdrop.classList.add('hidden');
    });

    document.getElementById('reviewForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!state.user) {
        openAccountModal();
        showToast('Please sign in to post a verified review.');
        return;
      }
      try {
        await window.EcoAPI.submitReview(p._id, {
          rating: Number(document.getElementById('reviewRating').value),
          title: document.getElementById('reviewTitle').value,
          comment: document.getElementById('reviewComment').value,
        });
        showToast('Thank you! Your review has been saved to MongoDB.');
        await openProductModal(p._id);
        await loadProducts();
      } catch (err) {
        showToast(err.message);
      }
    });
  } catch (err) {
    container.innerHTML = `<p class="muted">${escapeHtml(err.message)}</p>`;
  }
}

async function refreshCart() {
  if (state.user) {
    try {
      state.cart = await window.EcoAPI.getCart();
    } catch {
      state.cart = { items: [], itemCount: 0, subtotal: 0, impact: { co2SavedKg: 0, plasticAvoidedGrams: 0, waterSavedLiters: 0 } };
    }
  } else {
    const guestItems = getGuestCart();
    const resolved = [];
    let subtotal = 0;
    let itemCount = 0;
    let co2SavedKg = 0;
    let plasticAvoidedGrams = 0;
    let waterSavedLiters = 0;

    for (const g of guestItems) {
      const prod = state.products.find((p) => p._id === g.productId) || g.productSnapshot;
      if (!prod) continue;
      resolved.push({ product: prod, quantity: g.quantity });
      subtotal += prod.price * g.quantity;
      itemCount += g.quantity;
      co2SavedKg += (prod.impact?.co2SavedKg || 0) * g.quantity;
      plasticAvoidedGrams += (prod.impact?.plasticAvoidedGrams || 0) * g.quantity;
      waterSavedLiters += (prod.impact?.waterSavedLiters || 0) * g.quantity;
    }

    state.cart = {
      items: resolved,
      itemCount,
      subtotal: Number(subtotal.toFixed(2)),
      impact: {
        co2SavedKg: Number(co2SavedKg.toFixed(2)),
        plasticAvoidedGrams: Math.round(plasticAvoidedGrams),
        waterSavedLiters: Math.round(waterSavedLiters),
      },
    };
  }
  renderCart();
}

function renderCart() {
  document.getElementById('cartCountBadge').textContent = state.cart.itemCount;
  document.getElementById('cartCo2').textContent = `${state.cart.impact.co2SavedKg} kg`;
  document.getElementById('cartPlastic').textContent = `${state.cart.impact.plasticAvoidedGrams} g`;
  document.getElementById('cartWater').textContent = `${state.cart.impact.waterSavedLiters} L`;

  const container = document.getElementById('cartItemsContainer');
  if (state.cart.items.length === 0) {
    container.innerHTML = '<p class="muted" style="text-align:center;margin-top:2rem;">Your EcoCart is empty. Add sustainable products to track your impact!</p>';
  } else {
    container.innerHTML = state.cart.items
      .map(
        ({ product, quantity }) => `
        <div class="cart-item">
          <div>
            <strong>${escapeHtml(product.name)}</strong>
            <div class="muted" style="font-size:0.8rem;">${formatINR(product.price)} • -${(product.impact.co2SavedKg * quantity).toFixed(1)}kg CO₂</div>
            <div class="qty-controls">
              <button type="button" data-qty-minus="${product._id}">-</button>
              <span>${quantity}</span>
              <button type="button" data-qty-plus="${product._id}">+</button>
              <button type="button" data-remove="${product._id}" style="width:auto;padding:0 8px;margin-left:6px;font-size:0.75rem;">Remove</button>
            </div>
          </div>
          <strong>${formatINR(product.price * quantity)}</strong>
        </div>`
      )
      .join('');

    container.querySelectorAll('[data-qty-minus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.cart.items.find((i) => i.product._id === btn.dataset.qtyMinus);
        if (item) updateCartQuantity(item.product._id, item.quantity - 1);
      });
    });

    container.querySelectorAll('[data-qty-plus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.cart.items.find((i) => i.product._id === btn.dataset.qtyPlus);
        if (item) updateCartQuantity(item.product._id, item.quantity + 1);
      });
    });

    container.querySelectorAll('[data-remove]').forEach((btn) => {
      btn.addEventListener('click', () => updateCartQuantity(btn.dataset.remove, 0));
    });
  }

  const subtotal = state.cart.subtotal;
  let discount = 0;
  if (state.appliedPromo && subtotal >= state.appliedPromo.minOrderAmount) {
    discount = Number(((subtotal * state.appliedPromo.discountPercent) / 100).toFixed(2));
  } else if (state.appliedPromo && subtotal < state.appliedPromo.minOrderAmount) {
    state.appliedPromo = null;
    document.getElementById('cartPromoFeedback').textContent = '';
  }

  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shipping = state.cart.items.length === 0 ? 0 : discountedSubtotal >= 999 ? 0 : 79;
  const total = Number((discountedSubtotal + shipping).toFixed(2));

  document.getElementById('cartSubtotal').textContent = formatINR(subtotal);
  const discountRow = document.getElementById('cartDiscountRow');
  if (discount > 0) {
    discountRow.classList.remove('hidden');
    document.getElementById('cartDiscount').textContent = `-${formatINR(discount)} (${state.appliedPromo.code})`;
  } else {
    discountRow.classList.add('hidden');
  }
  document.getElementById('cartShipping').textContent = shipping === 0 ? 'FREE' : formatINR(shipping);
  document.getElementById('cartTotal').textContent = formatINR(total);

  const hint = document.getElementById('cartShippingHint');
  if (discountedSubtotal >= 999 || state.cart.items.length === 0) {
    hint.textContent = 'Unlocked: Free plastic-free Pan-India shipping!';
  } else {
    hint.textContent = `Add ${formatINR(Math.ceil(999 - discountedSubtotal))} more for free shipping`;
  }
}

async function addProductToCart(productId, quantity = 1) {
  if (state.user) {
    try {
      state.cart = await window.EcoAPI.addToCart(productId, quantity);
      renderCart();
      openCartDrawer();
      showToast('Added to your MongoDB EcoCart!');
    } catch (err) {
      showToast(err.message);
    }
  } else {
    const prod = state.products.find((p) => p._id === productId);
    const guest = getGuestCart();
    const existing = guest.find((item) => item.productId === productId);
    if (existing) existing.quantity += quantity;
    else guest.push({ productId, quantity, productSnapshot: prod });
    saveGuestCart(guest);
    await refreshCart();
    openCartDrawer();
    showToast('Added to cart!');
  }
}

async function updateCartQuantity(productId, nextQty) {
  if (state.user) {
    try {
      if (nextQty <= 0) state.cart = await window.EcoAPI.removeCartItem(productId);
      else state.cart = await window.EcoAPI.updateCartItem(productId, nextQty);
      renderCart();
    } catch (err) {
      showToast(err.message);
    }
  } else {
    let guest = getGuestCart();
    if (nextQty <= 0) guest = guest.filter((i) => i.productId !== productId);
    else {
      const target = guest.find((i) => i.productId === productId);
      if (target) target.quantity = nextQty;
    }
    saveGuestCart(guest);
    await refreshCart();
  }
}

function openCartDrawer() {
  document.getElementById('cartBackdrop').classList.remove('hidden');
  document.getElementById('cartDrawer').classList.add('open');
}

function closeCartDrawer() {
  document.getElementById('cartBackdrop').classList.add('hidden');
  document.getElementById('cartDrawer').classList.remove('open');
}

async function applyPromoCode(code) {
  const feedback = document.getElementById('cartPromoFeedback');
  try {
    const res = await window.EcoAPI.validatePromo(code, state.cart.subtotal);
    const promoFull = state.promos.find((p) => p.code === res.promo.code) || { ...res.promo, minOrderAmount: 0 };
    state.appliedPromo = promoFull;
    document.getElementById('cartPromoInput').value = promoFull.code;
    feedback.style.color = '#1b4332';
    feedback.textContent = `Applied ${promoFull.code}: ${promoFull.discountPercent}% off (-${formatINR(res.discountAmount)})`;
    renderCart();
    showToast(`Promo ${promoFull.code} applied!`);
  } catch (err) {
    state.appliedPromo = null;
    feedback.style.color = '#b42318';
    feedback.textContent = err.message;
    renderCart();
  }
}

async function loadPromos() {
  try {
    const data = await window.EcoAPI.getPromos();
    state.promos = data.promos;
    const grid = document.getElementById('promosGrid');
    grid.innerHTML = state.promos
      .map(
        (promo) => `
      <div class="promo-card">
        <span class="promo-tag">${escapeHtml(promo.badgeText)}</span>
        <h3>${promo.discountPercent}% Off Your Eco Order</h3>
        <p class="muted" style="margin:0;">${escapeHtml(promo.description)}</p>
        <div class="promo-code-row">
          <code>${escapeHtml(promo.code)}</code>
          <button class="btn btn-primary btn-sm" data-use-promo="${escapeHtml(promo.code)}" type="button">Apply Code</button>
        </div>
      </div>`
      )
      .join('');

    grid.querySelectorAll('[data-use-promo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openCartDrawer();
        applyPromoCode(btn.dataset.usePromo);
      });
    });
  } catch (err) {
    console.error(err);
  }
}

async function loadBlogPosts() {
  try {
    const data = await window.EcoAPI.getBlogPosts(state.blogCategory);
    state.blogPosts = data.posts;
    const grid = document.getElementById('blogGrid');
    grid.innerHTML = state.blogPosts
      .map(
        (post) => `
      <article class="blog-card">
        <span class="blog-cat">${escapeHtml(post.category)} • ${escapeHtml(post.readTime)}</span>
        <h3>${escapeHtml(post.title)}</h3>
        <p class="muted" style="margin:0;flex:1;">${escapeHtml(post.excerpt)}</p>
        <div class="blog-tip"><strong>Impact Tip:</strong> ${escapeHtml(post.impactTip)}</div>
        <button class="btn btn-outline btn-sm read-blog-btn" data-slug="${escapeHtml(post.slug)}" type="button" style="align-self:flex-start;">
          Read Article &rarr;
        </button>
      </article>`
      )
      .join('');

    grid.querySelectorAll('.read-blog-btn').forEach((btn) => {
      btn.addEventListener('click', () => openBlogModal(btn.dataset.slug));
    });
  } catch (err) {
    console.error(err);
  }
}

function openBlogModal(slug) {
  const post = state.blogPosts.find((p) => p.slug === slug);
  if (!post) return;
  const backdrop = document.getElementById('blogModalBackdrop');
  const content = document.getElementById('blogModalContent');
  backdrop.classList.remove('hidden');
  content.innerHTML = `
    <span class="eyebrow">${escapeHtml(post.category)} • ${escapeHtml(post.readTime)}</span>
    <h2 style="margin-bottom:0.4rem;">${escapeHtml(post.title)}</h2>
    <p class="muted" style="margin-top:0;">By ${escapeHtml(post.author)}</p>
    <div style="display:grid;gap:0.85rem;margin:1.1rem 0;">
      ${post.content.map((para) => `<p style="margin:0;">${escapeHtml(para)}</p>`).join('')}
    </div>
    <div class="blog-tip"><strong>EcoCart Action Tip:</strong> ${escapeHtml(post.impactTip)}</div>
  `;
}

async function syncAfterAuth(token, user) {
  window.EcoAPI.setAuthToken(token);
  state.user = user;
  const guest = getGuestCart();
  if (guest.length > 0) {
    try {
      await window.EcoAPI.syncCart(guest.map((g) => ({ productId: g.productId, quantity: g.quantity })));
      saveGuestCart([]);
    } catch (err) {
      console.error(err);
    }
  }
  updateAccountButton();
  await refreshCart();
  renderProducts();
}

function updateAccountButton() {
  const label = document.getElementById('accountBtnLabel');
  if (state.user) {
    label.textContent = `${state.user.name.split(' ')[0]} (${state.user.savedImpact?.co2SavedKg || 0}kg CO₂)`;
  } else {
    label.textContent = 'Sign In';
  }
}

async function openAccountModal() {
  const backdrop = document.getElementById('accountModalBackdrop');
  const content = document.getElementById('accountModalContent');
  backdrop.classList.remove('hidden');

  if (!state.user) {
    content.innerHTML = `
      <span class="eyebrow">EcoCart Customer Account</span>
      <h2 style="margin-bottom:0.8rem;">Sign In or Create Account</h2>
      <div class="tabs-row">
        <button class="tab-pill active" id="authTabLogin" type="button">Sign In</button>
        <button class="tab-pill" id="authTabRegister" type="button">Create Account</button>
        <button class="btn btn-outline btn-sm" id="demoLoginBtn" type="button" style="margin-left:auto;">Try Demo Account</button>
      </div>
      <form class="form-stack" id="authForm">
        <label id="authNameWrap" class="hidden">
          Full Name
          <input type="text" id="authName" placeholder="Aanya Sharma" />
        </label>
        <label>
          Email
          <input type="email" id="authEmail" placeholder="you@example.com" required />
        </label>
        <label>
          Password
          <input type="password" id="authPassword" placeholder="Minimum 6 characters" required />
        </label>
        <p class="form-feedback" id="authError" style="color:var(--danger);margin:0;"></p>
        <button type="submit" class="btn btn-primary btn-block" id="authSubmitBtn">Sign In</button>
      </form>
    `;

    let mode = 'login';
    const loginTab = document.getElementById('authTabLogin');
    const regTab = document.getElementById('authTabRegister');
    const nameWrap = document.getElementById('authNameWrap');
    const submitBtn = document.getElementById('authSubmitBtn');

    loginTab.addEventListener('click', () => {
      mode = 'login';
      loginTab.classList.add('active');
      regTab.classList.remove('active');
      nameWrap.classList.add('hidden');
      submitBtn.textContent = 'Sign In';
    });

    regTab.addEventListener('click', () => {
      mode = 'register';
      regTab.classList.add('active');
      loginTab.classList.remove('active');
      nameWrap.classList.remove('hidden');
      submitBtn.textContent = 'Create Account';
    });

    document.getElementById('demoLoginBtn').addEventListener('click', async () => {
      try {
        const res = await window.EcoAPI.login({ email: 'demo@ecocart.eco', password: 'EcoPass123!' });
        await syncAfterAuth(res.token, res.user);
        showToast('Signed in as demo customer Aanya Sharma!');
        openAccountModal();
      } catch (err) {
        document.getElementById('authError').textContent = err.message;
      }
    });

    document.getElementById('authForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('authError');
      errEl.textContent = '';
      try {
        const payload = {
          email: document.getElementById('authEmail').value,
          password: document.getElementById('authPassword').value,
        };
        const res =
          mode === 'register'
            ? await window.EcoAPI.register({ ...payload, name: document.getElementById('authName').value })
            : await window.EcoAPI.login(payload);

        await syncAfterAuth(res.token, res.user);
        showToast(`Welcome, ${res.user.name}!`);
        openAccountModal();
      } catch (err) {
        errEl.textContent = err.message;
      }
    });
    return;
  }

  content.innerHTML = '<p class="muted">Loading your sustainability dashboard &amp; orders...</p>';
  try {
    const [{ user }, { orders }] = await Promise.all([window.EcoAPI.getMe(), window.EcoAPI.getMyOrders()]);
    state.user = user;
    updateAccountButton();

    content.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;margin-bottom:1rem;">
        <div>
          <span class="eyebrow">Verified EcoCart Member</span>
          <h2>${escapeHtml(user.name)}</h2>
          <small class="muted">${escapeHtml(user.email)}</small>
        </div>
        <button class="btn btn-outline btn-sm" id="logoutBtn" type="button">Sign Out</button>
      </div>

      <div class="cart-impact-banner" style="border-radius:12px;border:1px solid var(--line);margin-bottom:1.2rem;grid-template-columns:repeat(4,1fr);">
        <div><strong>${user.savedImpact.co2SavedKg} kg</strong><span>CO₂ Saved</span></div>
        <div><strong>${user.savedImpact.plasticAvoidedGrams} g</strong><span>Plastic Avoided</span></div>
        <div><strong>${user.savedImpact.waterSavedLiters} L</strong><span>Water Saved</span></div>
        <div><strong>${user.savedImpact.treesPlanted}</strong><span>Trees Planted</span></div>
      </div>

      <h3 style="margin-bottom:0.6rem;">Order History (${orders.length})</h3>
      ${
        orders.length
          ? orders
              .map(
                (o) => `
          <div class="order-card">
            <div style="display:flex;justify-content:space-between;margin-bottom:0.25rem;">
              <strong>${escapeHtml(o.orderNumber)}</strong>
              <span class="cert-tag">${escapeHtml(o.status)}</span>
            </div>
            <div class="muted" style="margin-bottom:0.35rem;">
              ${o.items.map((i) => `${i.quantity}x ${escapeHtml(i.name)}`).join(', ')}
            </div>
            <div style="display:flex;justify-content:space-between;">
              <span>Impact: -${o.totalImpact.co2SavedKg}kg CO₂ • ${o.totalImpact.treesPlanted} tree(s)</span>
              <strong>${formatINR(o.total)}</strong>
            </div>
          </div>`
              )
              .join('')
          : '<p class="muted">No orders yet. Checkout your EcoCart to plant your first tree!</p>'
      }
    `;

    document.getElementById('logoutBtn').addEventListener('click', async () => {
      window.EcoAPI.setAuthToken(null);
      state.user = null;
      updateAccountButton();
      await refreshCart();
      renderProducts();
      backdrop.classList.add('hidden');
      showToast('Signed out.');
    });
  } catch (err) {
    content.innerHTML = `<p class="muted">${escapeHtml(err.message)}</p>`;
  }
}

function openCheckoutModal() {
  if (state.cart.items.length === 0) {
    showToast('Add at least one sustainable item to checkout.');
    return;
  }
  if (!state.user) {
    closeCartDrawer();
    openAccountModal();
    showToast('Sign in (or click Try Demo Account) to complete checkout.');
    return;
  }

  closeCartDrawer();
  const backdrop = document.getElementById('checkoutModalBackdrop');
  const content = document.getElementById('checkoutModalContent');
  backdrop.classList.remove('hidden');

  const subtotal = state.cart.subtotal;
  const discount =
    state.appliedPromo && subtotal >= state.appliedPromo.minOrderAmount
      ? Number(((subtotal * state.appliedPromo.discountPercent) / 100).toFixed(2))
      : 0;
  const shipping = subtotal - discount >= 999 ? 0 : 79;
  const total = Number((subtotal - discount + shipping).toFixed(2));

  content.innerHTML = `
    <span class="eyebrow">Plastic-Free Pan-India Checkout</span>
    <h2 style="margin-bottom:0.85rem;">Complete Your Order</h2>
    <div class="blog-tip" style="margin-bottom:1rem;">
      This order saves <strong>${state.cart.impact.co2SavedKg}kg CO₂</strong>, avoids <strong>${state.cart.impact.plasticAvoidedGrams}g plastic</strong>, and plants <strong>${Math.max(1, Math.floor(total / 1000))} tree(s)</strong> in India.
    </div>
    <form class="form-stack" id="checkoutForm">
      <label>Full Name <input type="text" id="shipName" value="${escapeHtml(state.user.name)}" required /></label>
      <label>Street Address <input type="text" id="shipStreet" placeholder="42 Indiranagar 100ft Road" required /></label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
        <label>City <input type="text" id="shipCity" placeholder="Bengaluru" required /></label>
        <label>PIN Code <input type="text" id="shipZip" placeholder="560038" required /></label>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
        <label>Country <input type="text" id="shipCountry" value="India" required /></label>
        <label>
          Payment Method
          <select id="payMethod">
            <option value="Carbon-Neutral UPI">Carbon-Neutral UPI</option>
            <option value="RuPay / EcoPay Card">RuPay / EcoPay Card</option>
            <option value="Green Wallet">Green Wallet</option>
          </select>
        </label>
      </div>
      <div class="cart-totals" style="margin:0.4rem 0;">
        <div><span>Order Total</span><strong>${formatINR(total)}</strong></div>
      </div>
      <p class="form-feedback" id="checkoutError" style="color:var(--danger);margin:0;"></p>
      <button type="submit" class="btn btn-primary btn-block btn-lg">Place Sustainable Order (${formatINR(total)})</button>
    </form>
  `;

  document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await window.EcoAPI.placeOrder({
        shippingAddress: {
          fullName: document.getElementById('shipName').value,
          street: document.getElementById('shipStreet').value,
          city: document.getElementById('shipCity').value,
          postalCode: document.getElementById('shipZip').value,
          country: document.getElementById('shipCountry').value,
        },
        paymentMethod: document.getElementById('payMethod').value,
        promoCode: state.appliedPromo?.code || null,
      });

      state.user.savedImpact = res.savedImpact;
      state.appliedPromo = null;
      document.getElementById('cartPromoInput').value = '';
      document.getElementById('cartPromoFeedback').textContent = '';
      updateAccountButton();
      await Promise.all([refreshCart(), loadProducts(), loadImpactSummary()]);

      content.innerHTML = `
        <div style="text-align:center;padding:1rem 0;">
          <span class="cert-tag">ORDER CONFIRMED</span>
          <h2 style="margin:0.65rem 0;">Thank you for choosing EcoCart!</h2>
          <p class="muted">Order <strong>${escapeHtml(res.order.orderNumber)}</strong> is queued for plastic-free packing.</p>
          <div class="spec-list" style="text-align:left;">
            <div><strong>Total Paid:</strong> ${formatINR(res.order.total)}</div>
            <div><strong>CO₂ Saved:</strong> ${res.order.totalImpact.co2SavedKg} kg</div>
            <div><strong>Plastic Avoided:</strong> ${res.order.totalImpact.plasticAvoidedGrams} g</div>
            <div><strong>Trees Planted:</strong> ${res.order.totalImpact.treesPlanted}</div>
          </div>
          <button class="btn btn-primary" id="doneCheckoutBtn" type="button">Continue Shopping</button>
        </div>
      `;
      document.getElementById('doneCheckoutBtn').addEventListener('click', () => {
        backdrop.classList.add('hidden');
      });
    } catch (err) {
      document.getElementById('checkoutError').textContent = err.message;
    }
  });
}

function wireEvents() {
  document.getElementById('headerSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.filters.q = document.getElementById('searchInput').value.trim();
    loadProducts();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });

  let searchDebounce;
  document.getElementById('searchInput').addEventListener('input', (e) => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      state.filters.q = e.target.value.trim();
      loadProducts();
    }, 250);
  });

  document.getElementById('categoryFilter').addEventListener('change', (e) => {
    state.filters.category = e.target.value;
    renderCategories();
    loadProducts();
  });

  document.getElementById('certFilter').addEventListener('change', (e) => {
    state.filters.cert = e.target.value;
    loadProducts();
  });

  document.getElementById('ecoScoreFilter').addEventListener('change', (e) => {
    state.filters.ecoScore = e.target.value;
    loadProducts();
  });

  document.getElementById('maxPriceFilter').addEventListener('input', (e) => {
    state.filters.maxPrice = Number(e.target.value);
    document.getElementById('maxPriceLabel').textContent = formatINR(state.filters.maxPrice);
  });
  document.getElementById('maxPriceFilter').addEventListener('change', loadProducts);

  document.getElementById('sortFilter').addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    loadProducts();
  });

  const resetAll = () => {
    state.filters = { q: '', category: 'All', cert: 'All', ecoScore: 'All', maxPrice: 3000, sort: 'featured' };
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = 'All';
    document.getElementById('certFilter').value = 'All';
    document.getElementById('ecoScoreFilter').value = 'All';
    document.getElementById('maxPriceFilter').value = 3000;
    document.getElementById('maxPriceLabel').textContent = '₹3,000';
    document.getElementById('sortFilter').value = 'featured';
    renderCategories();
    loadProducts();
  };

  document.getElementById('clearFiltersBtn').addEventListener('click', resetAll);
  document.getElementById('resetFiltersTop').addEventListener('click', resetAll);

  document.getElementById('cartBtn').addEventListener('click', openCartDrawer);
  document.getElementById('closeCartBtn').addEventListener('click', closeCartDrawer);
  document.getElementById('cartBackdrop').addEventListener('click', closeCartDrawer);
  document.getElementById('accountBtn').addEventListener('click', openAccountModal);
  document.getElementById('checkoutOpenBtn').addEventListener('click', openCheckoutModal);

  document.getElementById('promoApplyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    applyPromoCode(document.getElementById('cartPromoInput').value);
  });

  document.querySelectorAll('[data-copy-promo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigator.clipboard?.writeText(btn.dataset.copyPromo);
      openCartDrawer();
      applyPromoCode(btn.dataset.copyPromo);
    });
  });

  document.getElementById('blogTabs').querySelectorAll('.tab-pill').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.getElementById('blogTabs').querySelectorAll('.tab-pill').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      state.blogCategory = tab.dataset.blogCat;
      loadBlogPosts();
    });
  });

  document.getElementById('newsletterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = document.getElementById('newsletterFeedback');
    const interests = Array.from(document.querySelectorAll('input[name="interest"]:checked')).map((el) => el.value);
    try {
      const res = await window.EcoAPI.subscribeNewsletter({
        email: document.getElementById('newsletterEmail').value,
        interests,
      });
      feedback.style.color = '#d8f3dc';
      feedback.textContent = res.message;
      document.getElementById('newsletterEmail').value = '';
    } catch (err) {
      feedback.style.color = '#fecaca';
      feedback.textContent = err.message;
    }
  });

  [
    ['closeProductModal', 'productModalBackdrop'],
    ['closeAccountModal', 'accountModalBackdrop'],
    ['closeCheckoutModal', 'checkoutModalBackdrop'],
    ['closeBlogModal', 'blogModalBackdrop'],
  ].forEach(([btnId, backdropId]) => {
    document.getElementById(btnId).addEventListener('click', () => {
      document.getElementById(backdropId).classList.add('hidden');
    });
    document.getElementById(backdropId).addEventListener('click', (e) => {
      if (e.target.id === backdropId) {
        document.getElementById(backdropId).classList.add('hidden');
      }
    });
  });
}

async function init() {
  wireEvents();
  if (window.EcoAPI.getAuthToken()) {
    try {
      const { user } = await window.EcoAPI.getMe();
      state.user = user;
    } catch {
      window.EcoAPI.setAuthToken(null);
    }
  }
  updateAccountButton();
  await Promise.all([loadImpactSummary(), loadCategories(), loadProducts(), loadPromos(), loadBlogPosts()]);
  await refreshCart();
}

init();
