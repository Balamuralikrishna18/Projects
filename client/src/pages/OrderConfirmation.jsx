import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getOrderDetails, resetOrderState } from '../slices/orderSlice';
import { CheckCircle, ShoppingBag, Truck, CreditCard, ChevronRight } from 'lucide-react';

export default function OrderConfirmation() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { order, loading, error } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(getOrderDetails(id));
    return () => {
      dispatch(resetOrderState());
    };
  }, [dispatch, id]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 sm:py-24 font-sans animate-fade-in">
      
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-12 w-12 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
          <span className="text-xs text-slate-400 font-bold mt-4 uppercase">Preparing receipt...</span>
        </div>
      ) : error ? (
        <div className="bg-rose-500/10 border border-rose-500/25 text-rose-400 p-6 rounded-2xl text-center">
          <p className="font-bold text-sm">Failed to retrieve order confirmation details.</p>
          <p className="text-xs mt-1">{error}</p>
        </div>
      ) : order ? (
        <div className="space-y-8">
          
          {/* Top Success Card */}
          <div className="glass p-8 rounded-3xl border border-slate-800 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent" />
            <div className="relative">
              <span className="inline-flex p-3 bg-emerald-500/15 text-emerald-400 rounded-full mb-4 glow-indigo">
                <CheckCircle className="h-10 w-10 text-emerald-400 fill-emerald-500/10" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white">Payment Confirmed!</h1>
              <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto">
                Thank you for your purchase. Your order was successfully processed and is currently being prepared for shipment.
              </p>
              <div className="mt-5 text-xs text-slate-500">
                Order ID: <code className="text-indigo-300 font-mono font-semibold">{order._id || order.id}</code>
              </div>
            </div>
          </div>

          {/* Details Breakdowns: 2 Grid Sections */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Delivery address card */}
            <div className="glass p-6 rounded-2xl border border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 mb-3.5">
                <Truck className="h-4 w-4 text-indigo-400" />
                Shipping Info
              </h4>
              <div className="text-sm text-slate-200 space-y-1 font-medium">
                <p className="font-semibold text-white">{order.shippingAddress.name || 'Jane Doe'}</p>
                <p>{order.shippingAddress.address}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                <p className="text-xs text-slate-400 pt-0.5">{order.shippingAddress.country}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/80">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Delivery Status</span>
                {order.isDelivered ? (
                  <span className="inline-block text-[11px] font-bold text-emerald-400 mt-1">Shipped & Delivered</span>
                ) : (
                  <span className="inline-block text-[11px] font-bold text-indigo-400 mt-1 animate-pulse">Processing Order</span>
                )}
              </div>
            </div>

            {/* Payment details card */}
            <div className="glass p-6 rounded-2xl border border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 mb-3.5">
                <CreditCard className="h-4 w-4 text-indigo-400" />
                Billing Info
              </h4>
              <div className="text-sm text-slate-200 space-y-1.5 font-medium">
                <p className="flex justify-between">
                  <span className="text-slate-400">Method</span>
                  <span>{order.paymentMethod || 'Credit Card'}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-slate-400">Status</span>
                  <span className="text-emerald-400 font-bold">Paid</span>
                </p>
                <p className="flex justify-between items-center text-[10px] text-slate-500 pt-1">
                  <span>Transaction ID</span>
                  <span className="font-mono text-indigo-300 max-w-[120px] truncate">
                    {order.paymentResult?.id || 'MOCK_TXN_ID'}
                  </span>
                </p>
              </div>
            </div>

          </div>

          {/* Receipt Breakdown Card */}
          <div className="glass p-6 sm:p-8 rounded-3xl border border-slate-800">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-5">Purchased items</h3>
            
            <div className="space-y-4 border-b border-slate-800 pb-5 mb-5">
              {order.orderItems.map((item) => (
                <div key={item.product} className="flex gap-4 items-center">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-10 w-10 rounded-lg object-cover bg-slate-900 border border-slate-700/30"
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

            {/* Calculations summaries */}
            <div className="space-y-2.5 text-xs text-slate-400 max-w-sm ml-auto">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-200">${Number(order.itemsPrice).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-slate-200">
                  {Number(order.shippingPrice) === 0 ? 'Free' : `$${Number(order.shippingPrice).toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax</span>
                <span className="font-semibold text-slate-200">${Number(order.taxPrice).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm border-t border-slate-800 pt-3 mt-1 text-white font-bold font-display">
                <span>Total Amount Paid</span>
                <span className="text-indigo-400">${Number(order.totalPrice).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              to="/profile"
              className="w-full sm:w-auto px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-full flex items-center justify-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
            >
              View Purchase History
              <ChevronRight className="h-4 w-4" />
            </Link>
            <Link
              to="/"
              className="w-full sm:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-full flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              Continue Shopping
            </Link>
          </div>

        </div>
      ) : null}

    </div>
  );
}
