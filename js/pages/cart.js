import { fetchCatalog, getProductById } from '../catalog.js';
import {
  WHATSAPP_DEMO_NUMBER,
  clearCart,
  getOrders,
  loadStore,
  onStoreChange,
  removeFromCart,
  saveDemoOrder,
  setCartItemQty,
} from '../store.js';
import { createSvgIcon, el, formatMoney, initShell, showToast } from '../ui-shell.js';

const PROMO_CODE = 'SAVE10';
const PROMO_RATE = 0.1;

const receiptSection = document.getElementById('demo-order-receipt');
const receiptTitle = document.getElementById('receipt-title');
const receiptMeta = document.getElementById('receipt-meta');
const receiptItems = document.getElementById('receipt-items');
const receiptTotals = document.getElementById('receipt-totals');
const receiptWhatsappLink = document.getElementById('receipt-whatsapp-link');

const emptyStateEl = document.getElementById('cart-empty-state');
const cartContentEl = document.getElementById('cart-content');
const cartTableBody = document.getElementById('cart-table-body');
const clearCartBtn = document.getElementById('clear-cart-btn');

const promoForm = document.getElementById('promo-form');
const promoInput = document.getElementById('promo-code-input');
const removePromoBtn = document.getElementById('remove-promo-btn');
const promoFeedback = document.getElementById('promo-feedback');

const subtotalEl = document.getElementById('summary-subtotal');
const discountRowEl = document.getElementById('summary-discount-row');
const discountEl = document.getElementById('summary-discount');
const totalEl = document.getElementById('summary-total');

const checkoutNameInput = document.getElementById('checkout-name');
const checkoutCityInput = document.getElementById('checkout-city');
const placeOrderBtn = document.getElementById('place-demo-order-btn');
const whatsappBtn = document.getElementById('whatsapp-order-btn');
const whatsappDemoNote = document.getElementById('whatsapp-demo-note');

const pastOrdersSection = document.getElementById('past-orders-section');
const pastOrdersList = document.getElementById('past-orders-list');

let catalog = [];
let appliedPromo = null;

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function buildCartSnapshot(store) {
  const lines = [];
  let subtotal = 0;

  for (const item of store.cart) {
    const product = getProductById(catalog, item.productId);
    if (!product) continue;
    const clampedQty = Math.min(item.qty, Math.max(0, product.stock));
    if (clampedQty <= 0) continue;
    const lineTotal = round2(product.price * clampedQty);
    subtotal = round2(subtotal + lineTotal);
    lines.push({
      product,
      qty: clampedQty,
      variant: item.variant || '',
      lineTotal,
    });
  }

  const discount = appliedPromo === PROMO_CODE ? round2(subtotal * PROMO_RATE) : 0;
  const total = round2(Math.max(0, subtotal - discount));

  return { lines, subtotal, discount, total };
}

function buildWhatsAppUrl({ lines, subtotal, discount, total, orderId = null }) {
  const customerName = checkoutNameInput.value.trim();
  const customerCity = checkoutCityInput.value.trim();

  const textLines = [
    'Exclusive Storefront — Portfolio Demo Order',
    orderId ? `Order Ref: ${orderId}` : 'Order Type: WhatsApp Inquiry',
    '',
    ...lines.map((line) => {
      const variantLabel = line.variant ? ` (${line.variant})` : '';
      return `- ${line.product ? line.product.title : line.title}${variantLabel} x${line.qty} = ${formatMoney(line.lineTotal)}`;
    }),
    '',
    `Subtotal: ${formatMoney(subtotal)}`,
  ];

  if (discount > 0) {
    textLines.push(`Promo (${PROMO_CODE} - 10%): -${formatMoney(discount)}`);
  }

  textLines.push(`Total: ${formatMoney(total)}`);

  if (customerName || customerCity) {
    textLines.push('');
    if (customerName) textLines.push(`Customer: ${customerName}`);
    if (customerCity) textLines.push(`Area: ${customerCity}`);
  }

  textLines.push('', '(Demo placeholder checkout — no real fulfillment)');

  return `https://wa.me/${WHATSAPP_DEMO_NUMBER}?text=${encodeURIComponent(textLines.join('\n'))}`;
}

