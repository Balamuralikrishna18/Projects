import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../slices/authSlice';
import { User, Lock, Mail, Eye, EyeOff, Loader2 } from 'lucide-react';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState(null);

  const { userInfo, loading, error } = useSelector((state) => state.auth);

  // Read redirect query parameter (e.g. /login?redirect=checkout)
  const searchParams = new URLSearchParams(location.search);
  const redirect = searchParams.get('redirect') || '';

  useEffect(() => {
    if (userInfo) {
      if (redirect) {
        navigate(`/${redirect}`);
      } else {
        navigate('/');
      }
    }
  }, [userInfo, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);

    if (!email.trim() || !password.trim()) {
      setLocalError('Please fill out all required fields.');
      return;
    }

    const res = await dispatch(login(email, password));
    if (!res.success) {
      setLocalError(res.error);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24 font-sans animate-fade-in">
      <div className="glass p-8 rounded-3xl shadow-2xl border border-slate-800/80">
        
        {/* Branding Title */}
        <div className="text-center mb-8">
          <span className="h-10 w-10 mx-auto rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold mb-4 shadow-lg glow-indigo">
            🛍️
          </span>
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white">Welcome Back</h2>
          <p className="text-xs text-slate-400 mt-2">Sign in to your premium AuraStore account</p>
        </div>

        {/* Action Error Alerts */}
        {(localError || error) && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-xs text-center mb-6">
            {localError || error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 tracking-wide uppercase">Email Address</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                <Mail className="h-4.5 w-4.5" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl pl-11 pr-4 py-3 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all duration-300"
                required
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 tracking-wide uppercase">Password</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                <Lock className="h-4.5 w-4.5" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#1e293b] text-slate-100 placeholder-slate-500 text-sm rounded-xl pl-11 pr-11 py-3 border border-slate-700/60 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all duration-300"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>

          {/* Checkout CTA */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-indigo-500/25 transition-all duration-300 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin text-white" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Navigation Signup Redirect */}
        <div className="mt-8 text-center border-t border-slate-800/80 pt-6">
          <p className="text-xs text-slate-400">
            Don't have an AuraStore account?{' '}
            <Link
              to={redirect ? `/signup?redirect=${redirect}` : '/signup'}
              className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors"
            >
              Sign Up Free
            </Link>
          </p>
        </div>

        {/* Demo Accounts Box */}
        <div className="mt-6 p-4 bg-slate-800/40 border border-slate-800 rounded-2xl text-xs space-y-2">
          <span className="font-bold text-slate-300 uppercase tracking-wide">Developer Sandbox Accounts:</span>
          <div className="text-slate-400 flex justify-between">
            <span>Standard: <code className="text-indigo-300 font-semibold">user@shop.com</code></span>
            <span>Password: <code className="text-indigo-300 font-semibold">user123</code></span>
          </div>
          <div className="text-slate-400 flex justify-between border-t border-slate-800 pt-1.5">
            <span>Admin: <code className="text-amber-300 font-semibold">admin@shop.com</code></span>
            <span>Password: <code className="text-amber-300 font-semibold">admin123</code></span>
          </div>
        </div>

      </div>
    </div>
  );
}
