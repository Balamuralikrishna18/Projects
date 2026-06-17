const express = require('express');
const router = express.Router();
const db = require('../db');
const { protect, admin } = require('../middleware/auth');

// @desc    Get all products (with search & filters)
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { keyword, category, priceMax, sort } = req.query;

    if (db.isLocal()) {
      // JSON DB Filtering in JS
      let productsList = await db.Product.find({});
      
      // Keyword search
      if (keyword) {
        const term = keyword.toLowerCase();
        productsList = productsList.filter(
          (p) =>
            p.name.toLowerCase().includes(term) ||
            p.description.toLowerCase().includes(term)
        );
      }

      // Category filter
      if (category && category !== 'All') {
        productsList = productsList.filter(
          (p) => p.category.toLowerCase() === category.toLowerCase()
        );
      }

      // Max price filter
      if (priceMax) {
        productsList = productsList.filter((p) => p.price <= Number(priceMax));
      }

      // Sorting
      if (sort === 'price-asc') {
        productsList.sort((a, b) => a.price - b.price);
      } else if (sort === 'price-desc') {
        productsList.sort((a, b) => b.price - a.price);
      } else if (sort === 'rating-desc') {
        productsList.sort((a, b) => b.rating - a.rating);
      } else {
        // Default: newest or default list order
        productsList.reverse();
      }

      return res.json(productsList);
    } else {
      // MongoDB Mongoose query
      let query = {};

      if (keyword) {
        query.$or = [
          { name: { $regex: keyword, $options: 'i' } },
          { description: { $regex: keyword, $options: 'i' } },
        ];
      }

      if (category && category !== 'All') {
        query.category = { $regex: `^${category}$`, $options: 'i' };
      }

      if (priceMax) {
        query.price = { $lte: Number(priceMax) };
      }

      let mQuery = db.Product.find(query);

      // Sorting
      if (sort === 'price-asc') {
        mQuery = mQuery.sort({ price: 1 });
      } else if (sort === 'price-desc') {
        mQuery = mQuery.sort({ price: -1 });
      } else if (sort === 'rating-desc') {
        mQuery = mQuery.sort({ rating: -1 });
      } else {
        mQuery = mQuery.sort({ createdAt: -1 });
      }

      const products = await mQuery;
      res.json(products);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await db.Product.findById(req.params.id);

    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a product (Admin only)
// @route   POST /api/products
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  const { name, price, image, description, category, countInStock } = req.body;

  try {
    const product = await db.Product.create({
      name: name || 'Sample Product Name',
      price: Number(price) || 0,
      image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
      description: description || 'Sample product description text.',
      category: category || 'Sample Category',
      countInStock: Number(countInStock) || 0,
      rating: 5,
      numReviews: 0,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Update a product (Admin only)
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  const { name, price, image, description, category, countInStock } = req.body;

  try {
    const product = await db.Product.findById(req.params.id);

    if (product) {
      const updatedProduct = await db.Product.findByIdAndUpdate(
        req.params.id,
        {
          name: name || product.name,
          price: price !== undefined ? Number(price) : product.price,
          image: image || product.image,
          description: description || product.description,
          category: category || product.category,
          countInStock: countInStock !== undefined ? Number(countInStock) : product.countInStock,
        },
        { new: true }
      );

      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Delete a product (Admin only)
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const product = await db.Product.findById(req.params.id);

    if (product) {
      await db.Product.findByIdAndDelete(req.params.id);
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