function renderPastOrders() {
  const orders = getOrders();
  if (orders.length === 0) {
    pastOrdersSection.hidden = true;
    pastOrdersList.replaceChildren();
    return;
  }

  pastOrdersSection.hidden = false;
  const cards = orders.map((order) => {
    const itemsSummary = order.items.map((i) => `${i.title} ×${i.qty}`).join(', ');
    return el(
      'article',
      { className: 'past-order-card' },
      el('strong', { textContent: `${order.id} — ${formatMoney(order.total)}` }),
      el('span', { textContent: new Date(order.createdAt).toLocaleString() }),
      el('span', { textContent: itemsSummary }),
      order.discount > 0
        ? el('span', { textContent: `Promo ${PROMO_CODE}: -${formatMoney(order.discount)}` })
        : null
    );
  });

  pastOrdersList.replaceChildren(...cards);
}

function renderReceipt(order) {
  receiptTitle.textContent = `Demo Order ${order.id} Placed`;
  receiptMeta.textContent = `${new Date(order.createdAt).toLocaleString()} • Customer: ${order.customerName} (${order.customerCity})`;

  const itemRows = order.items.map((item) =>
    el(
      'div',
      { className: 'receipt-row' },
      el('span', {
        textContent: `${item.title}${item.variant ? ` (${item.variant})` : ''} ×${item.qty}`,
      }),
      el('strong', { textContent: formatMoney(item.lineTotal) })
    )
  );
  receiptItems.replaceChildren(...itemRows);

  const totalRows = [
    el('div', { className: 'receipt-row' }, el('span', { textContent: 'Subtotal' }), el('span', { textContent: formatMoney(order.subtotal) })),
  ];
  if (order.discount > 0) {
    totalRows.push(
      el(
        'div',
        { className: 'receipt-row summary-discount' },
        el('span', { textContent: `Discount (${PROMO_CODE} — 10%)` }),
        el('strong', { textContent: `-${formatMoney(order.discount)}` })
      )
    );
  }
  totalRows.push(
    el('div', { className: 'receipt-row' }, el('strong', { textContent: 'Total (Demo)' }), el('strong', { textContent: formatMoney(order.total) }))
  );

  receiptTotals.replaceChildren(...totalRows);
  receiptWhatsappLink.href = buildWhatsAppUrl({
    lines: order.items,
    subtotal: order.subtotal,
    discount: order.discount,
    total: order.total,
    orderId: order.id,
  });

  receiptSection.hidden = false;
}

function renderCart() {
  const store = loadStore();
  const snapshot = buildCartSnapshot(store);

  if (snapshot.lines.length === 0) {
    cartContentEl.hidden = true;
    emptyStateEl.hidden = !receiptSection.hidden;
    renderPastOrders();
    return;
  }

  receiptSection.hidden = true;
  emptyStateEl.hidden = true;
  cartContentEl.hidden = false;

  const rows = snapshot.lines.map(({ product, qty, variant, lineTotal }) =>
    el(
      'tr',
      {},
      el(
        'td',
        {},
        el(
          'div',
          { className: 'cart-product-cell' },
          el('img', { src: product.image, alt: product.title, className: 'cart-thumb' }),
          el(
            'div',
            {},
            el(
              'a',
              {
                href: `./product.html?id=${encodeURIComponent(product.id)}`,
                className: 'cart-product-title',
                textContent: product.title,
              }
            ),
            variant ? el('div', { className: 'cart-variant-text', textContent: `Variant: ${variant}` }) : null
          )
        )
      ),
      el('td', { dataset: { label: 'Price' }, textContent: formatMoney(product.price) }),
      el(
        'td',
        { dataset: { label: 'Quantity' } },
        el(
          'div',
          { className: 'qty-box' },
          el('button', {
            type: 'button',
            className: 'qty-btn',
            'aria-label': `Decrease quantity of ${product.title}`,
            textContent: '-',
            onClick: () => {
              const res = setCartItemQty(product.id, variant, qty - 1, product.stock);
              if (!res.ok) showToast(res.message, 'warn');
            },
          }),
          el('span', { className: 'qty-display', textContent: String(qty) }),
          el('button', {
            type: 'button',
            className: 'qty-btn',
            'aria-label': `Increase quantity of ${product.title}`,
            disabled: qty >= product.stock,
            textContent: '+',
            onClick: () => {
              const res = setCartItemQty(product.id, variant, qty + 1, product.stock);
              if (!res.ok) showToast(res.message, 'warn');
            },
          })
        )
      ),
      el('td', { dataset: { label: 'Subtotal' } }, el('strong', { textContent: formatMoney(lineTotal) })),
      el(
        'td',
        {},
        el(
          'button',
          {
            type: 'button',
            className: 'cart-remove-btn',
            'aria-label': `Remove ${product.title}`,
            onClick: () => {
              removeFromCart(product.id, variant);
              showToast(`${product.title} removed from cart.`, 'success');
            },
          },
          createSvgIcon(['M18 6 6 18', 'M6 6l12 12'], { size: 16 })
        )
      )
    )
  );

  cartTableBody.replaceChildren(...rows);

  subtotalEl.textContent = formatMoney(snapshot.subtotal);
  if (snapshot.discount > 0) {
    discountEl.textContent = `-${formatMoney(snapshot.discount)}`;
    discountRowEl.hidden = false;
  } else {
    discountRowEl.hidden = true;
  }
  totalEl.textContent = formatMoney(snapshot.total);

  whatsappBtn.href = buildWhatsAppUrl(snapshot);
  whatsappDemoNote.textContent = `Demo placeholder number (WHATSAPP_DEMO_NUMBER): ${WHATSAPP_DEMO_NUMBER}`;

  renderPastOrders();
}

