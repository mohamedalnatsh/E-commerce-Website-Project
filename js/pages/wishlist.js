import { fetchCatalog, getProductById } from '../catalog.js';
import { addToCart, loadStore, onStoreChange, toggleWishlist } from '../store.js';
import { createSvgIcon, el, formatMoney, getDiscountPercent, initShell, showToast } from '../ui-shell.js';

const countLabelEl = document.getElementById('wishlist-count-label');
const moveAllBtn = document.getElementById('move-all-cart-btn');
const wishlistGridEl = document.getElementById('wishlist-grid');
const emptyStateEl = document.getElementById('wishlist-empty-state');

let catalog = [];

function createWishlistCard(product) {
  const discountPct = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;
  const detailUrl = `./product.html?id=${encodeURIComponent(product.id)}`;

  const badges = [];
  if (discountPct > 0) {
    badges.push(el('span', { className: 'badge badge-discount', textContent: `-${discountPct}%` }));
  }
  if (outOfStock) {
    badges.push(el('span', { className: 'badge badge-muted', textContent: 'Out of Stock' }));
  }

  const removeBtn = el(
    'button',
    {
      type: 'button',
      className: 'wishlist-toggle-btn',
      'aria-label': `Remove ${product.title} from wishlist`,
      onClick: () => {
        const res = toggleWishlist(product.id);
        if (!res.ok) {
          showToast(res.message, 'error');
          return;
        }
        showToast(`${product.title} removed from wishlist.`, 'success');
      },
    },
    createSvgIcon(
      ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
      { size: 16 }
    )
  );

  const media = el(
    'div',
    { className: 'product-media' },
    badges.length > 0 ? el('div', { className: 'product-badges' }, badges) : null,
    removeBtn,
    el(
      'a',
      { href: detailUrl, className: 'product-media-link' },
      el('img', { src: product.image, alt: product.title, className: 'product-img', loading: 'lazy' })
    )
  );

  const moveBtn = el('button', {
    type: 'button',
    className: 'btn btn-dark btn-sm',
    disabled: outOfStock,
    textContent: outOfStock ? 'Out of Stock' : 'Move To Cart',
    onClick: () => {
      const added = addToCart(product, 1);
      if (!added.ok) {
        showToast(added.message, 'warn');
        return;
      }
      toggleWishlist(product.id);
      showToast(`${product.title} moved to cart.`, 'success');
    },
  });

  const body = el(
    'div',
    { className: 'product-body' },
    el('h3', { className: 'product-title' }, el('a', { href: detailUrl, textContent: product.title })),
    el(
      'div',
      { className: 'product-price-row' },
      el('span', { className: 'price-current', textContent: formatMoney(product.price) }),
      product.originalPrice > product.price
        ? el('span', { className: 'price-original', textContent: formatMoney(product.originalPrice) })
        : null
    ),
    el('div', { className: 'wishlist-card-actions' }, moveBtn)
  );

  return el('article', { className: 'product-card' }, media, body);
}

function renderWishlist() {
  const store = loadStore();
  const savedProducts = store.wishlist
    .map((id) => getProductById(catalog, id))
    .filter(Boolean);

  countLabelEl.textContent =
    savedProducts.length === 1 ? '1 saved item' : `${savedProducts.length} saved items`;

  if (savedProducts.length === 0) {
    wishlistGridEl.replaceChildren();
    moveAllBtn.hidden = true;
    emptyStateEl.hidden = false;
    return;
  }

  emptyStateEl.hidden = true;
  moveAllBtn.hidden = false;
  wishlistGridEl.replaceChildren(...savedProducts.map((p) => createWishlistCard(p)));
}

function wireEvents() {
  moveAllBtn.addEventListener('click', () => {
    const store = loadStore();
    let movedCount = 0;
    let skippedCount = 0;

    for (const id of store.wishlist) {
      const product = getProductById(catalog, id);
      if (!product) continue;
      const res = addToCart(product, 1);
      if (res.ok) {
        toggleWishlist(product.id);
        movedCount += 1;
      } else {
        skippedCount += 1;
      }
    }

    if (movedCount > 0 && skippedCount === 0) {
      showToast(`Moved ${movedCount} item(s) to cart.`, 'success');
    } else if (movedCount > 0 && skippedCount > 0) {
      showToast(`Moved ${movedCount} item(s); ${skippedCount} skipped due to stock limits.`, 'warn');
    } else {
      showToast('No wishlist items could be moved due to stock limits.', 'warn');
    }
  });

  onStoreChange(() => renderWishlist());
}

async function bootWishlistPage() {
  try {
    catalog = await fetchCatalog();
    initShell(catalog);
    wireEvents();
    renderWishlist();
  } catch {
    initShell([]);
    emptyStateEl.hidden = false;
  }
}

bootWishlistPage();
