import { Routes, Route, NavLink } from 'react-router-dom';
import RecallsPage from './pages/RecallsPage';
import NotificationsPage from './pages/NotificationsPage';

export default function App() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar" style={{ background: 'linear-gradient(180deg, #6d4c41, #4e342e)' }}>
        <div className="brand">⚖️ 监管平台</div>
        <nav>
          <NavLink to="/" end><span>📢 召回管理</span></NavLink>
          <NavLink to="/notifications"><span>🔔 通知中心</span></NavLink>
        </nav>
      </aside>
      <div className="admin-content">
        <Routes>
          <Route path="/" element={<RecallsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Routes>
      </div>
    </div>
  );
}