function wireEvents() {
  clearCartBtn.addEventListener('click', () => {
    clearCart();
    appliedPromo = null;
    promoInput.value = '';
    removePromoBtn.hidden = true;
    promoFeedback.textContent = '';
    showToast('Cart cleared.', 'success');
  });

  promoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = promoInput.value.trim().toUpperCase();
    if (code === PROMO_CODE) {
      appliedPromo = PROMO_CODE;
      promoFeedback.textContent = 'Code SAVE10 applied: 10% discount active.';
      promoFeedback.className = 'promo-feedback is-valid';
      removePromoBtn.hidden = false;
      renderCart();
    } else {
      promoFeedback.textContent = 'Invalid code. Try SAVE10 for 10% off.';
      promoFeedback.className = 'promo-feedback is-error';
    }
  });

  removePromoBtn.addEventListener('click', () => {
    appliedPromo = null;
    promoInput.value = '';
    removePromoBtn.hidden = true;
    promoFeedback.textContent = '';
    promoFeedback.className = 'promo-feedback';
    renderCart();
  });

  const refreshWhatsappHref = () => {
    const snapshot = buildCartSnapshot(loadStore());
    if (snapshot.lines.length > 0) {
      whatsappBtn.href = buildWhatsAppUrl(snapshot);
    }
  };
  checkoutNameInput.addEventListener('input', refreshWhatsappHref);
  checkoutCityInput.addEventListener('input', refreshWhatsappHref);

  placeOrderBtn.addEventListener('click', () => {
    const snapshot = buildCartSnapshot(loadStore());
    if (snapshot.lines.length === 0) {
      showToast('Your cart is empty.', 'warn');
      return;
    }

    const orderPayload = {
      customerName: checkoutNameInput.value.trim() || 'Demo Guest',
      customerCity: checkoutCityInput.value.trim() || 'Gaza, Palestine',
      promoCode: appliedPromo,
      subtotal: snapshot.subtotal,
      discount: snapshot.discount,
      total: snapshot.total,
      items: snapshot.lines.map((line) => ({
        productId: line.product.id,
        title: line.product.title,
        variant: line.variant,
        qty: line.qty,
        unitPrice: line.product.price,
        lineTotal: line.lineTotal,
      })),
    };

    const res = saveDemoOrder(orderPayload);
    if (!res.ok) {
      showToast(res.message, 'error');
      return;
    }

    appliedPromo = null;
    promoInput.value = '';
    removePromoBtn.hidden = true;
    promoFeedback.textContent = '';
    renderReceipt(res.order);
    renderCart();
    showToast(`Demo order ${res.order.id} saved locally.`, 'success');
  });

  onStoreChange(() => renderCart());
}

async function bootCartPage() {
  try {
    catalog = await fetchCatalog();
    initShell(catalog);
    wireEvents();
    renderCart();
  } catch {
    initShell([]);
    emptyStateEl.hidden = false;
  }
}

bootCartPage();
