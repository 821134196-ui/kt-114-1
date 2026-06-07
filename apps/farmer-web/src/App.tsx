import { Routes, Route, NavLink } from 'react-router-dom';
import BatchesPage from './pages/BatchesPage';
import ProductsPage from './pages/ProductsPage';
import InspectionsPage from './pages/InspectionsPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar" style={{ background: '#1b4332' }}>
        <div className="brand">🌾 农户工作台</div>
        <nav>
          <NavLink to="/" end><span>📊 仪表板</span></NavLink>
          <NavLink to="/products"><span>🛒 商品管理</span></NavLink>
          <NavLink to="/batches"><span>📦 批次管理</span></NavLink>
          <NavLink to="/inspections"><span>🧪 质检报告</span></NavLink>
        </nav>
      </aside>
      <div className="admin-content">
        <div style={{ background: 'white', padding: '16px 24px', borderRadius: 10, marginBottom: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <h1 style={{ fontSize: 22, color: '#1b4332', fontWeight: 700 }}>农户工作台</h1>
        </div>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/batches" element={<BatchesPage />} />
          <Route path="/inspections" element={<InspectionsPage />} />
        </Routes>
      </div>
    </div>
  );
}
