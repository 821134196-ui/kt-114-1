import { Routes, Route, NavLink } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '@agri/api-client';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import TraceChainPage from './pages/TraceChainPage';
import VerifyPage from './pages/VerifyPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';

export default function App() {
  const [cartCount, setCartCount] = useState(0);

  const loadCartCount = async () => {
    try {
      const items = await api.get<any[]>('/cart');
      setCartCount(items.reduce((s, i) => s + i.quantity, 0));
    } catch {}
  };

  useEffect(() => {
    loadCartCount();
    window.addEventListener('cart-updated', loadCartCount);
    return () => window.removeEventListener('cart-updated', loadCartCount);
  }, []);

  return (
    <div className="layout">
      <header className="header">
        <div className="header-inner">
          <NavLink to="/" className="logo">
            <span className="logo-icon">🌱</span>
            <span>绿田溯源</span>
          </NavLink>
          <nav className="nav">
            <NavLink to="/" end>首页</NavLink>
            <NavLink to="/products">商品</NavLink>
            <NavLink to="/verify">溯源验真</NavLink>
            <NavLink to="/orders">订单</NavLink>
            <NavLink to="/cart" className="cart-btn">
              🛒 购物车
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/trace/:traceCode" element={<TraceChainPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/order/:id" element={<OrderDetailPage />} />
        </Routes>
      </main>
      <footer className="footer">
        © 2024 绿田溯源 · 农产品溯源电商平台 · 让每一份食材都可追溯
      </footer>
    </div>
  );
}
