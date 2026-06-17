import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { listProducts, createProduct, updateProduct, deleteProduct } from '../slices/productSlice';
import { listAllOrders, deliverOrder } from '../slices/orderSlice';
import { TrendingUp, ShoppingBag, Boxes, AlertTriangle, Plus, Edit, Trash2, Truck, X, Loader2 } from 'lucide-react';

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const { products, loading: productsLoading } = useSelector((state) => state.products);
  const { orders, loading: ordersLoading } = useSelector((state) => state.orders);

  // Active navigation tab state
  const [activeTab, setActiveTab] = useState('overview');

  // Modal control states
  const [showProductModal, setShowProductModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [editingProductId, setEditingProductId] = useState(null);

  // Product Form states
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodDesc, setProdDesc] = useState('');

  // Submit status states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    if (!userInfo || !userInfo.isAdmin) {
      navigate('/');
    } else {
      dispatch(listProducts());
      dispatch(listAllOrders());
    }
  }, [dispatch, userInfo, navigate]);

  // Calculations for Admin Analytics Cards
  const totalSales = orders
    ? orders.reduce((acc, order) => acc + (order.isPaid ? Number(order.totalPrice) : 0), 0)
    : 0;
  const totalOrders = orders ? orders.length : 0;
  const totalProducts = products ? products.length : 0;
  const lowStockCount = products
    ? products.filter((p) => p.countInStock <= 5).length
    : 0;

  const handleOpenAddModal = () => {
    setModalMode('add');
    setEditingProductId(null);
    setProdName('');
    setProdPrice('');
    setProdCategory('Electronics');
    setProdStock('');
    setProdImage('');
    setProdDesc('');
    setSubmitError(null);
    setShowProductModal(true);
  };

  const handleOpenEditModal = (product) => {
    setModalMode('edit');
    setEditingProductId(product._id || product.id);
    setProdName(product.name);
    setProdPrice(product.price);
    setProdCategory(product.category);
    setProdStock(product.countInStock);
    setProdImage(product.image);
    setProdDesc(product.description);
    setSubmitError(null);
    setShowProductModal(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    if (!prodName.trim() || !prodPrice || !prodCategory.trim() || !prodStock || !prodImage.trim() || !prodDesc.trim()) {
      setSubmitError('Please complete all form fields.');
      setIsSubmitting(false);
      return;
    }

    const payload = {
      name: prodName,
      price: Number(prodPrice),
      category: prodCategory,
      countInStock: Number(prodStock),
      image: prodImage,
      description: prodDesc,
    };

    let res;
    if (modalMode === 'add') {
      res = await dispatch(createProduct(payload));
    } else {
      res = await dispatch(updateProduct(editingProductId, payload));
    }

    if (res.success) {
      setShowProductModal(false);
      dispatch(listProducts()); // Reload store catalog list
    } else {
      setSubmitError(res.error || 'Failed to complete product transaction.');
    }
    setIsSubmitting(false);
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this product?')) {
      const res = await dispatch(deleteProduct(id));
      if (res.success) {
        dispatch(listProducts());
      }
    }
  };

  const handleMarkAsDelivered = async (orderId) => {
    const res = await dispatch(deliverOrder(orderId));
    if (res.success) {
      dispatch(listAllOrders());
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans animate-fade-in">
      
      {/* Title Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <span className="px-3.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-extrabold uppercase tracking-widest rounded-full">
            Admin Suite
          </span>
          <h1 className="text-3xl font-display font-extrabold text-white mt-3.5 tracking-tight">Management Dashboard</h1>
        </div>

        {/* Action controls button */}
        <button
          onClick={handleOpenAddModal}
          className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl flex items-center gap-2 shadow-lg hover:shadow-indigo-500/20 transition-all duration-300 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Add New Product
        </button>
      </div>

      {/* Tabs navigation row */}
      <div className="flex border-b border-slate-800 pb-px mb-8 gap-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-4 px-1 text-sm font-semibold border-b-2 cursor-pointer whitespace-nowrap transition-all ${
            activeTab === 'overview'
              ? 'border-indigo-500 text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Analytics Overview
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-4 px-1 text-sm font-semibold border-b-2 cursor-pointer whitespace-nowrap transition-all ${
            activeTab === 'products'
              ? 'border-indigo-500 text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Product Manager
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-4 px-1 text-sm font-semibold border-b-2 cursor-pointer whitespace-nowrap transition-all ${
            activeTab === 'orders'
              ? 'border-indigo-500 text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Order Fulfillment
        </button>
      </div>

      {/* TAB CONTENTS */}

      {/* 1. ANALYTICS OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fade-in">
          {/* Key metrics grid cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Sales card */}
            <div className="glass p-6 rounded-3xl border border-slate-800 flex items-center gap-4">
              <span className="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl">
                <TrendingUp className="h-6 w-6" />
              </span>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Revenue</span>
                <p className="text-2xl font-display font-black text-white mt-1">${totalSales.toFixed(2)}</p>
              </div>
            </div>

            {/* Orders card */}
            <div className="glass p-6 rounded-3xl border border-slate-800 flex items-center gap-4">
              <span className="p-4 bg-indigo-500/10 text-indigo-400 rounded-2xl">
                <ShoppingBag className="h-6 w-6" />
              </span>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Orders</span>
                <p className="text-2xl font-display font-black text-white mt-1">{totalOrders}</p>
              </div>
            </div>

            {/* Products count card */}
            <div className="glass p-6 rounded-3xl border border-slate-800 flex items-center gap-4">
              <span className="p-4 bg-blue-500/10 text-blue-400 rounded-2xl">
                <Boxes className="h-6 w-6" />
              </span>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Products Listed</span>
                <p className="text-2xl font-display font-black text-white mt-1">{totalProducts}</p>
              </div>
            </div>

            {/* Stock alerts card */}
            <div className="glass p-6 rounded-3xl border border-slate-800 flex items-center gap-4">
              <span className={`p-4 rounded-2xl ${lowStockCount > 0 ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-500'}`}>
                <AlertTriangle className="h-6 w-6" />
              </span>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Low Stock Items</span>
                <p className={`text-2xl font-display font-black mt-1 ${lowStockCount > 0 ? 'text-amber-400' : 'text-white'}`}>
                  {lowStockCount}
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 2. PRODUCT MANAGER */}
      {activeTab === 'products' && (
        <div className="glass rounded-3xl border border-slate-800 overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-[10px] font-bold uppercase tracking-wider bg-slate-950/45">
                  <th className="py-4 px-6">Product</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Price</th>
                  <th className="py-4 px-6">Inventory</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200 text-xs">
                {products && products.map((prod) => (
                  <tr key={prod._id || prod.id} className="hover:bg-slate-800/25 transition-colors">
                    <td className="py-4.5 px-6 flex items-center gap-3.5 min-w-[200px]">
                      <img src={prod.image} alt={prod.name} className="h-10 w-10 object-cover rounded-lg bg-slate-900 border border-slate-700/30" />
                      <span className="font-semibold text-white truncate max-w-[220px]">{prod.name}</span>
                    </td>
                    <td className="py-4.5 px-6">{prod.category}</td>
                    <td className="py-4.5 px-6 font-display font-bold text-white">${Number(prod.price).toFixed(2)}</td>
                    <td className="py-4.5 px-6">
                      {prod.countInStock === 0 ? (
                        <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 text-[10px] font-semibold rounded-md">Sold Out</span>
                      ) : prod.countInStock <= 5 ? (
                        <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 text-[10px] font-semibold rounded-md">{prod.countInStock} Left</span>
                      ) : (
                        <span className="text-slate-400">{prod.countInStock} Units</span>
                      )}
                    </td>
                    <td className="py-4.5 px-6 text-right">
                      <div className="flex justify-end gap-2.5">
                        <button
                          onClick={() => handleOpenEditModal(prod)}
                          className="p-2 bg-slate-800/80 text-indigo-400 hover:text-indigo-300 rounded-lg hover:bg-slate-700 cursor-pointer transition-colors"
                          title="Edit Details"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod._id || prod.id)}
                          className="p-2 bg-slate-800/80 text-rose-400 hover:text-rose-300 rounded-lg hover:bg-slate-700 cursor-pointer transition-colors"
                          title="Remove Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. ORDER FULFILLMENT */}
      {activeTab === 'orders' && (
        <div className="glass rounded-3xl border border-slate-800 overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-[10px] font-bold uppercase tracking-wider bg-slate-950/45">
                  <th className="py-4 px-6">Order ID</th>
                  <th className="py-4 px-6">Customer</th>
                  <th className="py-4 px-6">Amount</th>
                  <th className="py-4 px-6">Payment</th>
                  <th className="py-4 px-6">Delivery</th>
                  <th className="py-4 px-6 text-right">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200 text-xs">
                {orders && orders.map((order) => (
                  <tr key={order._id || order.id} className="hover:bg-slate-800/25 transition-colors">
                    <td className="py-4.5 px-6 font-mono text-[11px] text-indigo-300 font-semibold truncate max-w-[100px]">
                      #{order._id || order.id}
                    </td>
                    <td className="py-4.5 px-6 min-w-[150px]">
                      <p className="font-semibold text-white">{order.user?.name || 'Jane Doe'}</p>
                      <p className="text-[10px] text-slate-400">{order.user?.email || 'user@shop.com'}</p>
                    </td>
                    <td className="py-4.5 px-6 font-display font-bold text-white">${Number(order.totalPrice).toFixed(2)}</td>
                    <td className="py-4.5 px-6">
                      {order.isPaid ? (
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-md">Paid</span>
                      ) : (
                        <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 text-[10px] font-bold rounded-md">Unpaid</span>
                      )}
                    </td>
                    <td className="py-4.5 px-6">
                      {order.isDelivered ? (
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-md">Delivered</span>
                      ) : (
                        <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold rounded-md animate-pulse">Processing</span>
                      )}
                    </td>
                    <td className="py-4.5 px-6 text-right">
                      {!order.isDelivered && order.isPaid && (
                        <button
                          onClick={() => handleMarkAsDelivered(order._id || order.id)}
                          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold flex items-center gap-1 ml-auto text-[11px] cursor-pointer shadow-sm hover:shadow-indigo-500/10"
                        >
                          <Truck className="h-3.5 w-3.5" />
                          Ship Order
                        </button>
                      )}
                      {order.isDelivered && (
                        <span className="text-[11px] text-slate-500 font-semibold italic">Fulfilled</span>
                      )}
                      {!order.isPaid && (
                        <span className="text-[11px] text-rose-500 font-semibold italic">Awaiting Payment</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* expandable Product Add / Edit Modal Drawer */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs" onClick={() => setShowProductModal(false)} />
          
          <div className="relative glass w-full max-w-xl p-6 sm:p-8 rounded-[2.5rem] shadow-2xl border border-slate-800 animate-scale-in max-h-[90vh] overflow-y-auto">
            
            {/* Modal Close */}
            <button
              onClick={() => setShowProductModal(false)}
              className="absolute top-6 right-6 p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-display font-extrabold text-white mb-6 border-b border-slate-850 pb-3.5 flex items-center gap-2">
              {modalMode === 'add' ? 'Add New Product Listing' : 'Edit Product Listing'}
            </h2>

            {submitError && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-xs text-center mb-6">
                {submitError}
              </div>
            )}

            <form onSubmit={handleProductSubmit} className="space-y-4 text-left">
              {/* Product Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Product Title</label>
                <input
                  type="text"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. AuraPods Noise-Cancelling Buds"
                  className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-2.5 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Product Price */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Price ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="99.99"
                    className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-2.5 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>

                {/* Product Inventory */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Initial Stock count</label>
                  <input
                    type="number"
                    min="0"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    placeholder="25"
                    className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-2.5 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Product Category dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Category</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full bg-[#1e293b] border border-slate-700/60 rounded-xl text-sm text-slate-350 py-2.5 px-3 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Wearables">Wearables</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Home Goods">Home Goods</option>
                    <option value="Lifestyle">Lifestyle</option>
                  </select>
                </div>

                {/* Product Image URL */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Image Unsplash URL</label>
                  <input
                    type="url"
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-2.5 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              {/* Product Description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Description Details</label>
                <textarea
                  rows="3"
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Enter detailed premium features and specs..."
                  className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl px-4 py-2.5 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-indigo-500/20 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin text-white" />
                      Saving changes...
                    </>
                  ) : (
                    'Save Product Listing'
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
