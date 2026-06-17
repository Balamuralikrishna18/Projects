const bcrypt = require('bcryptjs');

const products = [
  {
    name: 'AeroSound Pro Headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
    description: 'Immersive noise-cancelling wireless headphones with 40-hour battery life, spatial audio, and ultra-comfortable memory foam earcups.',
    category: 'Electronics',
    price: 299.99,
    countInStock: 15,
    rating: 4.8,
    numReviews: 24,
  },
  {
    name: 'Chronos Smart Watch Edition',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
    description: 'Sleek smart wearable featuring dynamic health tracking, always-on AMOLED display, built-in GPS, and premium titanium alloy chassis.',
    category: 'Wearables',
    price: 199.99,
    countInStock: 8,
    rating: 4.6,
    numReviews: 18,
  },
  {
    name: 'Lumina Ergonomic Keypad',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=60',
    description: 'Custom mechanical keyboard with quiet linear switches, wireless dual-mode connectivity, and dynamic per-key RGB backlighting.',
    category: 'Accessories',
    price: 129.99,
    countInStock: 20,
    rating: 4.7,
    numReviews: 32,
  },
  {
    name: 'Apex Wireless Charging Desk Mat',
    image: 'https://images.unsplash.com/photo-1616410011236-7a42121da981?w=800&auto=format&fit=crop&q=60',
    description: 'Premium vegan leather desk pad with an integrated 15W wireless charger for your smartphone and wireless earbuds.',
    category: 'Accessories',
    price: 59.99,
    countInStock: 25,
    rating: 4.5,
    numReviews: 14,
  },
  {
    name: 'Spectra Smart Ambient Light',
    image: 'https://images.unsplash.com/photo-1565814636199-ae8133055c1c?w=800&auto=format&fit=crop&q=60',
    description: 'Modern dynamic lightbar with voice control integration, 16 million colors, and sync-to-sound audio reactive modes.',
    category: 'Home Goods',
    price: 79.99,
    countInStock: 12,
    rating: 4.4,
    numReviews: 10,
  },
  {
    name: 'Nomad Carbon Fiber Water Bottle',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=60',
    description: 'Ultra-lightweight insulated water bottle engineered with aerospace carbon fiber. Keeps beverages cold for 36 hours.',
    category: 'Lifestyle',
    price: 49.99,
    countInStock: 0, // Out of stock to test UI
    rating: 4.3,
    numReviews: 8,
  },
  {
    name: 'Iris 4K Ultra-Wide Webcam',
    image: 'https://images.unsplash.com/photo-1600541519468-4a74a6a48580?w=800&auto=format&fit=crop&q=60',
    description: 'Professional streaming camera with 4K resolution, dual stereo microphones, low-light correction, and privacy shutter.',
    category: 'Electronics',
    price: 149.99,
    countInStock: 7,
    rating: 4.7,
    numReviews: 15,
  },
  {
    name: 'Vortex Portable SSD 2TB',
    image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60',
    description: 'Pocket-sized external solid state drive with blazing fast read speeds up to 2000MB/s and rugged water/dust resistant shield.',
    category: 'Electronics',
    price: 179.99,
    countInStock: 18,
    rating: 4.9,
    numReviews: 29,
  },
  {
    name: 'Zenith Active Earbuds',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=60',
    description: 'Ultra-compact wireless earbuds with hybrid active noise cancellation, IPX7 water resistance, and 30-hour playback.',
    category: 'Electronics',
    price: 159.99,
    countInStock: 12,
    rating: 4.7,
    numReviews: 19,
  },
  {
    name: 'Aura Glass Smart Humidifier',
    image: 'https://images.unsplash.com/photo-1602928321679-560bb453f190?w=800&auto=format&fit=crop&q=60',
    description: 'Elegant hand-blown glass ultrasonic humidifier featuring warm ambient lighting, whisper-quiet operation, and essential oil diffuser.',
    category: 'Home Goods',
    price: 89.99,
    countInStock: 10,
    rating: 4.6,
    numReviews: 11,
  },
  {
    name: 'Horizon Leather Travel Backpack',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=60',
    description: 'Sleek, weatherproof full-grain leather backpack featuring dedicated 16-inch laptop compartment, hidden passport pocket, and luggage strap.',
    category: 'Lifestyle',
    price: 249.99,
    countInStock: 6,
    rating: 4.8,
    numReviews: 22,
  },
  {
    name: 'Vapor RGB Gaming Mouse',
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=60',
    description: 'Ultra-lightweight honeycomb gaming mouse with 26K DPI optical sensor, frictionless PTFE feet, and lag-free wireless connection.',
    category: 'Accessories',
    price: 74.99,
    countInStock: 15,
    rating: 4.5,
    numReviews: 8,
  },
  {
    name: 'Solas Minimalist Desk Lamp',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=60',
    description: 'Architect-style brass desk lamp with step-less touch dimming, adjustable color temperature, and integrated USB-C fast charging port.',
    category: 'Home Goods',
    price: 119.99,
    countInStock: 14,
    rating: 4.7,
    numReviews: 13,
  }
];

async function seedData(db) {
  try {
    // Check if database is empty
    const productCount = await db.Product.countDocuments();
    const userCount = await db.User.countDocuments();

    if (productCount > 0 && userCount > 0) {
      console.log('🌱 Database already populated. Skipping seed.');
      return;
    }

    console.log('🌱 Seeding database...');

    // Clear existing collections if they exist (only if it's a seed execution and db is partially empty)
    if (db.isLocal()) {
      // In local mode, we just clear and write
      console.log('🌱 Seeding Local JSON DB...');
    }

    // Hash passwords
    const salt = bcrypt.genSaltSync(10);
    const adminPassword = bcrypt.hashSync('admin123', salt);
    const userPassword = bcrypt.hashSync('user123', salt);

    // Create default users if they do not exist
    const adminExists = await db.User.findOne({ email: 'admin@shop.com' });
    if (!adminExists) {
      await db.User.create({
        name: 'Admin User',
        email: 'admin@shop.com',
        password: adminPassword,
        isAdmin: true,
      });
      console.log('👤 Admin seeded: admin@shop.com / admin123');
    }

    const userExists = await db.User.findOne({ email: 'user@shop.com' });
    if (!userExists) {
      await db.User.create({
        name: 'Jane Doe',
        email: 'user@shop.com',
        password: userPassword,
        isAdmin: false,
      });
      console.log('👤 Standard user seeded: user@shop.com / user123');
    }

    // Create products if none exist
    if (productCount === 0) {
      for (const p of products) {
        await db.Product.create(p);
      }
      console.log(`📦 Seeded ${products.length} products successfully!`);
    }
  } catch (error) {
    console.error(`❌ Error seeding database: ${error.message}`);
  }
}

module.exports = seedData;
