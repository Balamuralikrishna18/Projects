const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');
const seedData = require('./seeds');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes Hook
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/payments', require('./routes/payments'));

app.get('/', (req, res) => {
  res.json({
    message: 'Premium E-Commerce API Running',
    databaseMode: db.isLocal() ? 'Local JSON DB' : 'MongoDB'
  });
});

const PORT = process.env.PORT || 5000;

// Start Server after Database Initialization
const startServer = async () => {
  // Connect DB (handles MongoDB vs Local JSON fallback internally)
  await db.connect(process.env.MONGO_URI);

  // Seed Data (if database collections are empty)
  await seedData(db);

  app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`🚀 Server successfully launched on port ${PORT}`);
    console.log(`🌐 Mode: ${db.isLocal() ? 'LOCAL JSON FALLBACK' : 'MONGODB DATABASE'}`);
    console.log(`🔐 JWT Auth & Mock / Stripe Gateways Enabled`);
    console.log(`==================================================`);
  });
};

startServer().catch(err => {
  console.error('❌ Failed to start the server:', err);
});
