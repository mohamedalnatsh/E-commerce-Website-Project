[العربية](./README.ar.md)

# Exclusive — Front-End Storefront Demo (`E-commerce-Website-Project`)

![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?logo=html5&logoColor=fff)
![CSS3](https://img.shields.io/badge/CSS3-Tokens%20%26%20Logical%20Properties-1572B6?logo=css3&logoColor=fff)
![Vanilla JS](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=000)
![Demo Only](https://img.shields.io/badge/Mode-Portfolio%20Demo-DB4444)

**Live Demo:** [https://mohamedalnatsh.github.io/E-commerce-Website-Project/](https://mohamedalnatsh.github.io/E-commerce-Website-Project/)

**Exclusive** is a front-end e-commerce storefront demo built with plain HTML5, modular CSS3, and vanilla JavaScript ES Modules—with no frameworks, no npm, and no backend. It started as a static multi-page layout whose entry point (`index.html`) was a login wall, and has been rebuilt so visitors land directly on the working storefront while login and registration live on dedicated demo pages.

It is built as a portfolio showcase for freelance clients and technical reviewers to demonstrate client-side catalog querying, stock-aware cart state, promo calculation, accessible UI updates, and practical small-shop workflows (including WhatsApp order formatting) without a server.

---

## Page Map

| Page | Purpose |
| :--- | :--- |
| `index.html` | Storefront home: announcement demo bar, hero showcase, category links, Flash Sales with a midnight countdown, Best Sellers, and Explore Products. |
| `products.html` | Full catalog with query-string state (`?category=`, `?filter=flash\|best`, `?q=`), max-price slider, in-stock filter, sorting, and empty state. |
| `product.html` | Product detail view (`?id=...`) with image preview, color variants, stock-clamped quantity stepper, wishlist toggle, and related items. |
| `cart.html` | Cart table, quantity steppers, **`SAVE10`** promo code (`10%` off subtotal), simulated demo receipt, and an **Order via WhatsApp** message builder. |
| `wishlist.html` | Saved items with remove, Move to Cart, and Move All to Cart actions. |
| `login.html` | Client-side demo sign-in page (separated from the home page) writing session metadata to `localStorage.demoUser`. |
| `sign_up.html` | Client-side demo registration page with matching validation rules. |
| `account.html` | Demo profile view displaying the active `demoUser` session, order history from `store_v1`, and Sign Out. |
| `contact.html` | Client-side contact form storing demo inquiries locally in the browser, alongside Gaza demo contact info. |
| `about.html` | Honest project summary explaining what was built, the front-end stack, and the demo scope. |

---

## Working Features

- **Storefront-First Navigation:** Visitors open directly onto products (`index.html`), while every page header carries visible **Login** and **Sign Up** buttons—and the mobile drawer places those same two links right at the top—alongside live **Wishlist** and **Cart** count badges.
- **Live Search with Dropdown:** Typing in the header search bar queries `data/products.json` and shows matching product thumbnails and prices in a dropdown; submitting routes to `products.html?q=...`.
- **Stock-Aware Cart & Wishlist (`localStorage`):** Items, variants, quantities, saved wishlist IDs, and placed demo orders persist under `store_v1` with cross-tab sync and a `QuotaExceededError` guard. Quantities cannot exceed available product stock.
- **Promo Code (`SAVE10`):** Applying `SAVE10` in `cart.html` deducts **10%** from the subtotal and displays an explicit discount line on both the summary and the generated receipt.
- **WhatsApp Order Builder:** Generates a pre-formatted `wa.me` link containing the itemized cart, promo discount, total, and optional customer details using the placeholder constant `WHATSAPP_DEMO_NUMBER`.
- **Demo Auth Flow (`login`, `sign_up`, `account`):** Validates email, display name, and password length strictly on the client and sets a local session flag under `demoUser`.
- **Safe DOM Updates & Logical CSS:** All data-driven text uses `createElement` and `textContent` (never `innerHTML`), and stylesheets use CSS logical properties (`inline-start` / `inline-end`) for clean RTL mirroring later.

---

## Running Locally

Because the storefront uses native ES Modules (`<script type="module">`) and fetches `./data/products.json`, opening `index.html` directly over `file://` is blocked by browser CORS rules. Serve the repository over HTTP:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000/](http://localhost:8000/) in your browser.

---

## Project Structure

```text
.
├── index.html                  # Storefront home page (announcement bar, hero, flash sales, best sellers)
├── products.html               # Filterable and sortable product catalog
├── product.html                # Dynamic product detail page (?id=...)
├── cart.html                   # Shopping cart, SAVE10 promo, demo receipt, and WhatsApp order link
├── wishlist.html               # Saved wishlist items with Move to Cart controls
├── login.html                  # Client-side demo sign-in page
├── sign_up.html                # Client-side demo registration page
├── account.html                # Demo user profile and local order history
├── about.html                  # Honest overview of the portfolio demo and stack
├── contact.html                # Local-only demo contact form
├── css/
│   ├── tokens.css              # Design tokens: colors, spacing, radii, typography, shadows
│   ├── shared.css              # Reset, announcement bar, header, nav, footer, cards, badges, toasts
│   ├── pages.css               # Styles for catalog, product detail, cart, wishlist, and contact/about
│   └── auth.css                # Styles for login, sign_up, and account pages
├── data/
│   └── products.json           # Static JSON product catalog
├── images/                     # Product photos and showcase assets referenced via ./images/
└── js/
    ├── store.js                # localStorage persistence (store_v1), quota guard, WHATSAPP_DEMO_NUMBER
    ├── catalog.js              # Loads data/products.json and runs filter/sort queries
    ├── ui-shell.js             # Shared header badges, live search dropdown, product cards, toasts
    └── pages/
        ├── home.js             # Renders home grids and runs the midnight flash-sale countdown
        ├── products.js         # Syncs URL query params, filters, range slider, and sorting
        ├── product-detail.js   # Loads ?id= product, variant picker, stock-clamped stepper, related items
        ├── cart.js             # Cart table, SAVE10 promo math, demo receipts, and wa.me URL builder
        ├── wishlist.js         # Renders saved wishlist and Move / Move All to Cart actions
        ├── auth.js             # Shared client-side validation and demoUser session handler
        └── account.js          # Displays demoUser session, store_v1 order history, and Sign Out
```

---

## Honesty & Demo-Scope Notes

- **Demo Data & Zero Payments:** The announcement bar and footer clearly mark the site as a **Portfolio Demo**. No real money is charged, no inventory is reserved on a server, and no shipments are dispatched.
- **No Real Authentication:** `login.html` and `sign_up.html` make zero network calls; passwords are checked for length/match on the client and are never saved in `localStorage`.
- **Placeholder WhatsApp Number:** `WHATSAPP_DEMO_NUMBER` in `js/store.js` is set to `'0000000000'` as an explicit placeholder so demo clicks never message a real person or business.
- **Local Contact Messages:** Submitting `contact.html` saves a preview entry locally in browser storage (`store_v1_contact_messages`) without sending an email or API request.
