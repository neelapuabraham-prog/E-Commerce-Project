const API_BASE =
  window.location.port === '5001' ? '/api' : 'http://localhost:5001/api';

function getAuthToken() {
  return localStorage.getItem('ecocart_token');
}

function setAuthToken(token) {
  if (token) {
    localStorage.setItem('ecocart_token', token);
  } else {
    localStorage.removeItem('ecocart_token');
  }
}

async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Request failed.');
  }
  return data;
}

window.EcoAPI = {
  getAuthToken,
  setAuthToken,
  getImpactSummary: () => apiRequest('/impact/summary'),
  getCategories: () => apiRequest('/products/categories'),
  getProducts: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'All') {
        query.set(key, val);
      }
    });
    const qs = query.toString();
    return apiRequest(`/products${qs ? `?${qs}` : ''}`);
  },
  getProductDetail: (id) => apiRequest(`/products/${id}`),
  submitReview: (id, payload) =>
    apiRequest(`/products/${id}/reviews`, { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => apiRequest('/auth/me'),
  toggleWishlist: (productId) => apiRequest(`/auth/wishlist/${productId}`, { method: 'POST' }),
  getCart: () => apiRequest('/cart'),
  addToCart: (productId, quantity = 1) =>
    apiRequest('/cart', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  syncCart: (items) => apiRequest('/cart/sync', { method: 'POST', body: JSON.stringify({ items }) }),
  updateCartItem: (productId, quantity) =>
    apiRequest(`/cart/${productId}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  removeCartItem: (productId) => apiRequest(`/cart/${productId}`, { method: 'DELETE' }),
  getPromos: () => apiRequest('/promos'),
  validatePromo: (code, subtotal) =>
    apiRequest('/promos/validate', { method: 'POST', body: JSON.stringify({ code, subtotal }) }),
  placeOrder: (payload) => apiRequest('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => apiRequest('/orders/mine'),
  subscribeNewsletter: (payload) =>
    apiRequest('/newsletter', { method: 'POST', body: JSON.stringify(payload) }),
  getBlogPosts: (category = 'All') =>
    apiRequest(`/blog${category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : ''}`),
};
