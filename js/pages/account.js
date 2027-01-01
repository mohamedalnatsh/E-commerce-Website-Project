import { fetchCatalog } from '../catalog.js';
import { getOrders, onStoreChange } from '../store.js';
import { el, formatMoney, initShell, showToast } from '../ui-shell.js';
import { DEMO_USER_KEY, loadDemoUser } from './auth.js';

const guestStateEl = document.getElementById('account-guest-state');
const profileViewEl = document.getElementById('account-profile-view');
const userNameEl = document.getElementById('account-user-name');
const userEmailEl = document.getElementById('account-user-email');
const signedInAtEl = document.getElementById('account-signed-in-at');
const signOutBtn = document.getElementById('sign-out-btn');
const ordersCountEl = document.getElementById('account-orders-count');
const ordersListEl = document.getElementById('account-orders-list');

function renderOrderHistory() {
  const orders = getOrders();
  ordersCountEl.textContent = orders.length === 1 ? '1 demo order' : `${orders.length} demo orders`;

  if (orders.length === 0) {
    ordersListEl.replaceChildren(
      el(
        'div',
        { className: 'account-guest-card' },
        el('p', { textContent: 'No demo orders placed yet. Add items to your cart to test checkout.' }),
        el('a', { href: './products.html', className: 'btn btn-primary btn-sm', textContent: 'Browse Shop' })
      )
    );
    return;
  }

  const cards = orders.map((order) => {
    const itemNodes = order.items.map((item) =>
      el('li', {
        textContent: `${item.title}${item.variant ? ` (${item.variant})` : ''} ×${item.qty} — ${formatMoney(item.lineTotal)}`,
      })
    );

    return el(
      'article',
      { className: 'order-history-card' },
      el(
        'div',
        { className: 'order-card-top' },
        el('strong', { textContent: `Order ${order.id}` }),
        el('span', { className: 'account-meta', textContent: new Date(order.createdAt).toLocaleString() })
      ),
      el('ul', { className: 'order-items-ul' }, itemNodes),
      el(
        'div',
        { className: 'order-card-bottom' },
        el('span', {
          className: 'account-meta',
          textContent: `Customer: ${order.customerName || 'Demo Guest'} • ${order.customerCity || 'Gaza, Palestine'}`,
        }),
        el('strong', {
          textContent:
            order.discount > 0
              ? `Total: ${formatMoney(order.total)} (SAVE10 applied)`
              : `Total: ${formatMoney(order.total)}`,
        })
      )
    );
  });

  ordersListEl.replaceChildren(...cards);
}

function renderAccount() {
  const user = loadDemoUser();
  if (!user) {
    profileViewEl.hidden = true;
    guestStateEl.hidden = false;
    return;
  }

  guestStateEl.hidden = true;
  profileViewEl.hidden = false;

  userNameEl.textContent = user.name;
  userEmailEl.textContent = user.email;
  signedInAtEl.textContent = `Session started: ${new Date(user.signedInAt).toLocaleString()}`;

  renderOrderHistory();
}

function wireEvents() {
  signOutBtn.addEventListener('click', () => {
    try {
      localStorage.removeItem(DEMO_USER_KEY);
    } catch {
      // Ignore storage errors on sign out
    }
    showToast('Signed out of demo session.', 'success');
    renderAccount();
  });

  onStoreChange(() => {
    if (loadDemoUser()) {
      renderOrderHistory();
    }
  });
}

function bootAccountPage() {
  fetchCatalog().then(initShell).catch(() => initShell([]));
  wireEvents();
  renderAccount();
}

bootAccountPage();
