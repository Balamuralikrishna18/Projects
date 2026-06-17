const express = require('express');
const router = express.Router();
const db = require('../db');
const { protect, admin } = require('../middleware/auth');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
router.post('/', protect, async (req, res) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  } = req.body;

  try {
    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    // Create the order
    const order = await db.Order.create({
      user: req.user._id || req.user.id,
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      isPaid: false, // will be set to true if checkout completes
      isDelivered: false,
    });

    // Decrement products stock
    for (const item of orderItems) {
      const product = await db.Product.findById(item.product);
      if (product) {
        const newStock = Math.max(0, product.countInStock - item.qty);
        await db.Product.findByIdAndUpdate(item.product, {
          countInStock: newStock
        });
      }
    }

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
router.get('/myorders', protect, async (req, res) => {
  try {
    const orders = await db.Order.find({ user: req.user._id || req.user.id });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
  try {
    let ordersList = await db.Order.find({});
    
    // In Mongoose, we usually populate the user's name/email.
    // In LocalDB, we can manually bind the user name/email if desired.
    if (db.isLocal()) {
      const usersList = await db.User.find({});
      ordersList = ordersList.map(order => {
        const matchingUser = usersList.find(u => u._id === order.user || u.id === order.user);
        return {
          ...order,
          user: matchingUser ? { _id: matchingUser._id, name: matchingUser.name, email: matchingUser.email } : { name: 'Unknown' }
        };
      });
    } else {
      // Mongoose population
      ordersList = await db.Order.find({}).populate('user', 'id name email');
    }

    res.json(ordersList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    let order = await db.Order.findById(req.params.id);

    if (order) {
      // In LocalDB, bind user info
      if (db.isLocal()) {
        const user = await db.User.findById(order.user);
        order = {
          ...order,
          user: user ? { _id: user._id, name: user.name, email: user.email } : { name: 'Unknown' }
        };
      } else {
        order = await db.Order.findById(req.params.id).populate('user', 'name email');
      }

      // Check if logged in user is order owner or an admin
      const userIdStr = (req.user._id || req.user.id).toString();
      const orderUserStr = (order.user._id || order.user.id || order.user).toString();
      
      if (userIdStr === orderUserStr || req.user.isAdmin) {
        res.json(order);
      } else {
        res.status(403).json({ message: 'Not authorized to view this order' });
      }
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
router.put('/:id/pay', protect, async (req, res) => {
  try {
    const order = await db.Order.findById(req.params.id);

    if (order) {
      const updatedOrder = await db.Order.findByIdAndUpdate(
        req.params.id,
        {
          isPaid: true,
          paidAt: new Date().toISOString(),
          paymentResult: {
            id: req.body.id || 'MOCK_PAYMENT_' + Math.random().toString(36).substring(2, 9).toUpperCase(),
            status: req.body.status || 'COMPLETED',
            update_time: new Date().toISOString(),
            email_address: req.body.email_address || req.user.email,
          },
        },
        { new: true }
      );

      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
router.put('/:id/deliver', protect, admin, async (req, res) => {
  try {
    const order = await db.Order.findById(req.params.id);

    if (order) {
      const updatedOrder = await db.Order.findByIdAndUpdate(
        req.params.id,
        {
          isDelivered: true,
          deliveredAt: new Date().toISOString(),
        },
        { new: true }
      );

      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
