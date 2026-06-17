import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { listMyOrders } from '../slices/orderSlice';
import { User, Mail, Calendar, Eye, ShoppingBag, CreditCard, ChevronRight } from 'lucide-react';

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const { myOrders, loading, error } = useSelector((state) => state.orders);

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
    } else {
      dispatch(listMyOrders());
    }
  }, [dispatch, userInfo, navigate]);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans animate-fade-in">
      <h1 className="text-3xl font-display font-extrabold text-white mb-8 tracking-tight">My Profile</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: User details card (lg: 4cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass p-6 sm:p-8 rounded-3xl border border-slate-800/80 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-transparent" />
            <div className="relative">
              {/* Profile Avatar Graphic */}
              <div className="h-20 w-20 mx-auto rounded-full bg-gradient-to-tr from-indigo-500 to-amber-500 flex items-center justify-center text-white text-3xl font-bold font-display shadow-xl mb-4">
                {userInfo?.name.charAt(0).toUpperCase()}
              </div>

              <h2 className="text-xl font-display font-bold text-white">{userInfo?.name}</h2>
              <p className="text-xs text-slate-400 font-medium mt-1">{userInfo?.email}</p>

              <div className="mt-6 pt-6 border-t border-slate-800/80 space-y-3.5 text-left text-xs text-slate-400">
                <div className="flex items-center gap-3">
                  <User className="h-4.5 w-4.5 text-indigo-400" />
                  <span>Role: <strong className="text-slate-200">{userInfo?.isAdmin ? 'Administrator' : 'Standard Buyer'}</strong></span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4.5 w-4.5 text-indigo-400" />
                  <span>Account State: <strong className="text-slate-200">Active / Verified</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order history list (lg: 8cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="glass p-6 sm:p-8 rounded-3xl border border-slate-800/80 h-full flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-display font-bold text-white mb-6 border-b border-slate-850 pb-3.5 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-indigo-400" />
                Purchase History
              </h3>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="h-8 w-8 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
                  <span className="text-[10px] text-slate-400 font-bold mt-3 uppercase tracking-wider">Loading orders...</span>
                </div>
              ) : error ? (
                <div className="bg-rose-500/10 border border-rose-500/25 text-rose-400 p-4 rounded-xl text-xs text-center">
                  {error}
                </div>
              ) : myOrders && myOrders.length === 0 ? (
                <div className="text-center py-12">
                  <span className="inline-block p-4 bg-slate-800/40 text-slate-500 rounded-full mb-3">
                    <ShoppingBag className="h-7 w-7 text-slate-500" />
                  </span>
                  <h4 className="text-sm font-bold text-white mb-1">No orders yet</h4>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                    You haven't placed any orders yet. Discover items and place secure checkouts to see receipts here.
                  </p>
                  <Link
                    to="/"
                    className="inline-block mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-full shadow-md transition-colors"
                  >
                    Go Shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {myOrders.map((order) => (
                    <div
                      key={order._id || order.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-slate-800/30 hover:bg-slate-850/50 border border-slate-800 hover:border-slate-700/60 rounded-2xl transition-all duration-200"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <code className="text-xs text-indigo-300 font-mono font-semibold truncate max-w-[100px] block">
                            #{order._id || order.id}
                          </code>
                          <span className="text-[10px] text-slate-500">|</span>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                        
                        {/* Display list item preview names */}
                        <p className="text-xs font-semibold text-slate-300 line-clamp-1 max-w-[280px]">
                          {order.orderItems.map((item) => item.name).join(', ')}
                        </p>
                      </div>

                      {/* Right alignment items: pricing, paid badges, details button */}
                      <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 border-slate-800/80 pt-3 sm:pt-0">
                        <div className="text-left sm:text-right">
                          <span className="text-[9px] text-slate-500 font-bold uppercase block">Total</span>
                          <span className="text-sm font-display font-extrabold text-white">
                            ${Number(order.totalPrice).toFixed(2)}
                          </span>
                        </div>

                        <div className="text-center">
                          <span className="text-[9px] text-slate-500 font-bold uppercase block">Status</span>
                          {order.isDelivered ? (
                            <span className="inline-block px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-md mt-0.5">
                              Delivered
                            </span>
                          ) : order.isPaid ? (
                            <span className="inline-block px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold rounded-md mt-0.5 animate-pulse">
                              Shipped
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 bg-rose-500/10 text-rose-400 text-[10px] font-bold rounded-md mt-0.5">
                              Unpaid
                            </span>
                          )}
                        </div>

                        <Link
                          to={`/order-confirmation/${order._id || order.id}`}
                          className="p-2 bg-slate-800 hover:bg-indigo-600 text-slate-400 hover:text-white rounded-xl border border-slate-700/60 transition-all duration-200"
                          title="View Receipt"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
