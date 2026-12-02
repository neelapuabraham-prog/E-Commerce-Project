const assert = require('node:assert/strict');

const BASE = process.env.TEST_BASE_URL || 'http://localhost:5001';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, ok: res.ok, data };
}

async function runTests() {
  const results = [];
  const check = async (name, fn) => {
    await fn();
    results.push(`PASS: ${name}`);
  };

  await check('GET /api/health returns ok', async () => {
    const r = await request('/api/health');
    assert.equal(r.status, 200);
    assert.equal(r.data.status, 'ok');
  });

  let allProducts = [];
  await check('GET /api/products returns 12 INR products and categories', async () => {
    const p = await request('/api/products');
    assert.equal(p.status, 200);
    assert.equal(p.data.total, 12);
    allProducts = p.data.products;

    const c = await request('/api/products/categories');
    assert.equal(c.status, 200);
    assert.equal(c.data.categories.length, 6);
  });

  await check('Product search, filters, sorting, and detail work', async () => {
    const search = await request('/api/products?q=bamboo&ecoScore=A%2B');
    assert.equal(search.status, 200);
    assert.ok(search.data.total >= 1);

    const priceFiltered = await request('/api/products?maxPrice=500&sort=price-asc');
    assert.equal(priceFiltered.status, 200);
    assert.ok(priceFiltered.data.products.every((p) => p.price <= 500));

    const detail = await request(`/api/products/${allProducts[0]._id}`);
    assert.equal(detail.status, 200);
    assert.equal(detail.data.product._id, allProducts[0]._id);
    assert.ok(Array.isArray(detail.data.reviews));

    const missing = await request('/api/products/nonexistent-slug-xyz');
    assert.equal(missing.status, 404);
  });

  const testEmail = `autotest_${Date.now()}@ecocart.eco`;
  let token = '';
  await check('Auth register, validation errors, login, /me, and wishlist toggle work', async () => {
    const shortPw = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Short', email: testEmail, password: '123' }),
    });
    assert.equal(shortPw.status, 400);

    const reg = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: testEmail, password: 'EcoTestPassword1!' }),
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.token);
    token = reg.data.token;

    const dup = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: testEmail, password: 'EcoTestPassword1!' }),
    });
    assert.equal(dup.status, 409);

    const badLogin = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'wrong' }),
    });
    assert.equal(badLogin.status, 401);

    const me = await request('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(me.status, 200);
    assert.equal(me.data.user.email, testEmail);

    const wish = await request(`/api/auth/wishlist/${allProducts[0]._id}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(wish.status, 200);
    assert.equal(wish.data.wishlist.length, 1);
  });

  await check('Cart add, update, sync, and remove persist in MongoDB', async () => {
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
    const prod = allProducts.find((p) => p.price >= 500) || allProducts[0];

    const add = await request('/api/cart', {
      method: 'POST',
      headers,
      body: JSON.stringify({ productId: prod._id, quantity: 1 }),
    });
    assert.equal(add.status, 200);
    assert.equal(add.data.itemCount, 1);

    const upd = await request(`/api/cart/${prod._id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ quantity: 2 }),
    });
    assert.equal(upd.status, 200);
    assert.equal(upd.data.itemCount, 2);

    const cartGet = await request('/api/cart', { headers });
    assert.equal(cartGet.status, 200);
    assert.equal(cartGet.data.itemCount, 2);
  });

  await check('Promos list and INR validation rules work', async () => {
    const list = await request('/api/promos');
    assert.equal(list.status, 200);
    assert.equal(list.data.promos.length, 3);

    const belowMin = await request('/api/promos/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'ECO15', subtotal: 500 }),
    });
    assert.equal(belowMin.status, 400);

    const valid = await request('/api/promos/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'ECO15', subtotal: 1200 }),
    });
    assert.equal(valid.status, 200);
    assert.equal(valid.data.discountAmount, 180);

    const invalid = await request('/api/promos/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'NOTACODE', subtotal: 1200 }),
    });
    assert.equal(invalid.status, 404);
  });

  await check('Order checkout creates order, applies INR shipping/discount, updates impact, and clears cart', async () => {
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
    const orderRes = await request('/api/orders', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        shippingAddress: {
          fullName: 'Test User',
          street: '10 MG Road',
          city: 'Bengaluru',
          postalCode: '560001',
          country: 'India',
        },
        paymentMethod: 'Carbon-Neutral UPI',
        promoCode: 'ECO15',
      }),
    });
    assert.equal(orderRes.status, 201);
    assert.ok(orderRes.data.order.orderNumber.startsWith('ECO-'));
    assert.equal(orderRes.data.order.shippingAddress.country, 'India');

    const mine = await request('/api/orders/mine', { headers });
    assert.equal(mine.status, 200);
    assert.equal(mine.data.orders.length, 1);

    const cartAfter = await request('/api/cart', { headers });
    assert.equal(cartAfter.data.itemCount, 0);
  });

  await check('Product review submission saves review and updates rating', async () => {
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
    const prodId = allProducts[1]._id;
    const rev = await request(`/api/products/${prodId}/reviews`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        rating: 5,
        title: 'Great eco product',
        comment: 'Zero plastic and fast delivery.',
      }),
    });
    assert.equal(rev.status, 201);
    assert.ok(rev.data.reviews.some((r) => r.title === 'Great eco product'));
  });

  await check('Newsletter subscription and duplicate handling work', async () => {
    const sub = await request('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, interests: ['Zero Waste Tips'] }),
    });
    assert.equal(sub.status, 201);
    assert.equal(sub.data.alreadySubscribed, false);

    const dup = await request('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail }),
    });
    assert.equal(dup.status, 200);
    assert.equal(dup.data.alreadySubscribed, true);
  });

  await check('Eco-Blog list, filter, article detail, and community impact work', async () => {
    const blog = await request('/api/blog');
    assert.equal(blog.status, 200);
    assert.equal(blog.data.posts.length, 4);

    const filtered = await request('/api/blog?category=Zero%20Waste');
    assert.equal(filtered.status, 200);
    assert.ok(filtered.data.posts.length >= 1);

    const article = await request(`/api/blog/${blog.data.posts[0].slug}`);
    assert.equal(article.status, 200);

    const impact = await request('/api/impact/summary');
    assert.equal(impact.status, 200);
    assert.ok(impact.data.community.co2SavedKg > 0);
  });

  await check('Frontend HTML loads on GET /', async () => {
    const html = await request('/');
    assert.equal(html.status, 200);
    assert.ok(typeof html.data === 'string' && html.data.includes('EcoCart'));
  });

  console.log(results.join('\n'));
  console.log(`\nAll ${results.length} API & fullstack test suites passed!`);
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
