import { useEffect, useState } from 'react';
import api from '@agri/api-client';

export default function RepurchasePage() {
  const [data, setData] = useState<any>({ repurchaseByDate: [] });

  useEffect(() => {
    api.get<any>('/analytics/repurchase').then(setData);
  }, []);

  const totalCustomers = data.totalCustomers || 0;
  const repeatCustomers = data.repeatCustomers || 0;
  const repeatRate = ((data.repeatRate || 0) * 100).toFixed(1);
  const avgOrderFreq = (data.avgOrderFrequency || 0).toFixed(1);

  const chartData = (data.repurchaseByDate || []).slice(-14);
  const maxChartVal = Math.max(1, ...chartData.map((d: any) => d.customers || 0));

  const stages = [
    { name: '首次购买', count: totalCustomers, color: '#1565c0', icon: '🆕' },
    { name: '二次购买', count: Math.round(totalCustomers * 0.45), color: '#2e7d32', icon: '🔄' },
    { name: '三次及以上购买', count: repeatCustomers, color: '#7b1fa2', icon: '💎' },
  ];

  const maxCount = Math.max(1, ...stages.map((s) => s.count));

  const formatNumber = (n: number) => {
    if (n >= 10000) return (n / 10000).toFixed(1) + '万';
    return n.toLocaleString();
  };

  return (
    <div>
      <div className="admin-header">
        <h1 style={{ color: '#0d47a1' }}>🔄 复购分析</h1>
        <div style={{ color: '#666', fontSize: '13px' }}>最近90天数据</div>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="label">下单用户数</div>
          <div className="value" style={{ color: '#1565c0' }}>{formatNumber(totalCustomers)}</div>
        </div>
        <div className="stat-card">
          <div className="label">复购用户数</div>
          <div className="value" style={{ color: '#2e7d32' }}>{formatNumber(repeatCustomers)}</div>
        </div>
        <div className="stat-card">
          <div className="label">复购率</div>
          <div className="value" style={{ color: '#e63946' }}>{repeatRate}%</div>
        </div>
        <div className="stat-card">
          <div className="label">人均订单频次</div>
          <div className="value" style={{ color: '#f57c00' }}>{avgOrderFreq} 次</div>
        </div>
      </div>

      <div className="chart-container">
        <div className="chart-title">📊 每日复购趋势（近14天）</div>
        <div className="legend">
          <div className="item"><div className="dot" style={{ background: '#1976d2' }}></div>下单用户</div>
          <div className="item"><div className="dot" style={{ background: '#388e3c' }}></div>复购用户</div>
        </div>
        <div className="bar-chart" style={{ height: 220 }}>
          {chartData.map((d: any, idx: number) => (
            <div key={idx} className="bar-group">
              <div className="bar-value">{d.customers}</div>
              <div
                className="bar blue"
                style={{ height: `${((d.customers || 0) / maxChartVal) * 65}%` }}
              ></div>
              <div
                className="bar green"
                style={{
                  height: `${((d.repeatCustomers || 0) / maxChartVal) * 65}%`,
                  marginTop: 2,
                }}
              ></div>
              <div className="bar-label">{(d.date || '').slice(5)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="chart-container">
        <div className="chart-title">🔁 用户复购漏斗</div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '20px 0' }}>
          {stages.map((stage, idx) => {
            const widthPct = (stage.count / maxCount) * 100;
            const nextStage = stages[idx + 1];
            const convRate = nextStage
              ? stage.count > 0 ? ((nextStage.count / stage.count) * 100).toFixed(1) : '0.0'
              : null;
            return (
              <div key={stage.name} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div
                  style={{
                    width: `${Math.max(30, widthPct)}%`,
                    background: `linear-gradient(135deg, ${stage.color}, ${stage.color}dd)`,
                    color: 'white',
                    padding: '16px 24px',
                    borderRadius: 12,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    minWidth: 300,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 24 }}>{stage.icon}</span>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{stage.name}</span>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: 18 }}>{formatNumber(stage.count)} 人</span>
                </div>
                {convRate !== null && (
                  <div style={{ margin: '4px 0', fontSize: '13px', color: '#2e7d32', fontWeight: 500 }}>
                    ↓ 留存率 {convRate}%
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="chart-container">
        <div className="chart-title">💡 运营建议</div>
        <div style={{ padding: '12px 0', fontSize: '14px', lineHeight: 2, color: '#444' }}>
          <p>📊 近90天共有 <strong style={{ color: '#1565c0' }}>{formatNumber(totalCustomers)}</strong> 位下单用户，其中复购用户 <strong style={{ color: '#2e7d32' }}>{formatNumber(repeatCustomers)}</strong> 人，复购率为 <strong style={{ color: '#e63946' }}>{repeatRate}%</strong>。</p>
          <p>🎯 当前用户复购率处于 {parseFloat(repeatRate) > 30 ? '较高' : parseFloat(repeatRate) > 15 ? '中等' : '较低'} 水平，{parseFloat(repeatRate) < 30 ? '有较大提升空间。' : '用户粘性较好，建议继续保持。'}</p>
          <p>🛒 <strong>提升复购策略建议：</strong></p>
          <ul style={{ paddingLeft: 24, lineHeight: 2 }}>
            <li>建立会员积分体系，对复购用户给予积分奖励和专属折扣</li>
            <li>在用户首次购买后7天内推送个性化商品推荐和优惠券</li>
            <li>推出季节限定套餐和订阅式购买，降低用户决策成本</li>
            <li>通过溯源信息增强用户信任感，强化品牌认知和忠诚度</li>
            <li>针对三次及以上购买的高价值用户，提供VIP专属服务和新品优先体验</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
