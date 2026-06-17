import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { createOrder, payOrder } from '../slices/orderSlice';
import { clearCart } from '../slices/cartSlice';
import API from '../api';
import { Truck, CreditCard, Lock, ArrowLeft, ShieldCheck, Loader2 } from 'lucide-react';

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const {
    cartItems,
    shippingAddress: savedAddress,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
  } = useSelector((state) => state.cart);

  // Form States
  const [address, setAddress] = useState(savedAddress.address || '');
  const [city, setCity] = useState(savedAddress.city || '');
  const [postalCode, setPostalCode] = useState(savedAddress.postalCode || '');
  const [country, setCountry] = useState(savedAddress.country || '');

  // Payment states
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [cardName, setCardName] = useState('');

  // Processing indicators
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);

  useEffect(() => {
    if (!userInfo) {
      navigate('/login?redirect=checkout');
    } else if (cartItems.length === 0) {
      navigate('/');
    }
  }, [userInfo, cartItems, navigate]);

  // Format Card Number (adds space every 4 digits)
  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardNumber(formatted);
  };

  // Format Expiry (MM/YY)
  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setExpiry(value);
  };

  // Format CVC
  const handleCvcChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 3) value = value.slice(0, 3);
    setCvc(value);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setCheckoutError(null);
    setLoadingCheckout(true);

    if (!address.trim() || !city.trim() || !postalCode.trim() || !country.trim()) {
      setCheckoutError('Please fill out your complete shipping address.');
      setLoadingCheckout(false);
      return;
    }

    if (!cardNumber.trim() || !expiry.trim() || !cvc.trim() || !cardName.trim()) {
      setCheckoutError('Please enter your card payment details.');
      setLoadingCheckout(false);
      return;
    }

    try {
      // 1. Create order on backend
      const orderPayload = {
        orderItems: cartItems.map((item) => ({
          name: item.name,
          qty: item.qty,
          image: item.image,
          price: item.price,
          product: item.product,
        })),
        shippingAddress: { address, city, postalCode, country },
        paymentMethod: 'Card',
        itemsPrice: Number(itemsPrice),
        shippingPrice: Number(shippingPrice),
        taxPrice: Number(taxPrice),
        totalPrice: Number(totalPrice),
      };

      const orderRes = await dispatch(createOrder(orderPayload));

      if (!orderRes.success) {
        throw new Error(orderRes.error);
      }

      const order = orderRes.order;

      // 2. Call backend /api/payments/checkout to check Stripe vs Mock
      const checkoutRes = await API.post('/payments/checkout', {
        orderItems: orderPayload.orderItems,
        orderId: order._id || order.id
      });

      // 3. Handle Stripe redirect if active
      if (checkoutRes.data && !checkoutRes.data.mock && checkoutRes.data.url) {
        window.location.href = checkoutRes.data.url;
        return;
      }

      // 4. Handle Fallback Mock Charge
      const cleanCard = cardNumber.replaceAll(' ', '');
      const chargeRes = await API.post('/payments/mock-charge', {
        orderId: order._id || order.id,
        cardNumber: cleanCard
      });

      if (chargeRes.data && chargeRes.data.success) {
        // 5. Update order to paid
        const payRes = await dispatch(payOrder(order._id || order.id, {
          id: chargeRes.data.id,
          status: chargeRes.data.status,
          email_address: userInfo.email,
        }));

        if (payRes.success) {
          // 6. Clear local cart & redirect to confirmation
          dispatch(clearCart());
          navigate(`/order-confirmation/${order._id || order.id}`);
        } else {
          throw new Error('Failed to record mock payment in database.');
        }
      } else {
        throw new Error('Transaction declined. Check card credentials.');
      }

    } catch (err) {
      console.error(err);
      setCheckoutError(err.response?.data?.message || err.message || 'Something went wrong during checkout.');
    } finally {
      setLoadingCheckout(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans animate-fade-in">
      
      {/* Back button */}
      <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-white mb-6">
        <ArrowLeft className="h-4 w-4" />
        Return to store
      </Link>

      <h1 className="text-3xl font-display font-extrabold text-white mb-8 tracking-tight">Checkout</h1>

      {checkoutError && (
        <div className="bg-rose-500/10 border border-rose-500/25 text-rose-400 p-4 rounded-2xl text-sm mb-8 text-center">
          {checkoutError}
        </div>
      )}

      {/* Main Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Forms (Address + Payment Card) (lg: 7cols) */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-6">
          
          {/* Section 1: Shipping Address Form */}
          <div className="glass p-6 sm:p-8 rounded-3xl border border-slate-800/80">
            <h3 className="text-lg font-display font-bold text-white flex items-center gap-2 mb-6 border-b border-slate-850 pb-3.5">
              <Truck className="h-5 w-5 text-indigo-400" />
              1. Delivery Address
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Street Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Innovation Drive"
                  className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-3 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="San Francisco"
                  className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-3 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Postal Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="94107"
                  className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-3 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="United States"
                  className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-3 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 2: Credit Card Payment Info */}
          <div className="glass p-6 sm:p-8 rounded-3xl border border-slate-800/80 relative overflow-hidden">
            <h3 className="text-lg font-display font-bold text-white flex items-center gap-2 mb-6 border-b border-slate-850 pb-3.5">
              <CreditCard className="h-5 w-5 text-indigo-400" />
              2. Secure Card Payment
            </h3>

            {/* Premium Credit Card Graphic */}
            <div className="relative w-full max-w-[320px] h-[190px] mx-auto mb-8 bg-gradient-to-tr from-indigo-800 to-indigo-550 border border-indigo-550/20 rounded-2xl p-5 text-white flex flex-col justify-between shadow-2xl glow-indigo animate-scale-in">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold tracking-widest uppercase opacity-75">Aura Card</span>
                <span className="h-8 w-11 bg-white/10 rounded-md backdrop-blur-md flex items-center justify-center font-bold text-[13px] tracking-wider italic">
                  VISA
                </span>
              </div>
              <div className="space-y-4">
                <div className="text-lg font-display font-extrabold tracking-widest pl-1">
                  {cardNumber || '•••• •••• •••• ••••'}
                </div>
                <div className="flex justify-between items-center text-[10px] font-semibold text-white/80">
                  <div>
                    <span className="opacity-60 block text-[8px] uppercase">Cardholder</span>
                    <span className="truncate max-w-[140px] block mt-0.5 uppercase tracking-wider">{cardName || 'JANE DOE'}</span>
                  </div>
                  <div className="text-right">
                    <span className="opacity-60 block text-[8px] uppercase">Expires</span>
                    <span className="block mt-0.5">{expiry || 'MM/YY'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Cardholder Name</label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-3 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Card Number</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder="4000 1234 5678 9010"
                  className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-3 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Expiration Date</label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={handleExpiryChange}
                    placeholder="MM/YY"
                    className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-3 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Security Code (CVC)</label>
                  <input
                    type="password"
                    value={cvc}
                    onChange={handleCvcChange}
                    placeholder="•••"
                    className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-3 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl text-[10px] text-slate-400">
              <Lock className="h-3.5 w-3.5 text-indigo-400" />
              <span>Payments are encrypted securely using our payment integration gateways.</span>
            </div>
          </div>

        </form>

        {/* Right: Order Summary Sidebar (lg: 5cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass p-6 sm:p-8 rounded-3xl border border-slate-800/80 flex flex-col h-full justify-between">
            <div>
              <h3 className="text-lg font-display font-bold text-white mb-6 border-b border-slate-850 pb-3.5 flex items-center gap-2">
                Order Summary
              </h3>

              {/* Items List */}
              <div className="space-y-4 max-h-[260px] overflow-y-auto pr-1 mb-6">
                {cartItems.map((item) => (
                  <div key={item.product} className="flex gap-4 items-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-lg object-cover bg-slate-900 border border-slate-700/30"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-white truncate">{item.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Qty: {item.qty} × ${Number(item.price).toFixed(2)}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-white">
                      ${(item.qty * item.price).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Costs Breakdown */}
              <div className="space-y-2.5 border-t border-slate-850 pt-5 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-200">${itemsPrice}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold text-slate-200">
                    {Number(shippingPrice) === 0 ? 'Free' : `$${shippingPrice}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax</span>
                  <span className="font-semibold text-slate-200">${taxPrice}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-slate-850 pt-4 mt-1 text-white font-bold font-display">
                  <span>Total Amount</span>
                  <span className="text-indigo-400 text-base">${totalPrice}</span>
                </div>
              </div>
            </div>

            {/* Place Order CTA Button */}
            <div className="mt-8 pt-4">
              <button
                onClick={handlePlaceOrder}
                disabled={loadingCheckout}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider rounded-full flex items-center justify-center gap-2 shadow-lg hover:shadow-indigo-500/25 transition-all duration-300 cursor-pointer"
              >
                {loadingCheckout ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin text-white" />
                    Simulating payment capture...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4.5 w-4.5" />
                    Place Secure Order
                  </>
                )}
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
