import { fetchCatalog, getProductById, getRelatedProducts } from '../catalog.js';
import { addToCart, isInWishlist, onStoreChange, toggleWishlist } from '../store.js';
import {
  createProductCard,
  createSvgIcon,
  el,
  formatMoney,
  getDiscountPercent,
  initShell,
  showToast,
} from '../ui-shell.js';

const breadcrumbEl = document.getElementById('detail-breadcrumb');
const notFoundSection = document.getElementById('product-not-found');
const detailViewSection = document.getElementById('product-detail-view');
const thumbsEl = document.getElementById('detail-thumbs');
const mainImgEl = document.getElementById('detail-main-img');
const discountBadgeEl = document.getElementById('detail-discount-badge');
const titleEl = document.getElementById('detail-title');
const ratingEl = document.getElementById('detail-rating');
const stockBadgeEl = document.getElementById('detail-stock-badge');
const priceEl = document.getElementById('detail-price');
const originalPriceEl = document.getElementById('detail-original-price');
const descriptionEl = document.getElementById('detail-description');
const colorsEl = document.getElementById('detail-colors');
const qtyMinusBtn = document.getElementById('qty-minus-btn');
const qtyValueEl = document.getElementById('qty-value');
const qtyPlusBtn = document.getElementById('qty-plus-btn');
const addCartBtn = document.getElementById('detail-add-cart-btn');
const wishlistBtn = document.getElementById('detail-wishlist-btn');
const stockHintEl = document.getElementById('detail-stock-hint');
const relatedGridEl = document.getElementById('related-products-grid');

let activeProduct = null;
let selectedVariant = '';
let selectedQty = 1;

function renderStars(rating, reviewCount) {
  const fullStars = Math.round(Number(rating) || 0);
  const stars = [];
  for (let i = 1; i <= 5; i += 1) {
    stars.push(
      createSvgIcon(
        ['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'],
        { size: 15, fill: i <= fullStars ? 'currentColor' : 'none' }
      )
    );
  }
  ratingEl.replaceChildren(
    el('span', { className: 'stars-row', 'aria-label': `${rating} out of 5` }, stars),
    el('span', { textContent: `(${reviewCount} reviews)` })
  );
}

function updateWishlistButtonState() {
  if (!activeProduct) return;
  const wished = isInWishlist(activeProduct.id);
  wishlistBtn.classList.toggle('is-active', wished);
  wishlistBtn.setAttribute('aria-pressed', String(wished));
  wishlistBtn.replaceChildren(
    createSvgIcon(
      ['M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8Z'],
      { size: 20, fill: wished ? 'currentColor' : 'none' }
    )
  );
}

function updateQtyControls() {
  if (!activeProduct) return;
  const maxStock = activeProduct.stock;
  if (maxStock <= 0) {
    selectedQty = 0;
    qtyValueEl.textContent = '0';
    qtyMinusBtn.disabled = true;
    qtyPlusBtn.disabled = true;
    addCartBtn.disabled = true;
    addCartBtn.textContent = 'Out of Stock';
    return;
  }

  selectedQty = Math.max(1, Math.min(selectedQty, maxStock));
  qtyValueEl.textContent = String(selectedQty);
  qtyMinusBtn.disabled = selectedQty <= 1;
  qtyPlusBtn.disabled = selectedQty >= maxStock;
  addCartBtn.disabled = false;
  addCartBtn.textContent = 'Add To Cart';
}

function renderGallery(product) {
  mainImgEl.src = product.image;
  mainImgEl.alt = product.title;
  mainImgEl.classList.remove('is-angled');

  const views = [
    { label: 'Front view', angled: false },
    { label: 'Perspective view', angled: true },
  ];

  const thumbButtons = views.map((view, idx) =>
    el(
      'button',
      {
        type: 'button',
        className: `detail-thumb-btn ${idx === 0 ? 'is-active' : ''}`,
        'aria-label': `${product.title} — ${view.label}`,
        onClick: (e) => {
          for (const btn of thumbsEl.querySelectorAll('.detail-thumb-btn')) {
            btn.classList.remove('is-active');
          }
          e.currentTarget.classList.add('is-active');
          mainImgEl.classList.toggle('is-angled', view.angled);
        },
      },
      el('img', { src: product.image, alt: view.label })
    )
  );

  thumbsEl.replaceChildren(...thumbButtons);
}

