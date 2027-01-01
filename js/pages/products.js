import { fetchCatalog, getCategories, queryProducts } from '../catalog.js';
import { createProductCard, el, initShell } from '../ui-shell.js';

const queryInput = document.getElementById('filter-query');
const categorySelect = document.getElementById('filter-category');
const collectionSelect = document.getElementById('filter-collection');
const maxPriceInput = document.getElementById('filter-max-price');
const maxPriceValue = document.getElementById('filter-max-price-value');
const inStockCheckbox = document.getElementById('filter-in-stock');
const sortSelect = document.getElementById('filter-sort');
const resetBtn = document.getElementById('reset-filters-btn');
const emptyResetBtn = document.getElementById('empty-reset-btn');
const resultsCountEl = document.getElementById('results-count');
const productsGrid = document.getElementById('products-grid');
const emptyStateEl = document.getElementById('products-empty-state');

let catalog = [];
let catalogMaxPrice = 900;

function readStateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q') || '';
  const category = params.get('category') || 'all';
  const filterParam = params.get('filter') || 'all';
  const sort = params.get('sort') || 'featured';
  const inStock = params.get('inStock') === '1';
  const maxPriceParam = Number(params.get('maxPrice'));

  queryInput.value = q;
  const globalSearch = document.getElementById('global-search-input');
  if (globalSearch && q) {
    globalSearch.value = q;
  }

  const validCategory = Array.from(categorySelect.options).some((opt) => opt.value === category);
  categorySelect.value = validCategory ? category : 'all';

  collectionSelect.value = filterParam === 'flash' || filterParam === 'best' ? filterParam : 'all';

  const validSorts = new Set(['featured', 'price-asc', 'price-desc', 'rating']);
  sortSelect.value = validSorts.has(sort) ? sort : 'featured';

  inStockCheckbox.checked = inStock;

  if (Number.isFinite(maxPriceParam) && maxPriceParam >= 50 && maxPriceParam <= catalogMaxPrice) {
    maxPriceInput.value = String(maxPriceParam);
  } else {
    maxPriceInput.value = String(catalogMaxPrice);
  }
  maxPriceValue.textContent = `$${maxPriceInput.value}`;
}

function syncUrlWithFilters() {
  const params = new URLSearchParams();
  const q = queryInput.value.trim();
  if (q) params.set('q', q);
  if (categorySelect.value !== 'all') params.set('category', categorySelect.value);
  if (collectionSelect.value !== 'all') params.set('filter', collectionSelect.value);
  if (sortSelect.value !== 'featured') params.set('sort', sortSelect.value);
  if (inStockCheckbox.checked) params.set('inStock', '1');
  if (Number(maxPriceInput.value) < catalogMaxPrice) {
    params.set('maxPrice', maxPriceInput.value);
  }

  const qs = params.toString();
  const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
}

function applyFilters() {
  const maxPrice = Number(maxPriceInput.value);
  maxPriceValue.textContent = `$${maxPrice}`;

  const collection = collectionSelect.value;
  const results = queryProducts(catalog, {
    q: queryInput.value,
    category: categorySelect.value,
    maxPrice,
    inStockOnly: inStockCheckbox.checked,
    flashOnly: collection === 'flash',
    bestSellerOnly: collection === 'best',
    sort: sortSelect.value,
  });

  resultsCountEl.textContent = `Showing ${results.length} of ${catalog.length} products`;

  if (results.length === 0) {
    productsGrid.replaceChildren();
    emptyStateEl.hidden = false;
  } else {
    emptyStateEl.hidden = true;
    productsGrid.replaceChildren(...results.map((p) => createProductCard(p)));
  }

  syncUrlWithFilters();
}

function resetAllFilters() {
  queryInput.value = '';
  categorySelect.value = 'all';
  collectionSelect.value = 'all';
  sortSelect.value = 'featured';
  inStockCheckbox.checked = false;
  maxPriceInput.value = String(catalogMaxPrice);
  applyFilters();
}

function wireEvents() {
  queryInput.addEventListener('input', applyFilters);
  categorySelect.addEventListener('change', applyFilters);
  collectionSelect.addEventListener('change', applyFilters);
  maxPriceInput.addEventListener('input', applyFilters);
  inStockCheckbox.addEventListener('change', applyFilters);
  sortSelect.addEventListener('change', applyFilters);
  resetBtn.addEventListener('click', resetAllFilters);
  emptyResetBtn.addEventListener('click', resetAllFilters);
}

async function bootProductsPage() {
  try {
    catalog = await fetchCatalog();
    initShell(catalog);

    const categories = getCategories(catalog);
    for (const cat of categories) {
      categorySelect.appendChild(el('option', { value: cat, textContent: cat }));
    }

    const highest = catalog.reduce((max, p) => Math.max(max, p.price), 0);
    catalogMaxPrice = Math.max(100, Math.ceil(highest / 50) * 50);
    maxPriceInput.max = String(catalogMaxPrice);
    maxPriceInput.value = String(catalogMaxPrice);

    readStateFromUrl();
    wireEvents();
    applyFilters();
  } catch {
    initShell([]);
    resultsCountEl.textContent = 'Unable to load products.';
    productsGrid.replaceChildren(
      el('p', {
        className: 'page-subtitle',
        textContent: 'Please serve this site over HTTP or GitHub Pages to load the JSON catalog.',
      })
    );
  }
}

bootProductsPage();
