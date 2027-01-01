# Exclusive | E-Commerce Interface

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![Font Awesome](https://img.shields.io/badge/Font%20Awesome-528DD7?style=flat-square&logo=fontawesome&logoColor=white) ![Live Demo](https://img.shields.io/badge/Live%20Demo-2F855A?style=flat-square&logo=githubpages&logoColor=white)

🌐 [العربية](README.ar.md)

A multi-page e-commerce interface: login, a home page with flash sales and categories, plus cart, wishlist, account, about and contact pages.

**[Open the live demo](https://mohamedalnatsh.github.io/E-commerce-Website-Project/)**

---

## Overview

A complete storefront UI built with plain HTML and CSS. The pages cover the whole shopping journey a customer sees: sign in, browse the home page with its voucher banner, flash sales and category list, then cart, wishlist, account, about and contact. It is a front-end study: the pages are linked together and styled, but nothing is wired to a cart or a backend.

## Features

- **Home page** (`home.html`), hero voucher banner, flash sales grid with countdowns and ratings, a browse-by-category row and a product strip.
- **Authentication pages**, `index.html` (log in) and `sign_up.html` (create an account).
- **Shopping pages**, `cart.html`, `wishlist.html` and `account.html`.
- **Information pages**, `about.html` and `contact.html`, with the contact form layout.
- **Per-page stylesheets**, `constant.css` and `footer.css` for the shared shell, one file per page for the rest.
- **Screenshots included** in `screen_shouts/` for every page.

## Tech Stack

| Area | Stack |
| :--- | :--- |
| Markup | HTML5 |
| Styling | CSS3 |
| Icons | Font Awesome 6, Remix Icon |
| Hosting | GitHub Pages |

## Screenshots

| Login | Home |
| :---: | :---: |
| ![Login](screen_shouts/login.png) | ![Home](screen_shouts/home.png) |

| About | Contact |
| :---: | :---: |
| ![About](screen_shouts/about.png) | ![Contact](screen_shouts/contact.png) |

## Getting Started

No build step and no dependencies. Clone the repository:

```bash
git clone https://github.com/mohamedalnatsh/E-commerce-Website-Project.git
cd E-commerce-Website-Project
```

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Notes

The storefront starts at `index.html` (the login page); the main shop page is `home.html`. There is no JavaScript or backend yet, so the cart and wishlist are layout only.

## Project Structure

```text
E-commerce-Website-Project/
├── index.html          # log in
├── sign_up.html
├── home.html           # flash sales, categories, products
├── cart.html
├── wishlist.html
├── account.html
├── about.html
├── contact.html
├── css/                # constant, footer, home, about, account, contact, sign_up
├── images/             # product and banner images
└── screen_shouts/      # page screenshots
```

## Author

**Mohamed Abdalnabi (AL-Natsha)**, front-end and software developer.

- GitHub: [@mohamedalnatsh](https://github.com/mohamedalnatsh)
- Portfolio: [mohamedalnatsh.github.io/portfolio](https://mohamedalnatsh.github.io/portfolio/)
- Email: [mohamed.alnatsh@gmail.com](mailto:mohamed.alnatsh@gmail.com)

## License

No license file is included in this repository. Ask the author before reusing the code.
