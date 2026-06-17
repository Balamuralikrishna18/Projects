import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, User, LogOut, LayoutDashboard, Menu, X, ChevronDown } from 'lucide-react';
import { logout } from '../slices/authSlice';

export default function Navbar({ onCartToggle }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);

  const cartItemsCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/?search=${keyword}`);
    } else {
      navigate('/');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setProfileDropdownOpen(false);
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass shadow-lg border-b border-slate-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2.5 text-2xl font-display font-extrabold tracking-tight text-white group">
              <span className="p-2 bg-indigo-600 rounded-xl glow-indigo group-hover:bg-indigo-500 transition-colors duration-300">
                <ShoppingBag className="h-5.5 w-5.5 text-white" />
              </span>
              <span className="bg-gradient-to-r from-white via-slate-100 to-indigo-400 bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
                AuraStore
              </span>
            </Link>
          </div>

          {/* Search Bar - Desktop */}
          <div className="hidden md:block flex-1 max-w-md mx-8">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search high-end tech, lifestyle..."
                className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-400 text-sm rounded-full pl-5 pr-11 py-2.5 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all duration-300"
              />
              <button type="submit" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
                <Search className="h-4.5 w-4.5" />
              </button>
            </form>
          </div>

          {/* Interactive Navigation Actions */}
          <div className="hidden md:flex items-center gap-6">
            
            {/* Store Link */}
            <Link to="/" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
              Store
            </Link>

            {/* Shopping Cart Button */}
            <button
              onClick={onCartToggle}
              className="relative p-2.5 bg-slate-800 hover:bg-slate-700 rounded-full border border-slate-700/50 hover:border-indigo-500/30 text-slate-300 hover:text-white transition-all duration-300 cursor-pointer"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-5 w-5 flex items-center justify-center bg-indigo-500 text-white text-[10px] font-bold rounded-full border border-[#0f172a] animate-scale-in glow-indigo">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {/* User Login/Dropdown Menu */}
            {userInfo ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 pl-3 pr-2.5 py-1.5 bg-slate-800/80 hover:bg-slate-700 rounded-full border border-slate-700/50 text-sm font-medium text-slate-200 hover:text-white transition-all duration-300 cursor-pointer"
                >
                  <span className="h-6 w-6 rounded-full bg-gradient-to-tr from-indigo-500 to-amber-500 flex items-center justify-center text-white text-[11px] font-bold">
                    {userInfo.name.charAt(0).toUpperCase()}
                  </span>
                  <span>{userInfo.name.split(' ')[0]}</span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-52 bg-slate-800 rounded-2xl border border-slate-700/60 shadow-xl py-2 z-50 animate-fade-in">
                    <div className="px-4 py-2 border-b border-slate-700/50">
                      <p className="text-xs text-slate-400">Signed in as</p>
                      <p className="text-sm font-semibold text-slate-200 truncate">{userInfo.email}</p>
                    </div>

                    {userInfo.isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-indigo-600/20 transition-all"
                      >
                        <LayoutDashboard className="h-4 w-4 text-indigo-400" />
                        Admin Dashboard
                      </Link>
                    )}

                    <Link
                      to="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-indigo-600/20 transition-all"
                    >
                      <User className="h-4 w-4 text-indigo-400" />
                      My Purchases
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 text-left border-t border-slate-700/50 mt-1 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-full shadow-lg hover:shadow-indigo-500/20 transition-all duration-300"
              >
                <User className="h-4 w-4" />
                Sign In
              </Link>
            )}

          </div>

          {/* Mobile Menu Action Toggle */}
          <div className="flex items-center gap-4 md:hidden">
            <button
              onClick={onCartToggle}
              className="relative p-2 bg-slate-800 rounded-full border border-slate-700/50 text-slate-300"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4.5 w-4.5 flex items-center justify-center bg-indigo-500 text-white text-[9px] font-bold rounded-full">
                  {cartItemsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 bg-slate-800 rounded-full border border-slate-700/50 text-slate-300"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0f172a] px-4 py-4 space-y-4 animate-fade-in">
          
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search store..."
              className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-400 text-sm rounded-lg pl-4 pr-10 py-2 border border-slate-700"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Navigation Links */}
          <div className="flex flex-col gap-3 font-medium">
            <Link to="/" onClick={() => setMenuOpen(false)} className="text-slate-300 hover:text-white py-2 border-b border-slate-800">
              Storefront
            </Link>

            {userInfo ? (
              <>
                {userInfo.isAdmin && (
                  <Link to="/admin" onClick={() => setMenuOpen(false)} className="text-indigo-400 hover:text-indigo-300 py-2 border-b border-slate-800 flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    Admin Dashboard
                  </Link>
                )}
                <Link to="/profile" onClick={() => setMenuOpen(false)} className="text-slate-300 hover:text-white py-2 border-b border-slate-800 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  My Purchases
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left text-rose-400 hover:text-rose-300 py-2 flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)} className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 py-2">
                <User className="h-4 w-4" />
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
