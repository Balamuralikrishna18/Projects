import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import store from './store';

// Importing Custom Reusable Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';

// Importing Core Shop Pages
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';

// Custom Protected User Route wrapper
function ProtectedRoute({ children }) {
  const { userInfo } = useSelector((state) => state.auth);
  return userInfo ? children : <Navigate to="/login" replace />;
}

// Custom Protected Admin Route wrapper
function AdminRoute({ children }) {
  const { userInfo } = useSelector((state) => state.auth);
  return userInfo && userInfo.isAdmin ? children : <Navigate to="/" replace />;
}

function MainAppShell() {
  const [cartOpen, setCartOpen] = useState(false);

  const handleCartOpen = () => setCartOpen(true);
  const handleCartClose = () => setCartOpen(false);
  const handleCartToggle = () => setCartOpen((prev) => !prev);

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-[#0f172a] text-slate-100 selection:bg-indigo-500 selection:text-white">
        
        {/* Navigation Sticky Bar */}
        <Navbar onCartToggle={handleCartToggle} />

        {/* Slidable Shopping Cart Drawer */}
        <CartDrawer isOpen={cartOpen} onClose={handleCartClose} />

        {/* Main Content Body */}
        <main className="flex-1 w-full relative">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home onCartOpen={handleCartOpen} />} />
            <Route path="/product/:id" element={<ProductDetails onCartOpen={handleCartOpen} />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Buyer Routes */}
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="/order-confirmation/:id"
              element={
                <ProtectedRoute>
                  <OrderConfirmation />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Protected Admin Routes */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />

            {/* Fallback redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Premium footer details */}
        <Footer />

      </div>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <MainAppShell />
    </Provider>
  );
}
