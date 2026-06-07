import { useEffect, useState } from 'react';
import api from '@agri/api-client';

const statusMap: Record<string, string> = {
  GROWING: '种植中',
  HARVESTED: '已采收',
  PROCESSING: '加工中',
  SHIPPING: '发货中',
  ON_SALE: '在售',
  SOLD_OUT: '售罄',
  RECALLED: '已召回',
};

const statusBadgeClass: Record<string, string> = {
  GROWING: 'badge-blue',
  HARVESTED: 'badge-orange',
  PROCESSING: 'badge-orange',
  SHIPPING: 'badge-purple',
  ON_SALE: 'badge-green',
  SOLD_OUT: 'badge-grey',
  RECALLED: 'badge-red',
};

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [batches, setBatches] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    api.get<any>('/farmer/profile').then(setProfile);
    api.get<any>('/farmer/products?pageSize=100').then((d: any) => setProducts(d.list || []));
    api.get<any>('/farmer/batches?pageSize=100').then((d: any) => setBatches(d.list || []));
  }, []);

  const pendingInspections = batches.filter(
    (b: any) => (!b.inspectionReports || b.inspectionReports.length === 0) && b.status !== 'SOLD_OUT' && b.status !== 'RECALLED'
  ).length;

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthlyOrders = batches.filter(
    (b: any) => new Date(b.createdAt) >= monthStart
  ).length;

  return (
    <div>
      <div className="admin-header">
        <h1>📊 仪表板</h1>
        {profile && <div style={{ color: '#666', fontSize: 14 }}>{profile.farmName}</div>}
      </div>
      <div className="stats-row">
        <div className="stat-card">
          <div className="label">商品总数</div>
          <div className="value">{products.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">批次总数</div>
          <div className="value">{batches.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">在售批次</div>
          <div className="value">{batches.filter((b: any) => b.status === 'ON_SALE').length}</div>
        </div>
        <div className="stat-card">
          <div className="label">待处理质检</div>
          <div className="value" style={{ color: pendingInspections > 0 ? '#e65100' : '#2d6a4f' }}>{pendingInspections}</div>
        </div>
        <div className="stat-card">
          <div className="label">本月订单</div>
          <div className="value">{monthlyOrders}</div>
        </div>
      </div>

      <h2 className="section-title">📦 最近批次</h2>
      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>批次号</th>
              <th>商品</th>
              <th>状态</th>
              <th>溯源码</th>
              <th>创建时间</th>
            </tr>
          </thead>
          <tbody>
            {batches.slice(0, 8).map((b: any) => (
              <tr key={b.id}>
                <td style={{ fontFamily: 'monospace', fontWeight: 500 }}>{b.batchNo}</td>
                <td>{b.product?.name}</td>
                <td>
                  <span className={`badge ${statusBadgeClass[b.status] || ''}`}>
                    {statusMap[b.status] || b.status}
                  </span>
                </td>
                <td style={{ fontFamily: 'monospace', color: '#2d6a4f' }}>{b.traceCode}</td>
                <td style={{ color: '#888', fontSize: 13 }}>
                  {new Date(b.createdAt).toLocaleString('zh-CN')}
                </td>
              </tr>
            ))}
            {batches.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                  暂无批次数据
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
