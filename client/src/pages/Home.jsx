import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { listProducts } from '../slices/productSlice';
import ProductCard from '../components/ProductCard';
import { SlidersHorizontal, ArrowUpDown, RefreshCw } from 'lucide-react';

const CATEGORIES = ['All', 'Electronics', 'Wearables', 'Accessories', 'Home Goods', 'Lifestyle'];

export default function Home({ onCartOpen }) {
  const dispatch = useDispatch();
  const location = useLocation();

  // Parse URL search keyword (if navigated from search bar)
  const searchParams = new URLSearchParams(location.search);
  const urlSearchKeyword = searchParams.get('search') || '';

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceMax, setPriceMax] = useState(500);
  const [sortOrder, setSortOrder] = useState('');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const { products, loading, error } = useSelector((state) => state.products);

  // Re-fetch products when filters or search keyword change
  useEffect(() => {
    dispatch(
      listProducts({
        keyword: urlSearchKeyword,
        category: selectedCategory,
        priceMax: priceMax,
        sort: sortOrder,
      })
    );
  }, [dispatch, urlSearchKeyword, selectedCategory, priceMax, sortOrder]);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setPriceMax(500);
    setSortOrder('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in font-sans">
      
      {/* Premium Hero Banner */}
      {urlSearchKeyword === '' && (
        <div className="relative rounded-[2rem] overflow-hidden mb-12 bg-gradient-to-br from-indigo-950 via-slate-900 to-[#1e1b4b] border border-slate-800 shadow-xl">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent" />
          <div className="relative px-8 py-16 sm:px-12 sm:py-24 max-w-2xl">
            <span className="px-4 py-1.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-extrabold uppercase tracking-widest rounded-full">
              New Collection 2026
            </span>
            <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-white mt-6 tracking-tight leading-tight">
              Curated Gadgets for the{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-amber-400 bg-clip-text text-transparent">
                Modern Innovator
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed max-w-lg">
              Explore our premium marketplace of ultra-modern tech accessories, state-of-the-art wearables, and high-performance lifestyle gadgets.
            </p>
            <div className="mt-8 flex gap-4">
              <a
                href="#products-list"
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-full shadow-lg hover:shadow-indigo-500/20 transition-all duration-300"
              >
                Shop Storefront
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Grid Layout: Sidebar Filters + Main Product Feed */}
      <div id="products-list" className="lg:grid lg:grid-cols-4 lg:gap-8">
        
        {/* Left Side: Filter Sidebar (Desktop) */}
        <div className="hidden lg:block lg:col-span-1 space-y-8 bg-slate-900/40 border border-slate-800/80 p-6 rounded-3xl h-fit">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <span className="flex items-center gap-2 font-display font-bold text-white text-base">
              <SlidersHorizontal className="h-4.5 w-4.5 text-indigo-400" />
              Store Filters
            </span>
            <button
              onClick={handleResetFilters}
              className="text-xs text-slate-400 hover:text-indigo-400 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              Reset
            </button>
          </div>

          {/* Category Filter Group */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Category</h4>
            <div className="space-y-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white font-semibold shadow-md'
                      : 'bg-slate-800/30 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-transparent hover:border-slate-700/50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter Group */}
          <div>
            <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              <span>Max Price</span>
              <span className="text-indigo-400 font-semibold font-display">${priceMax}</span>
            </div>
            <input
              type="range"
              min="20"
              max="500"
              step="10"
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-medium">
              <span>$20</span>
              <span>$500</span>
            </div>
          </div>

          {/* Sorting Order Group */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Sort By</h4>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full bg-[#1e293b] border border-slate-700/60 rounded-xl text-sm text-slate-300 py-2.5 px-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highly Rated</option>
            </select>
          </div>
        </div>

        {/* Right Side: Store Feed Header & Product Grid */}
        <div className="lg:col-span-3">
          
          {/* Header Controls for Mobile Filters and active search tags */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 bg-slate-900/40 p-4 border border-slate-800/80 rounded-2xl">
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">
                {urlSearchKeyword ? `Search Results for` : `Browse Catalog`}
              </p>
              <h2 className="text-lg font-display font-extrabold text-white mt-0.5">
                {urlSearchKeyword ? `"${urlSearchKeyword}"` : `${selectedCategory} Products`}
                <span className="text-slate-500 font-sans font-medium text-xs ml-2">
                  ({products ? products.length : 0} items found)
                </span>
              </h2>
            </div>

            {/* Mobile Filter Toggle and Sort Trigger */}
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => setShowFiltersMobile(!showFiltersMobile)}
                className="lg:hidden flex items-center justify-center gap-2 flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700/60 text-xs font-semibold cursor-pointer transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
              
              <div className="relative flex-1 sm:flex-initial">
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-full bg-[#1e293b] border border-slate-700/60 rounded-xl text-xs text-slate-300 py-2.5 px-3 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Sort: Newest</option>
                  <option value="price-asc">Sort: Price ↑</option>
                  <option value="price-desc">Sort: Price ↓</option>
                  <option value="rating-desc">Sort: Rating</option>
                </select>
              </div>
            </div>
          </div>

          {/* Mobile Filter Expandable Drawer */}
          {showFiltersMobile && (
            <div className="lg:hidden bg-slate-800/50 border border-slate-800 rounded-3xl p-6 mb-8 space-y-6 animate-fade-in">
              <div className="flex items-center justify-between border-b border-slate-700/40 pb-3">
                <span className="font-bold text-white text-sm">Active Filters</span>
                <button
                  onClick={handleResetFilters}
                  className="text-xs text-indigo-400"
                >
                  Clear All
                </button>
              </div>

              {/* Mobile Category */}
              <div>
                <h4 className="text-xs text-slate-400 font-bold mb-3 uppercase tracking-wider">Category</h4>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        selectedCategory === cat ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Price */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 font-bold mb-3 uppercase">
                  <span>Price Range</span>
                  <span className="text-indigo-400">${priceMax}</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="500"
                  step="10"
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>
          )}

          {/* Product Feed Grid */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="relative">
                <div className="h-12 w-12 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
              </div>
              <span className="text-xs text-slate-400 font-bold mt-4 tracking-wider uppercase">Loading Products...</span>
            </div>
          ) : error ? (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-6 py-4 rounded-2xl text-center">
              <p className="font-semibold text-sm">Oops, couldn't fetch catalog!</p>
              <p className="text-xs mt-1 text-rose-500/80">{error}</p>
            </div>
          ) : products && products.length === 0 ? (
            <div className="bg-slate-900/30 border border-slate-800/80 rounded-3xl p-12 text-center py-20">
              <span className="inline-block p-4 bg-slate-800/50 text-slate-400 rounded-full mb-3">
                <SlidersHorizontal className="h-8 w-8" />
              </span>
              <h3 className="text-lg font-bold text-white mb-1">No items found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                We couldn't find any products matching your active filters. Try clearing some tags or adjustments.
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-5 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-full border border-slate-700"
              >
                Reset Store Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <div key={product._id || product.id} className="animate-fade-in">
                  <ProductCard product={product} onCartOpen={onCartOpen} />
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
