export const STORE_KEY = 'store_v1';

// Clearly marked placeholder number — replace with a real business WhatsApp number only in production
export const WHATSAPP_DEMO_NUMBER = '0000000000';

export function createDefaultStore() {
  return {
    version: 1,
    cart: [],
    wishlist: [],
    orders: [],
  };
}

function sanitizeStore(raw) {
  const fallback = createDefaultStore();
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  const cart = Array.isArray(raw.cart)
    ? raw.cart
        .filter(
          (item) =>
            item &&
            typeof item.productId === 'string' &&
            Number.isInteger(item.qty) &&
            item.qty > 0
        )
        .map((item) => ({
          productId: item.productId,
          qty: item.qty,
          variant: typeof item.variant === 'string' ? item.variant : '',
        }))
    : [];

  const wishlist = Array.isArray(raw.wishlist)
    ? Array.from(new Set(raw.wishlist.filter((id) => typeof id === 'string' && id.trim() !== '')))
    : [];

  const orders = Array.isArray(raw.orders)
    ? raw.orders.filter((order) => order && typeof order.id === 'string' && Array.isArray(order.items))
    : [];

  return {
    version: 1,
    cart,
    wishlist,
    orders,
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      return createDefaultStore();
    }
    return sanitizeStore(JSON.parse(raw));
  } catch {
    return createDefaultStore();
  }
}

export function saveStore(nextState) {
  try {
    const sanitized = sanitizeStore(nextState);
    localStorage.setItem(STORE_KEY, JSON.stringify(sanitized));
    window.dispatchEvent(new CustomEvent('store:changed', { detail: sanitized }));
    return { ok: true, state: sanitized };
  } catch (err) {
    const isQuota =
      err &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22 ||
        err.code === 1014);

    return {
      ok: false,
      code: isQuota ? 'QUOTA_EXCEEDED' : 'STORAGE_ERROR',
      message: isQuota
        ? 'Browser storage is full. Please clear old demo orders or cart items.'
        : 'Unable to access local browser storage.',
    };
  }
}

export function getCart() {
  return loadStore().cart;
}

export function getCartCount() {
  return loadStore().cart.reduce((sum, item) => sum + item.qty, 0);
}

export function getWishlist() {
  return loadStore().wishlist;
}

export function isInWishlist(productId) {
  return loadStore().wishlist.includes(productId);
}

export function addToCart(product, qty = 1, variant = '') {
  if (!product || typeof product.id !== 'string') {
    return { ok: false, message: 'Invalid product.' };
  }

  if (!Number.isInteger(qty) || qty <= 0) {
    return { ok: false, message: 'Quantity must be a positive whole number.' };
  }

  if (product.stock <= 0) {
    return { ok: false, message: `${product.title} is currently out of stock.` };
  }

  const state = loadStore();
  const chosenVariant =
    typeof variant === 'string' && variant.trim()
      ? variant.trim()
      : Array.isArray(product.colors) && product.colors.length > 0
        ? product.colors[0]
        : '';

  const totalForProductInCart = state.cart
    .filter((item) => item.productId === product.id)
    .reduce((sum, item) => sum + item.qty, 0);

  if (totalForProductInCart + qty > product.stock) {
    return {
      ok: false,
      message: `Cannot exceed available stock (${product.stock}) for ${product.title}.`,
    };
  }

  const existingIdx = state.cart.findIndex(
    (item) => item.productId === product.id && item.variant === chosenVariant
  );

  const nextCart =
    existingIdx !== -1
      ? state.cart.map((item, idx) =>
          idx === existingIdx ? { ...item, qty: item.qty + qty } : item
        )
      : [...state.cart, { productId: product.id, qty, variant: chosenVariant }];

  const result = saveStore({ ...state, cart: nextCart });
  if (!result.ok) {
    return { ok: false, message: result.message };
  }

  return { ok: true, state: result.state };
}

export function setCartItemQty(productId, variant, nextQty, maxStock) {
  if (!Number.isInteger(nextQty) || nextQty < 0) {
    return { ok: false, message: 'Invalid quantity.' };
  }

  const state = loadStore();

  if (nextQty === 0) {
    const filtered = state.cart.filter(
      (item) => !(item.productId === productId && item.variant === variant)
    );
    return saveStore({ ...state, cart: filtered });
  }

  const otherVariantsQty = state.cart
    .filter((item) => item.productId === productId && item.variant !== variant)
    .reduce((sum, item) => sum + item.qty, 0);

  if (typeof maxStock === 'number' && otherVariantsQty + nextQty > maxStock) {
    return {
      ok: false,
      message: `Only ${maxStock} units available in stock.`,
    };
  }

  const nextCart = state.cart.map((item) =>
    item.productId === productId && item.variant === variant ? { ...item, qty: nextQty } : item
  );

  return saveStore({ ...state, cart: nextCart });
}

export function removeFromCart(productId, variant) {
  const state = loadStore();
  const nextCart = state.cart.filter(
    (item) => !(item.productId === productId && item.variant === variant)
  );
  return saveStore({ ...state, cart: nextCart });
}

export function clearCart() {
  const state = loadStore();
  return saveStore({ ...state, cart: [] });
}

export function toggleWishlist(productId) {
  if (!productId) {
    return { ok: false, added: false, message: 'Invalid product.' };
  }

  const state = loadStore();
  const exists = state.wishlist.includes(productId);
  const nextWishlist = exists
    ? state.wishlist.filter((id) => id !== productId)
    : [...state.wishlist, productId];

  const result = saveStore({ ...state, wishlist: nextWishlist });
  if (!result.ok) {
    return { ok: false, added: exists, message: result.message };
  }

  return { ok: true, added: !exists, state: result.state };
}

export function getOrders() {
  return loadStore().orders;
}

export function saveDemoOrder(orderPayload) {
  const state = loadStore();
  const order = {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    ...orderPayload,
  };
  const result = saveStore({
    ...state,
    cart: [],
    orders: [order, ...state.orders].slice(0, 20),
  });
  if (!result.ok) {
    return { ok: false, message: result.message };
  }
  return { ok: true, order, state: result.state };
}

export function onStoreChange(handler) {
  const onCustom = () => handler(loadStore());
  const onStorage = (e) => {
    if (e.key === STORE_KEY) {
      handler(loadStore());
    }
  };
  window.addEventListener('store:changed', onCustom);
  window.addEventListener('storage', onStorage);

  return () => {
    window.removeEventListener('store:changed', onCustom);
    window.removeEventListener('storage', onStorage);
  };
}
