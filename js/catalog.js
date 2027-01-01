let cachedProducts = null;

export async function fetchCatalog() {
  if (cachedProducts) {
    return cachedProducts;
  }

  const response = await fetch('./data/products.json');
  if (!response.ok) {
    throw new Error(`Failed to load catalog (${response.status})`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Invalid product catalog format.');
  }

  cachedProducts = data;
  return cachedProducts;
}

export function getCategories(products) {
  const set = new Set();
  for (const p of products) {
    if (typeof p.category === 'string' && p.category.trim()) {
      set.add(p.category.trim());
    }
  }
  return Array.from(set);
}

export function getProductById(products, id) {
  return products.find((p) => p.id === id) || null;
}

export function queryProducts(
  products,
  {
    q = '',
    category = 'all',
    maxPrice = null,
    inStockOnly = false,
    flashOnly = false,
    bestSellerOnly = false,
    sort = 'featured',
  } = {}
) {
  const needle = String(q || '').trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (category && category !== 'all' && product.category !== category) {
      return false;
    }

    if (flashOnly && !product.isFlashSale) {
      return false;
    }

    if (bestSellerOnly && !product.isBestSeller) {
      return false;
    }

    if (inStockOnly && product.stock <= 0) {
      return false;
    }

    if (typeof maxPrice === 'number' && Number.isFinite(maxPrice) && product.price > maxPrice) {
      return false;
    }

    if (needle) {
      const hay = `${product.title} ${product.category} ${product.description}`.toLowerCase();
      if (!hay.includes(needle)) {
        return false;
      }
    }

    return true;
  });

  const sorted = filtered.slice();
  if (sort === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    sorted.sort((a, b) => b.rating - a.rating);
  }

  return sorted;
}

export function getRelatedProducts(products, targetProduct, limit = 4) {
  if (!targetProduct) return [];
  const sameCategory = products.filter(
    (p) => p.id !== targetProduct.id && p.category === targetProduct.category
  );
  const others = products.filter(
    (p) => p.id !== targetProduct.id && p.category !== targetProduct.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}
