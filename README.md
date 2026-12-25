# Aviation Marketplace

A demo online shop for aviation parts, from filters and wheels to engines and whole aircraft. It is a **learning project** written in plain JavaScript, without a framework.

**Live demo:** <https://sergeymoryakov.github.io/ecommerce-avia/>

![Shop on a desktop screen: product cards on the left, cart and order history on the right](screenshots/shop-desktop.jpg)

<img src="screenshots/shop-phone.jpg" alt="Shop on a phone: cart on top, products below" width="260" />

> All people, companies, products and prices are fictitious. Nothing is for sale, and no real order or payment is made.

## What you can do

- **Browse** 35 products and open a product card with condition, certification and availability.
- **Fill a cart**, change quantities and see the total with a 3 % handling fee.
- **Check out**: choose a payment method, place an order and find it in the order history.
- **Edit the products** on the [admin page](https://sergeymoryakov.github.io/ecommerce-avia/admin.html): change, clone, delete, export as JSON, reset.
- **Use it your way**: on a phone or desktop, with a mouse, touch or only the keyboard.

There is no server. Your cart, orders and product edits are saved only in your own browser (`localStorage`). "Reset demo data" in the welcome message clears them.

## How it is built

- HTML, CSS and plain JavaScript (ES modules), split into controller and views
- [Vite](https://vite.dev/) for local development and the build; no other dependencies
- Product data in JSON files, hosted on GitHub Pages

How the parts work together: [ARCHITECTURE.md](ARCHITECTURE.md).

## Run it on your computer

You need [Node.js](https://nodejs.org/) 22.12 or newer.

```bash
git clone https://github.com/sergeymoryakov/ecommerce-avia.git
cd ecommerce-avia
npm install      # download Vite (once)
npm run dev      # start the shop at http://localhost:5173
```

`npm run build` creates the finished site, and `npm run preview` shows that build locally.

## History

The first version (2023) used Parcel and Google Firebase, with a separate admin project. In December 2026, in cooperation with [Claude](https://claude.com/claude-code), it was rebuilt with Vite, without a backend, and with the admin page included.

## License

[MIT](LICENSE.md)

## Contact

Sergey Moryakov: [GitHub](https://github.com/sergeymoryakov) · [LinkedIn](https://www.linkedin.com/in/sergey-moryakov/) · [seppo.digital@gmail.com](mailto:seppo.digital@gmail.com)
