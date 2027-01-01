[العربية](./README.ar.md)

# Exclusive — Front-End Storefront Portfolio Demo

An interactive, zero-dependency e-commerce storefront built with plain **HTML5**, **CSS3** and **vanilla JavaScript ES Modules**, ready for GitHub Pages.

> **Portfolio demo notice:** this is a front-end showcase only. No real payments, accounts or shipments are processed, and every piece of data lives in your own browser.

---

## Pages

- `index.html` — home: announcement bar, live search, category browse, Flash Sales with a countdown to midnight, Best Sellers and Explore Products.
- `products.html` — full catalogue with URL state (`?category=`, `?filter=flash|best`, `?q=`), a maximum price filter, an in-stock filter and sorting.
- `product.html` — product detail (`?id=...`) with a gallery, colour variants, a quantity stepper clamped to the stock, a wishlist toggle and related products.
- `cart.html` — cart table, quantity controls, the **`SAVE10`** promo code (10% off the subtotal), a simulated order receipt and an **Order via WhatsApp** message builder.
- `wishlist.html` — saved products with one-click Move to Cart and Move All to Cart.
- `login.html`, `sign_up.html`, `account.html` — client-side demo session (`localStorage.demoUser`) and the saved demo order history.
- `about.html`, `contact.html` — what this demo is, and a contact form that stores its message locally instead of sending it anywhere.

## Running it

ES modules and `fetch('./data/products.json')` do not work over `file://`, so serve the folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. No dependencies, no build step.

## Project structure

```text
.
├── index.html, products.html, product.html, cart.html, wishlist.html
├── login.html, sign_up.html, account.html, about.html, contact.html
├── css/
│   ├── tokens.css      design tokens
│   ├── shared.css      reset, header, footer, buttons, cards, forms
│   ├── pages.css       catalogue, product, cart and wishlist
│   └── auth.css        login, sign up and account
├── data/products.json  12 demo products
├── images/             product photography
└── js/
    ├── store.js        cart, wishlist, orders and demo user in localStorage
    ├── catalog.js      loads and queries data/products.json
    ├── ui-shell.js     header badges, search, toasts, money formatting
    └── pages/          home, products, product-detail, cart, wishlist, auth, account
```

## How the demo behaves

- **State:** everything is kept in `localStorage` under `store_v1` — cart, wishlist, orders and the demo user. Clearing site data resets the shop.
- **Stock:** quantities are clamped to the product's stock, and a product that runs out shows as unavailable rather than going negative.
- **Promo code:** `SAVE10` takes 10% off the subtotal and appears as its own line in the totals.
- **WhatsApp checkout:** the order button builds a `wa.me` link from `WHATSAPP_DEMO_NUMBER` in `js/store.js`. That value is a **placeholder, not a real phone number** — replace it with your own number before using this anywhere real.
- **Sign in:** the demo session is cosmetic. No password is checked, stored or sent, and no account exists anywhere.

## Limits

- No backend, no payment, no real accounts, no email and no shipping.
- Product data is a static JSON file, so "stock" only changes in your browser.
- Product photos come from the original course project and are used as placeholders.

## License

Personal portfolio project. Ask before reusing the name or the branding.
