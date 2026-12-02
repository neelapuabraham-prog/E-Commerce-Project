require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { seedIfEmpty } = require('../database/seedData');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const promoRoutes = require('./routes/promoRoutes');
const newsletterRoutes = require('./routes/newsletterRoutes');
const blogRoutes = require('./routes/blogRoutes');
const impactRoutes = require('./routes/impactRoutes');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'e_commerce_project-ecocart', timestamp: new Date().toISOString() });
});

app.use('/api/impact', impactRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/promos', promoRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/blog', blogRoutes);

const frontendDir = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendDir));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found.' });
  }
  return res.sendFile(path.join(frontendDir, 'index.html'));
});

async function start() {
  try {
    await connectDB();
    if (process.env.AUTO_SEED !== 'false') {
      await seedIfEmpty();
    }
    app.listen(PORT, () => {
      console.log(`EcoCart (e_commerce_project) running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start EcoCart server:', err.message);
    process.exit(1);
  }
}

start();
