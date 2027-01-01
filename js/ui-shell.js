import { queryProducts } from './catalog.js';
import { addToCart, isInWishlist, loadStore, onStoreChange, toggleWishlist } from './store.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

export function el(tag, options = {}, ...children) {
  const node = document.createElement(tag);
  if (options && typeof options === 'object') {
    for (const [key, value] of Object.entries(options)) {
      if (value === undefined || value === null) continue;
      if (key === 'className') {
        node.className = value;
      } else if (key === 'textContent') {
        node.textContent = String(value);
      } else if (key === 'dataset' && typeof value === 'object') {
        for (const [dk, dv] of Object.entries(value)) {
          node.dataset[dk] = String(dv);
        }
      } else if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key === 'disabled' || key === 'hidden' || key === 'checked' || key === 'selected') {
        node[key] = Boolean(value);
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }

  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      node.appendChild(child);
    }
  }

  return node;
}

export function createSvgIcon(paths, { size = 18, fill = 'none', stroke = 'currentColor' } = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', fill);
  svg.setAttribute('stroke', stroke);
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }
  return svg;
}

export function formatMoney(amount) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? num : 0;
  return `$${safe.toFixed(2)}`;
}

export function getDiscountPercent(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = el('div', { className: `toast toast-${type}`, role: 'status' });
  const text = el('span', { textContent: message });
  const closeBtn = el(
    'button',
    {
      type: 'button',
      className: 'toast-close-btn',
      'aria-label': 'Dismiss notification',
      onClick: () => toast.remove(),
    },
    createSvgIcon(['M18 6 6 18', 'M6 6l12 12'], { size: 16 })
  );

  toast.append(text, closeBtn);
  container.appendChild(toast);

  window.setTimeout(() => {
    if (toast.isConnected) {
      toast.remove();
    }
  }, 4000);
}

export function updateHeaderBadges(state = loadStore()) {
  const cartBadge = document.getElementById('cart-count-badge');
  const wishlistBadge = document.getElementById('wishlist-count-badge');

  const cartTotal = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const wishlistTotal = state.wishlist.length;

  if (cartBadge) {
    cartBadge.textContent = String(cartTotal);
    cartBadge.hidden = cartTotal === 0;
  }

  if (wishlistBadge) {
    wishlistBadge.textContent = String(wishlistTotal);
    wishlistBadge.hidden = wishlistTotal === 0;
  }
}

function createStarRating(rating) {
  const fullStars = Math.round(Number(rating) || 0);
  const nodes = [];
  for (let i = 1; i <= 5; i += 1) {
    const filled = i <= fullStars;
    nodes.push(
      createSvgIcon(
        ['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'],
        {
          size: 14,
          fill: filled ? 'currentColor' : 'none',
          stroke: 'currentColor',
        }
      )
    );
  }
  return el('span', { className: 'stars-row', 'aria-label': `${rating} out of 5 stars` }, nodes);
}

