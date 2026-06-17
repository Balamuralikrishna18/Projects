import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, X } from 'lucide-react';
import { addToCart, removeFromCart } from '../slices/cartSlice';

export default function CartDrawer({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cartItems, itemsPrice, shippingPrice, taxPrice, totalPrice } = useSelector(
    (state) => state.cart
  );

  const handleQtyChange = (item, newQty) => {
    if (newQty > 0 && newQty <= item.countInStock) {
      dispatch(addToCart({ ...item, qty: Number(newQty) }));
    }
  };

  const handleRemoveItem = (id) => {
    dispatch(removeFromCart(id));
  };

  const handleCheckout = () => {
    onClose();
    navigate('/login?redirect=checkout');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      
      {/* Dark Blur Overlay */}
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-fade-in"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full animate-slide-up sm:animate-scale-in">
          
          {/* Drawer Header */}
          <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <ShoppingBag className="h-4.5 w-4.5" />
              </span>
              <h2 className="text-lg font-display font-bold text-white">Your Cart</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Drawer Body - Scrollable Items list */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="p-5 bg-slate-800/40 text-slate-500 rounded-full mb-4">
                  <ShoppingBag className="h-10 w-10 text-slate-500" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Your cart is empty</h3>
                <p className="text-xs text-slate-400 max-w-xs mb-6 leading-relaxed">
                  Looks like you haven't added anything yet. Explore our high-end catalogs to find products.
                </p>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-full shadow-lg transition-colors cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div
                  key={item.product}
                  className="flex gap-4 p-3 bg-slate-800/40 border border-slate-800 rounded-2xl animate-fade-in"
                >
                  {/* Item Image */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 rounded-xl object-cover bg-slate-900 border border-slate-700/30"
                  />

                  {/* Item Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-white line-clamp-1">
                        <Link
                          to={`/product/${item.product}`}
                          onClick={onClose}
                          className="hover:text-indigo-400 transition-colors"
                        >
                          {item.name}
                        </Link>
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">${Number(item.price).toFixed(2)}</p>
                    </div>

                    {/* Quantity Adjustment Row */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2.5 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1">
                        <button
                          onClick={() => handleQtyChange(item, item.qty - 1)}
                          disabled={item.qty <= 1}
                          className="text-slate-400 hover:text-white disabled:opacity-30 transition-colors cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-bold text-white px-0.5">{item.qty}</span>
                        <button
                          onClick={() => handleQtyChange(item, item.qty + 1)}
                          disabled={item.qty >= item.countInStock}
                          className="text-slate-400 hover:text-white disabled:opacity-30 transition-colors cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => handleRemoveItem(item.product)}
                        className="text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer - Cart Totals */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-slate-800 bg-[#0c1322] space-y-4">
              
              {/* Pricing Breakdowns */}
              <div className="space-y-2 text-sm text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-200">${itemsPrice}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Shipping</span>
                  <span className="font-semibold text-slate-200">
                    {Number(shippingPrice) === 0 ? 'Free' : `$${shippingPrice}`}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Tax (15%)</span>
                  <span className="font-semibold text-slate-200">${taxPrice}</span>
                </div>
                <div className="flex justify-between text-base border-t border-slate-800 pt-3 mt-1 text-white font-bold font-display">
                  <span>Total</span>
                  <span className="text-indigo-400">${totalPrice}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <button
                onClick={handleCheckout}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-full flex items-center justify-center gap-2 shadow-lg hover:shadow-indigo-500/25 transition-all duration-300 cursor-pointer"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
