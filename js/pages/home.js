import { fetchCatalog, queryProducts } from '../catalog.js';
import { createProductCard, el, initShell } from '../ui-shell.js';

function startMidnightCountdown() {
  const hoursEl = document.getElementById('countdown-hours');
  const minutesEl = document.getElementById('countdown-minutes');
  const secondsEl = document.getElementById('countdown-seconds');
  if (!hoursEl || !minutesEl || !secondsEl) return;

  function updateClock() {
    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      0,
      0
    );
    const diffSeconds = Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000));

    const hours = Math.floor(diffSeconds / 3600);
    const minutes = Math.floor((diffSeconds % 3600) / 60);
    const seconds = diffSeconds % 60;

    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateClock();
  window.setInterval(updateClock, 1000);
}

function renderGrid(containerId, products) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!products || products.length === 0) {
    container.replaceChildren(
      el('p', { className: 'footer-text', textContent: 'No products available in this section.' })
    );
    return;
  }

  const cards = products.map((product) => createProductCard(product));
  container.replaceChildren(...cards);
}

function showLoadError(containerIds) {
  for (const id of containerIds) {
    const elNode = document.getElementById(id);
    if (elNode) {
      elNode.replaceChildren(
        el('p', {
          className: 'footer-text',
          textContent: 'Unable to load products. Please open this site via an HTTP server or GitHub Pages.',
        })
      );
    }
  }
}

async function bootHome() {
  startMidnightCountdown();

  try {
    const products = await fetchCatalog();
    initShell(products);

    const flashSales = queryProducts(products, { flashOnly: true });
    const bestSellers = queryProducts(products, { bestSellerOnly: true });
    const explore = products.slice(0, 8);

    renderGrid('flash-sales-grid', flashSales);
    renderGrid('best-sellers-grid', bestSellers);
    renderGrid('explore-products-grid', explore);
  } catch {
    initShell([]);
    showLoadError(['flash-sales-grid', 'best-sellers-grid', 'explore-products-grid']);
  }
}

bootHome();
