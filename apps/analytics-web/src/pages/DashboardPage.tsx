import { useEffect, useState } from 'react';
import api from '@agri/api-client';

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>({});
  const [scanVsOrder, setScanVsOrder] = useState<any>({ scansByDate: [], ordersByDate: [] });
  const [ordersTrend, setOrdersTrend] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [originDistribution, setOriginDistribution] = useState<any[]>([]);
  const [repurchase, setRepurchase] = useState<any>({});

  useEffect(() => {
    api.get<any>('/analytics/dashboard/summary').then(setSummary);
    api.get<any>('/analytics/scan-vs-order').then(setScanVsOrder);
    api.get<any>('/analytics/orders-trend').then(setOrdersTrend);
    api.get<any>('/analytics/top-products?limit=8').then(setTopProducts);
    api.get<any>('/analytics/origin-distribution').then(setOriginDistribution);
    api.get<any>('/analytics/repurchase').then(setRepurchase);
  }, []);

  const scanConversionRate = summary.totalScans > 0
    ? ((summary.totalOrders || 0) / summary.totalScans * 100).toFixed(1)
    : '0.0';
  const repurchaseRate = repurchase.repeatRate
    ? (repurchase.repeatRate * 100).toFixed(1)
    : '0.0';

  const formatNumber = (n: number) => {
    if (n >= 10000) return (n / 10000).toFixed(1) + '万';
    return n?.toLocaleString() || 0;
  };

  const formatCurrency = (n: number) => {
    if (!n) return '¥0';
    if (n >= 10000) return '¥' + (n / 10000).toFixed(1) + '万';
    return '¥' + n.toFixed(0);
  };

  const mergedScanOrderData = () => {
    const map = new Map<string, { scans: number; orders: number }>();
    scanVsOrder.scansByDate?.forEach((d: any) => {
      map.set(d.date, { scans: d.scans || 0, orders: 0 });
    });
    scanVsOrder.ordersByDate?.forEach((d: any) => {
      const existing = map.get(d.date) || { scans: 0, orders: 0 };
      map.set(d.date, { ...existing, orders: d.orders || 0 });
    });
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-14)
      .map(([date, v]) => ({ date, ...v }));
  };

  const scanOrderChartData = mergedScanOrderData();
  const maxScanOrder = Math.max(
    1,
    ...scanOrderChartData.map((d) => Math.max(d.scans, d.orders))
  );

  const maxRevenue = Math.max(1, ...ordersTrend.map((d: any) => d.revenue || 0));
  const trendData = ordersTrend.slice(-14);

  const maxOriginProduct = Math.max(1, ...originDistribution.map((d: any) => d.productCount || 0));

  return (
    <div>
      <div className="admin-header">
        <h1 style={{ color: '#0d47a1' }}>📈 数据总览</h1>
        <div style={{ color: '#666', fontSize: '13px' }}>
          更新时间: {new Date().toLocaleString()}
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="label">总订单数</div>
          <div className="value" style={{ color: '#1565c0' }}>
            {formatNumber(summary.totalOrders || 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="label">总销售额</div>
          <div className="value" style={{ color: '#e63946' }}>
            {formatCurrency(summary.totalRevenue || 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="label">总扫码数</div>
          <div className="value" style={{ color: '#2e7d32' }}>
            {formatNumber(summary.totalScans || 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="label">扫码转化率</div>
          <div className="value" style={{ color: '#f57c00' }}>
            {scanConversionRate}%
          </div>
        </div>
        <div className="stat-card">
          <div className="label">复购率</div>
          <div className="value" style={{ color: '#7b1fa2' }}>
            {repurchaseRate}%
          </div>
        </div>
        <div className="stat-card">
          <div className="label">活跃商品</div>
          <div className="value" style={{ color: '#00838f' }}>
            {summary.totalProducts || 0}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="chart-container">
          <div className="chart-title">📊 扫码 vs 订单（近14天）</div>
          <div className="legend">
            <div className="item"><div className="dot" style={{ background: '#1976d2' }}></div>扫码数</div>
            <div className="item"><div className="dot" style={{ background: '#388e3c' }}></div>订单数</div>
          </div>
          <div className="bar-chart">
            {scanOrderChartData.map((d, idx) => (
              <div key={idx} className="bar-group">
                <div className="bar-value">{d.scans}</div>
                <div
                  className="bar blue"
                  style={{ height: `${(d.scans / maxScanOrder) * 70}%` }}
                ></div>
                <div
                  className="bar green"
                  style={{ height: `${(d.orders / maxScanOrder) * 70}%`, marginTop: 2 }}
                ></div>
                <div className="bar-label">{d.date.slice(5)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-title">💰 销售额趋势（近14天）</div>
          <div
            style={{
              position: 'relative',
              height: 200,
              padding: '0 8px 20px',
              overflow: 'hidden',
            }}
          >
            <svg width="100%" height="100%" viewBox="0 0 800 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1976d2" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#1976d2" stopOpacity="0" />
                </linearGradient>
              </defs>
              {trendData.length > 1 && (
                <>
                  <polyline
                    fill="url(#revenueGrad)"
                    stroke="none"
                    points={trendData
                      .map((d: any, i: number) => {
                        const x = (i / Math.max(1, trendData.length - 1)) * 780 + 10;
                        const y = 180 - ((d.revenue || 0) / maxRevenue) * 160;
                        return `${x},${y}`;
                      })
                      .join(' ') + ` ${790},180 10,180`}
                  />
                  <polyline
                    fill="none"
                    stroke="#1976d2"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={trendData
                      .map((d: any, i: number) => {
                        const x = (i / Math.max(1, trendData.length - 1)) * 780 + 10;
                        const y = 180 - ((d.revenue || 0) / maxRevenue) * 160;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                  {trendData.map((d: any, i: number) => {
                    const x = (i / Math.max(1, trendData.length - 1)) * 780 + 10;
                    const y = 180 - ((d.revenue || 0) / maxRevenue) * 160;
                    return <circle key={i} cx={x} cy={y} r="4" fill="#1976d2" />;
                  })}
                </>
              )}
            </svg>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#888', padding: '0 8px' }}>
            {trendData.length > 0 && (
              <>
                <span>{trendData[0]?.date?.slice(5)}</span>
                <span>{trendData[Math.floor(trendData.length / 2)]?.date?.slice(5)}</span>
                <span>{trendData[trendData.length - 1]?.date?.slice(5)}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 0 }}>
        <div className="chart-container">
          <div className="chart-title">🏆 商品销售排行 TOP 8</div>
          <ul className="ranking-list">
            {topProducts.map((p, idx) => (
              <li key={p.id}>
                <span className="rank">{idx + 1}</span>
                <span className="name">{p.name}</span>
                <span className="revenue">{formatCurrency(p.revenue)}</span>
              </li>
            ))}
            {topProducts.length === 0 && (
              <li style={{ justifyContent: 'center', color: '#999' }}>暂无数据</li>
            )}
          </ul>
        </div>

        <div className="chart-container">
          <div className="chart-title">📍 产地分布</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {originDistribution.slice(0, 8).map((o: any) => (
              <div key={o.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '13px' }}>
                  <span style={{ color: '#333' }}>{o.name}</span>
                  <span style={{ color: '#1565c0', fontWeight: 500 }}>{o.productCount} 个商品</span>
                </div>
                <div className="progress" style={{ height: 8 }}>
                  <div
                    className="progress-bar"
                    style={{
                      width: `${(o.productCount / maxOriginProduct) * 100}%`,
                      background: 'linear-gradient(to right, #64b5f6, #1565c0)',
                    }}
                  ></div>
                </div>
              </div>
            ))}
            {originDistribution.length === 0 && (
              <div style={{ textAlign: 'center', color: '#999', padding: 20 }}>暂无数据</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
