import React from 'react';
import { ShoppingBag } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0b0f19] border-t border-slate-900 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-900 pb-8 mb-8">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-600 rounded-lg">
              <ShoppingBag className="h-4 w-4 text-white" />
            </span>
            <span className="text-lg font-display font-extrabold text-white">AuraStore</span>
          </div>
          <p className="text-xs text-slate-500 text-center md:text-right">
            © {new Date().getFullYear()} AuraStore Inc. Beautifully crafted for high-performance e-commerce experiences.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-4 justify-center text-xs text-slate-400 font-medium">
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-white transition-colors">Shipping Info</a>
          <a href="#" className="hover:text-white transition-colors">API Docs</a>
        </div>
      </div>
    </footer>
  );
}
