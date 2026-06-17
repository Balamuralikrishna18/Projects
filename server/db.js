const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const LOCAL_DB_PATH = path.join(__dirname, 'local_db.json');

// Global flag to track which database is active
let isLocalDB = false;

// Local JSON DB Engine Class
class LocalJSONDB {
  constructor() {
    this.path = LOCAL_DB_PATH;
    if (!fs.existsSync(this.path)) {
      this.write({ users: [], products: [], orders: [] });
    }
  }

  read() {
    try {
      const data = fs.readFileSync(this.path, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      return { users: [], products: [], orders: [] };
    }
  }

  write(data) {
    fs.writeFileSync(this.path, JSON.stringify(data, null, 2), 'utf8');
  }

  getCollection(name) {
    const data = this.read();
    return data[name] || [];
  }

  saveCollection(name, collection) {
    const data = this.read();
    data[name] = collection;
    this.write(data);
  }
}

const localDB = new LocalJSONDB();

// Mock Mongoose Query Chain for fallback compatibility
class QueryChain {
  constructor(data) {
    this._data = data;
  }
  select(fields) {
    // Basic field filtering if string is provided
    if (typeof fields === 'string') {
      const fieldList = fields.split(' ').map(f => f.trim());
      if (Array.isArray(this._data)) {
        this._data = this._data.map(item => {
          const newItem = {};
          fieldList.forEach(f => {
            if (f.startsWith('-')) {
              const cleanF = f.substring(1);
              // Exclude field
              // Just a basic implementation
            } else {
              newItem[f] = item[f];
            }
          });
          return newItem;
        });
      }
    }
    return this;
  }
  async exec() {
    return this._data;
  }
  then(resolve, reject) {
    return Promise.resolve(this._data).then(resolve, reject);
  }
}

// Local Database Model Interface
class LocalModel {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  _generateId() {
    return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
  }

  find(query = {}) {
    let items = localDB.getCollection(this.collectionName);
    // Apply basic query filters
    if (Object.keys(query).length > 0) {
      items = items.filter(item => {
        for (let key in query) {
          if (query[key] && typeof query[key] === 'object' && query[key].$regex) {
            const regex = new RegExp(query[key].$regex, query[key].$options || 'i');
            if (!regex.test(item[key])) return false;
          } else if (item[key] !== query[key]) {
            return false;
          }
        }
        return true;
      });
    }
    return new QueryChain(items);
  }

  findOne(query = {}) {
    const items = localDB.getCollection(this.collectionName);
    const found = items.find(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
    return found || null;
  }

  findById(id) {
    const items = localDB.getCollection(this.collectionName);
    const found = items.find(item => item._id === id || item.id === id);
    return found || null;
  }

  create(doc) {
    const items = localDB.getCollection(this.collectionName);
    const newDoc = {
      _id: this._generateId(),
      createdAt: new Date().toISOString(),
      ...doc
    };
    items.push(newDoc);
    localDB.saveCollection(this.collectionName, items);
    return newDoc;
  }

  findByIdAndUpdate(id, update, options = { new: true }) {
    const items = localDB.getCollection(this.collectionName);
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;

    // Apply update (handle Mongoose style or flat)
    const current = items[index];
    const updated = {
      ...current,
      ...(update.$set || update),
      updatedAt: new Date().toISOString()
    };
    items[index] = updated;
    localDB.saveCollection(this.collectionName, items);
    return updated;
  }

  findByIdAndDelete(id) {
    const items = localDB.getCollection(this.collectionName);
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;
    const deleted = items.splice(index, 1)[0];
    localDB.saveCollection(this.collectionName, items);
    return deleted;
  }

  countDocuments(query = {}) {
    const items = this.find(query)._data;
    return items.length;
  }
}

// Setup real Mongoose Schemas & Models
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, required: true, default: false },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  countInStock: { type: Number, required: true, default: 0 },
  rating: { type: Number, required: true, default: 0 },
  numReviews: { type: Number, required: true, default: 0 },
}, { timestamps: true });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItems: [
    {
      name: { type: String, required: true },
      qty: { type: Number, required: true },
      image: { type: String, required: true },
      price: { type: Number, required: true },
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    }
  ],
  shippingAddress: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
  },
  paymentMethod: { type: String, required: true },
  paymentResult: {
    id: { type: String },
    status: { type: String },
    update_time: { type: String },
    email_address: { type: String },
  },
  itemsPrice: { type: Number, required: true, default: 0.0 },
  shippingPrice: { type: Number, required: true, default: 0.0 },
  taxPrice: { type: Number, required: true, default: 0.0 },
  totalPrice: { type: Number, required: true, default: 0.0 },
  isPaid: { type: Boolean, required: true, default: false },
  paidAt: { type: Date },
  isDelivered: { type: Boolean, required: true, default: false },
  deliveredAt: { type: Date },
}, { timestamps: true });

const MongoUser = mongoose.model('User', userSchema);
const MongoProduct = mongoose.model('Product', productSchema);
const MongoOrder = mongoose.model('Order', orderSchema);

// Exportable models object
const db = {
  User: null,
  Product: null,
  Order: null,
  isLocal: () => isLocalDB,
  connect: async (mongoUri) => {
    if (!mongoUri || mongoUri.includes('your_mongodb_uri')) {
      console.log('⚠️ MONGO_URI is missing or placeholder. Running on Local JSON DB engine.');
      setupLocalDB();
      return false;
    }

    try {
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 2000, // 2-second timeout
      });
      console.log('🚀 MongoDB Connected Successfully!');
      db.User = MongoUser;
      db.Product = MongoProduct;
      db.Order = MongoOrder;
      isLocalDB = false;
      return true;
    } catch (err) {
      console.log(`⚠️ MongoDB connection error: ${err.message}`);
      console.log('⚡ Falling back to Local JSON DB engine (local_db.json)...');
      setupLocalDB();
      return false;
    }
  }
};

function setupLocalDB() {
  db.User = new LocalModel('users');
  db.Product = new LocalModel('products');
  db.Order = new LocalModel('orders');
  isLocalDB = true;
}

module.exports = db;