function renderColorVariants(product) {
  const colors = Array.isArray(product.colors) && product.colors.length > 0 ? product.colors : ['Standard'];
  selectedVariant = colors[0];

  const buttons = colors.map((color, idx) =>
    el('button', {
      type: 'button',
      role: 'radio',
      'aria-checked': String(idx === 0),
      className: `variant-btn ${idx === 0 ? 'is-active' : ''}`,
      textContent: color,
      onClick: (e) => {
        selectedVariant = color;
        for (const btn of colorsEl.querySelectorAll('.variant-btn')) {
          btn.classList.remove('is-active');
          btn.setAttribute('aria-checked', 'false');
        }
        e.currentTarget.classList.add('is-active');
        e.currentTarget.setAttribute('aria-checked', 'true');
      },
    })
  );

  colorsEl.replaceChildren(...buttons);
}

function renderProduct(product, allProducts) {
  activeProduct = product;
  document.title = `${product.title} | Exclusive Demo`;

  breadcrumbEl.replaceChildren(
    el('a', { href: './index.html', textContent: 'Home' }),
    el('span', { 'aria-hidden': 'true', textContent: '/' }),
    el('a', {
      href: `./products.html?category=${encodeURIComponent(product.category)}`,
      textContent: product.category,
    }),
    el('span', { 'aria-hidden': 'true', textContent: '/' }),
    el('span', { 'aria-current': 'page', textContent: product.title })
  );

  renderGallery(product);

  const discountPct = getDiscountPercent(product.price, product.originalPrice);
  if (discountPct > 0) {
    discountBadgeEl.textContent = `-${discountPct}%`;
    discountBadgeEl.hidden = false;
  } else {
    discountBadgeEl.hidden = true;
  }

  titleEl.textContent = product.title;
  renderStars(product.rating, product.reviewCount);

  if (product.stock > 0) {
    stockBadgeEl.textContent = `In Stock (${product.stock} available)`;
    stockBadgeEl.classList.remove('is-out');
    stockHintEl.textContent = `Maximum ${product.stock} unit(s) can be added across variants.`;
  } else {
    stockBadgeEl.textContent = 'Out of Stock';
    stockBadgeEl.classList.add('is-out');
    stockHintEl.textContent = 'Currently unavailable in demo stock.';
  }

  priceEl.textContent = formatMoney(product.price);
  if (product.originalPrice > product.price) {
    originalPriceEl.textContent = formatMoney(product.originalPrice);
    originalPriceEl.hidden = false;
  } else {
    originalPriceEl.hidden = true;
  }

  descriptionEl.textContent = product.description;
  renderColorVariants(product);
  updateQtyControls();
  updateWishlistButtonState();

  const related = getRelatedProducts(allProducts, product, 4);
  relatedGridEl.replaceChildren(...related.map((item) => createProductCard(item)));

  notFoundSection.hidden = true;
  detailViewSection.hidden = false;
}

function wireActions() {
  qtyMinusBtn.addEventListener('click', () => {
    if (!activeProduct) return;
    selectedQty = Math.max(1, selectedQty - 1);
    updateQtyControls();
  });

  qtyPlusBtn.addEventListener('click', () => {
    if (!activeProduct) return;
    selectedQty = Math.min(activeProduct.stock, selectedQty + 1);
    updateQtyControls();
  });

  addCartBtn.addEventListener('click', () => {
    if (!activeProduct) return;
    const res = addToCart(activeProduct, selectedQty, selectedVariant);
    if (!res.ok) {
      showToast(res.message, 'warn');
      return;
    }
    showToast(`Added ${selectedQty} × ${activeProduct.title} (${selectedVariant}) to cart.`, 'success');
  });

  wishlistBtn.addEventListener('click', () => {
    if (!activeProduct) return;
    const res = toggleWishlist(activeProduct.id);
    if (!res.ok) {
      showToast(res.message, 'error');
      return;
    }
    updateWishlistButtonState();
    showToast(
      res.added ? `${activeProduct.title} saved to wishlist.` : `${activeProduct.title} removed from wishlist.`,
      'success'
    );
  });

  onStoreChange(() => updateWishlistButtonState());
}

async function bootDetailPage() {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  try {
    const products = await fetchCatalog();
    initShell(products);

    const product = productId ? getProductById(products, productId) : null;
    if (!product) {
      notFoundSection.hidden = false;
      detailViewSection.hidden = true;
      return;
    }

    wireActions();
    renderProduct(product, products);
  } catch {
    initShell([]);
    notFoundSection.hidden = false;
    detailViewSection.hidden = true;
  }
}

bootDetailPage();
