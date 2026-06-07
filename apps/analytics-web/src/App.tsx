import { Routes, Route, NavLink } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import ScanConversionPage from './pages/ScanConversionPage';
import RepurchasePage from './pages/RepurchasePage';

export default function App() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar" style={{ background: 'linear-gradient(180deg, #1565c0, #0d47a1)' }}>
        <div className="brand">📊 数据分析平台</div>
        <nav>
          <NavLink to="/" end><span>📈 数据总览</span></NavLink>
          <NavLink to="/scan-conversion"><span>📱 扫码转化</span></NavLink>
          <NavLink to="/repurchase"><span>🔄 复购分析</span></NavLink>
        </nav>
      </aside>
      <div className="admin-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/scan-conversion" element={<ScanConversionPage />} />
          <Route path="/repurchase" element={<RepurchasePage />} />
        </Routes>
      </div>
    </div>
  );
}