export function createProductCard(product, { onWishlistChange } = {}) {
  const discountPct = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;
  const wished = isInWishlist(product.id);
  const detailUrl = `./product.html?id=${encodeURIComponent(product.id)}`;

  const badges = [];
  if (discountPct > 0) {
    badges.push(el('span', { className: 'badge badge-discount', textContent: `-${discountPct}%` }));
  }
  if (outOfStock) {
    badges.push(el('span', { className: 'badge badge-muted', textContent: 'Out of Stock' }));
  }

  const wishlistBtn = el(
    'button',
    {
      type: 'button',
      className: `wishlist-toggle-btn ${wished ? 'is-active' : ''}`,
      'aria-label': wished ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`,
      'aria-pressed': String(wished),
      onClick: () => {
        const res = toggleWishlist(product.id);
        if (!res.ok) {
          showToast(res.message, 'error');
          return;
        }
        wishlistBtn.classList.toggle('is-active', res.added);
        wishlistBtn.setAttribute('aria-pressed', String(res.added));
        wishlistBtn.setAttribute(
          'aria-label',
          res.added ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`
        );
        showToast(
          res.added ? `${product.title} added to wishlist.` : `${product.title} removed from wishlist.`,
          'success'
        );
        if (typeof onWishlistChange === 'function') {
          onWishlistChange(product.id, res.added);
        }
      },
    },
    createSvgIcon(
      ['M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8Z'],
      { size: 17, fill: wished ? 'currentColor' : 'none' }
    )
  );

  const addBtn = el('button', {
    type: 'button',
    className: 'product-add-btn',
    disabled: outOfStock,
    textContent: outOfStock ? 'Out of Stock' : 'Add To Cart',
    onClick: () => {
      const res = addToCart(product, 1);
      if (!res.ok) {
        showToast(res.message, 'warn');
        return;
      }
      showToast(`${product.title} added to cart.`, 'success');
    },
  });

  const media = el(
    'div',
    { className: 'product-media' },
    badges.length > 0 ? el('div', { className: 'product-badges' }, badges) : null,
    wishlistBtn,
    el(
      'a',
      { href: detailUrl, className: 'product-media-link' },
      el('img', {
        src: product.image,
        alt: product.title,
        className: 'product-img',
        loading: 'lazy',
      })
    ),
    addBtn
  );

  const priceRow = el(
    'div',
    { className: 'product-price-row' },
    el('span', { className: 'price-current', textContent: formatMoney(product.price) }),
    product.originalPrice > product.price
      ? el('span', { className: 'price-original', textContent: formatMoney(product.originalPrice) })
      : null
  );

  const ratingRow = el(
    'div',
    { className: 'product-rating-row' },
    createStarRating(product.rating),
    el('span', { textContent: `(${product.reviewCount})` })
  );

  const body = el(
    'div',
    { className: 'product-body' },
    el('h3', { className: 'product-title' }, el('a', { href: detailUrl, textContent: product.title })),
    priceRow,
    ratingRow
  );

  return el('article', { className: 'product-card' }, media, body);
}

function wireGlobalSearch(products) {
  const form = document.getElementById('global-search-form');
  const input = document.getElementById('global-search-input');
  const dropdown = document.getElementById('global-search-dropdown');
  if (!form || !input || !dropdown) return;

  function renderDropdown(term) {
    const q = term.trim();
    if (!q) {
      dropdown.hidden = true;
      dropdown.replaceChildren();
      return;
    }

    const matches = queryProducts(products, { q }).slice(0, 6);
    if (matches.length === 0) {
      dropdown.replaceChildren(el('div', { className: 'search-empty', textContent: 'No matching products.' }));
    } else {
      const items = matches.map((p) =>
        el(
          'a',
          {
            href: `./product.html?id=${encodeURIComponent(p.id)}`,
            className: 'search-result-item',
          },
          el('img', { src: p.image, alt: p.title, className: 'search-result-thumb' }),
          el(
            'div',
            { className: 'search-result-meta' },
            el('span', { className: 'search-result-title', textContent: p.title }),
            el('span', { className: 'search-result-price', textContent: formatMoney(p.price) })
          )
        )
      );
      dropdown.replaceChildren(...items);
    }
    dropdown.hidden = false;
  }

  input.addEventListener('input', () => renderDropdown(input.value));
  input.addEventListener('focus', () => {
    if (input.value.trim()) renderDropdown(input.value);
  });

  document.addEventListener('click', (e) => {
    if (!form.contains(e.target)) {
      dropdown.hidden = true;
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    const target = q ? `./products.html?q=${encodeURIComponent(q)}` : './products.html';
    window.location.href = target;
  });
}

function wireMobileNav() {
  const toggleBtn = document.getElementById('mobile-nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (!toggleBtn || !drawer) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

export function initShell(products = []) {
  updateHeaderBadges();
  onStoreChange((nextState) => updateHeaderBadges(nextState));
  wireMobileNav();
  if (Array.isArray(products) && products.length > 0) {
    wireGlobalSearch(products);
  }
}
