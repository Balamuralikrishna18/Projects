import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { listProductDetails } from '../slices/productSlice';
import { addToCart } from '../slices/cartSlice';
import { ArrowLeft, ShoppingBag, Star, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export default function ProductDetails({ onCartOpen }) {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [qty, setQty] = useState(1);

  const { product, loading, error } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(listProductDetails(id));
  }, [dispatch, id]);

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        product: product._id || product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        countInStock: product.countInStock,
        qty: Number(qty),
      })
    );
    if (onCartOpen) {
      onCartOpen();
    }
  };

  const isOutOfStock = product.countInStock === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans animate-fade-in">
      
      {/* Back button */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-white transition-colors mb-8 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to storefront
      </Link>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32">
          <div className="h-12 w-12 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
          <span className="text-xs text-slate-400 font-bold mt-4 uppercase tracking-widest">Fetching details...</span>
        </div>
      ) : error ? (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-6 py-4 rounded-2xl text-center">
          <p className="font-semibold text-sm">Product details unavailable</p>
          <p className="text-xs mt-1 text-rose-500/80">{error}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-slate-900/30 border border-slate-800/80 p-6 sm:p-10 rounded-[2.5rem]">
          
          {/* Left Column: Product Image (lg: 5cols) */}
          <div className="lg:col-span-6 relative aspect-square bg-slate-950 rounded-3xl overflow-hidden border border-slate-800">
            {isOutOfStock && (
              <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-10">
                <span className="px-5 py-2.5 bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase tracking-wider rounded-full">
                  Sold Out
                </span>
              </div>
            )}
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Right Column: Descriptions & Purchase Card (lg: 6cols) */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div>
              {/* Category Badge */}
              <span className="px-3.5 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-extrabold uppercase tracking-widest rounded-full">
                {product.category}
              </span>

              {/* Title name */}
              <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-white mt-5 tracking-tight">
                {product.name}
              </h1>

              {/* Ratings */}
              <div className="flex items-center gap-2 mt-4 pb-6 border-b border-slate-800">
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4.5 w-4.5 ${
                        i < Math.floor(product.rating || 5)
                          ? 'fill-amber-500 text-amber-500'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-slate-300">
                  {product.rating} Rating
                </span>
                <span className="text-xs text-slate-500">|</span>
                <span className="text-xs font-medium text-slate-400">
                  {product.numReviews} customer reviews
                </span>
              </div>

              {/* Pricing & Availability Card */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-6 p-5 bg-slate-800/40 border border-slate-800 rounded-2xl">
                <div>
                  <span className="text-xs text-slate-400 font-medium uppercase">Price</span>
                  <p className="text-3xl font-display font-black text-white mt-1">
                    ${Number(product.price).toFixed(2)}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400 font-medium uppercase block">Status</span>
                  {isOutOfStock ? (
                    <span className="inline-block px-3 py-1 bg-rose-500/10 text-rose-500 border border-rose-500/20 text-xs font-bold rounded-md mt-1.5">
                      Out Of Stock
                    </span>
                  ) : product.countInStock <= 5 ? (
                    <span className="inline-block px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold rounded-md mt-1.5 animate-pulse">
                      Low Stock: Only {product.countInStock} Left!
                    </span>
                  ) : (
                    <span className="inline-block px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold rounded-md mt-1.5">
                      In Stock: {product.countInStock} Available
                    </span>
                  )}
                </div>
              </div>

              {/* Product Description */}
              <div className="mt-8">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">About this item</h3>
                <p className="text-sm text-slate-300 leading-relaxed font-normal">
                  {product.description}
                </p>
              </div>
            </div>

            {/* Buying Selector & Action Controls */}
            <div className="space-y-6 pt-6 border-t border-slate-800">
              
              {!isOutOfStock && (
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-slate-400">Select Quantity</span>
                  <div className="relative">
                    <select
                      value={qty}
                      onChange={(e) => setQty(Number(e.target.value))}
                      className="bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 py-2 pl-4 pr-10 focus:outline-none focus:border-indigo-500"
                    >
                      {[...Array(product.countInStock).keys()].map((x) => (
                        <option key={x + 1} value={x + 1}>
                          {x + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                {!isOutOfStock ? (
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl flex items-center justify-center gap-2.5 shadow-lg hover:shadow-indigo-500/25 transition-all duration-300 cursor-pointer text-sm uppercase tracking-wider"
                  >
                    <ShoppingBag className="h-5 w-5" />
                    Add To Shopping Cart
                  </button>
                ) : (
                  <button
                    disabled
                    className="flex-1 py-4 bg-slate-800 text-slate-500 border border-slate-850 font-semibold rounded-2xl flex items-center justify-center gap-2 text-sm uppercase tracking-wider cursor-not-allowed"
                  >
                    Product Out Of Stock
                  </button>
                )}
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-4 pt-4 text-center">
                <div className="flex flex-col items-center p-3 bg-slate-800/20 border border-slate-800/40 rounded-xl">
                  <ShieldCheck className="h-5 w-5 text-indigo-400 mb-1.5" />
                  <span className="text-[10px] font-bold text-slate-300">Secure Warranty</span>
                </div>
                <div className="flex flex-col items-center p-3 bg-slate-800/20 border border-slate-800/40 rounded-xl">
                  <Truck className="h-5 w-5 text-indigo-400 mb-1.5" />
                  <span className="text-[10px] font-bold text-slate-300">Free Express Delivery</span>
                </div>
                <div className="flex flex-col items-center p-3 bg-slate-800/20 border border-slate-800/40 rounded-xl">
                  <RefreshCw className="h-5 w-5 text-indigo-400 mb-1.5" />
                  <span className="text-[10px] font-bold text-slate-300">30-Day Free Returns</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}
    </div>
  );
}
