import React from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Star, ShoppingBag, Eye } from 'lucide-react';
import { addToCart } from '../slices/cartSlice';

export default function ProductCard({ product, onCartOpen }) {
  const dispatch = useDispatch();

  const handleAddToCart = (e) => {
    e.preventDefault(); // Stop navigating to detail page when clicking cart button
    if (product.countInStock > 0) {
      dispatch(
        addToCart({
          product: product._id || product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          countInStock: product.countInStock,
          qty: 1,
        })
      );
      if (onCartOpen) {
        onCartOpen();
      }
    }
  };

  const isOutOfStock = product.countInStock === 0;

  return (
    <div className="group relative bg-slate-800/60 rounded-3xl border border-slate-800/80 card-hover-effect overflow-hidden flex flex-col h-full">
      
      {/* Product Image Section */}
      <div className="relative aspect-square w-full bg-slate-900 overflow-hidden">
        
        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-10 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center">
            <span className="px-4 py-2 bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase tracking-wider rounded-full">
              Sold Out
            </span>
          </div>
        )}

        {/* Category Badge */}
        {!isOutOfStock && (
          <span className="absolute top-4.5 left-4.5 z-10 px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-bold uppercase tracking-wider rounded-full backdrop-blur-md">
            {product.category}
          </span>
        )}

        {/* Product Image */}
        <img
          src={product.image}
          alt={product.name}
          className={`h-full w-full object-cover transition-transform duration-500 ease-out ${
            !isOutOfStock ? 'group-hover:scale-105' : ''
          }`}
          loading="lazy"
        />

        {/* Hover Quick Actions */}
        {!isOutOfStock && (
          <div className="absolute inset-0 z-10 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
            <Link
              to={`/product/${product._id || product.id}`}
              className="p-3 bg-white text-slate-900 rounded-full hover:bg-indigo-50 hover:scale-110 transition-all duration-200 shadow-xl"
              title="View Details"
            >
              <Eye className="h-5 w-5" />
            </Link>
            <button
              onClick={handleAddToCart}
              className="p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-500 hover:scale-110 transition-all duration-200 shadow-xl cursor-pointer"
              title="Add to Cart"
            >
              <ShoppingBag className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      {/* Info Details Section */}
      <div className="p-5 flex flex-col flex-1">
        
        {/* Rating and stars */}
        <div className="flex items-center gap-1 mb-2.5">
          <div className="flex text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${
                  i < Math.floor(product.rating || 5)
                    ? 'fill-amber-500 text-amber-500'
                    : 'text-slate-600'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] font-semibold text-slate-400 ml-1">
            ({product.numReviews || 0})
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-display font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
          <Link to={`/product/${product._id || product.id}`}>{product.name}</Link>
        </h3>

        {/* Description Snippet */}
        <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed flex-1">
          {product.description}
        </p>

        {/* Price & Add Button */}
        <div className="flex items-center justify-between mt-5 pt-3.5 border-t border-slate-700/40">
          <div>
            <span className="text-xs text-slate-400 font-medium">Price</span>
            <p className="text-lg font-display font-extrabold text-white">
              ${Number(product.price).toFixed(2)}
            </p>
          </div>

          {!isOutOfStock ? (
            <button
              onClick={handleAddToCart}
              className="px-4 py-2 bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white border border-slate-700 hover:border-indigo-500 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-indigo-500/10"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Add
            </button>
          ) : (
            <span className="text-xs text-rose-500 font-bold tracking-wide uppercase px-2.5 py-1 bg-rose-500/10 border border-rose-500/20 rounded-md">
              Sold Out
            </span>
          )}
        </div>

      </div>
    </div>
  );
}
