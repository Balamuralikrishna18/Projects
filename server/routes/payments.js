const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

let stripe = null;
if (process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('your_key')) {
  try {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  } catch (err) {
    console.log('⚠️ Stripe initialization failed:', err.message);
  }
}

// @desc    Initiate checkout session or fallback to mock mode
// @route   POST /api/payments/checkout
// @access  Private
router.post('/checkout', protect, async (req, res) => {
  const { orderItems, orderId } = req.body;

  if (!orderItems || orderItems.length === 0) {
    return res.status(400).json({ message: 'No items in order' });
  }

  // If Stripe is configured, create checkout session
  if (stripe) {
    try {
      const lineItems = orderItems.map((item) => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
            images: [item.image],
          },
          unit_amount: Math.round(item.price * 100), // Stripe expects cents
        },
        quantity: item.qty,
      }));

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        success_url: `${req.headers.origin}/order-confirmation/${orderId}?success=true`,
        cancel_url: `${req.headers.origin}/checkout?canceled=true`,
        metadata: { orderId },
      });

      return res.json({ id: session.id, url: session.url, mock: false });
    } catch (error) {
      console.error('Stripe Session Error:', error);
      return res.json({
        mock: true,
        message: 'Stripe error. Switched to developer mock mode.',
        error: error.message
      });
    }
  }

  // Fallback to Developer Mock Payment Gateway
  res.json({
    mock: true,
    message: 'Developer mode enabled. Using interactive Mock Payment Gateway.',
    orderId
  });
});

// @desc    Process a simulated mock charge
// @route   POST /api/payments/mock-charge
// @access  Private
router.post('/mock-charge', protect, async (req, res) => {
  const { orderId, cardNumber } = req.body;

  try {
    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }

    // Simulate standard credit card processing
    if (cardNumber && cardNumber.replaceAll(' ', '') === '4000000000000000') {
      // Simulate failed card on a specific number
      return res.status(400).json({ message: 'Card declined. Insufficient funds.' });
    }

    // Success response
    res.json({
      success: true,
      id: 'MOCK_TXN_' + Math.random().toString(36).substring(2, 10).toUpperCase(),
      status: 'COMPLETED',
      message: 'Charge captured successfully via Developer Mock Gateway'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
