# EcoCart (`e_commerce_project`)

Fullstack Sustainable & Eco-Friendly Shopping Website built with **HTML/CSS/JavaScript**, **Node.js + Express**, and **MongoDB (Mongoose)**.

## Folder Structure

```text
e_commerce_project/
├── .env / .env.example / .gitignore / package.json
├── backend/
│   ├── server.js               # Express entry point & static frontend host
│   ├── config/db.js            # MongoDB connection helper
│   ├── middleware/auth.js      # JWT authentication middleware
│   ├── models/                 # Mongoose schemas (Product, User, Order, Review, BlogPost, PromoCode, Newsletter)
│   └── routes/                 # Modular REST API routes
├── database/
│   └── seedData.js             # MongoDB seed script (products, promos, blog posts, reviews, demo user)
└── frontend/
    ├── index.html              # Storefront markup & modals
    ├── css/styles.css          # Responsive botanical theme styling
    └── js/
        ├── api.js              # Frontend REST API client
        └── app.js              # Storefront UI state, filters, cart, checkout & account logic
```

## How to Run

1. Start MongoDB:
   ```bash
   mongod --dbpath ~/.local/mongodb-data --port 27017
   ```
2. Install dependencies & seed MongoDB:
   ```bash
   npm install
   npm run seed
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open `http://localhost:5001` in your browser.
   * **Demo Customer**: `demo@ecocart.eco` / `EcoPass123!`
