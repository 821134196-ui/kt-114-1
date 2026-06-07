import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '@agri/api-client';

const batchStatusLabels: Record<string, string> = {
  GROWING: '🌱 种植中',
  HARVESTED: '🌾 已采收',
  PROCESSING: '🏭 加工中',
  SHIPPING: '🚚 发货中',
  ON_SALE: '🛒 在售',
  SOLD_OUT: '📦 售罄',
  RECALLED: '⚠️ 已召回',
};

const typeLabels: Record<string, string> = {
  PLANTING: '🌱 种植环节',
  INSPECTION: '🧪 检测环节',
  PROCESSING: '🏭 加工环节',
  LOGISTICS: '🚚 物流环节',
};

export default function TraceChainPage() {
  const { traceCode } = useParams();
  const [chainData, setChainData] = useState<any>(null);
  const [verifyData, setVerifyData] = useState<any>(null);
  const [error, setError] = useState('');
  const [activeType, setActiveType] = useState<string>('ALL');

  useEffect(() => {
    if (traceCode) {
      api.get<any>(`/trace/chain/${traceCode}`)
        .then(setChainData)
        .catch((e: any) => setError(e.message || '溯源码无效'));
      api.get<any>(`/trace/verify/${traceCode}`)
        .then(setVerifyData)
        .catch(() => {});
    }
  }, [traceCode]);

  if (error) {
    return (
      <div>
        <div className="trace-banner error">
          <h2>❌ 溯源验证失败</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!chainData) {
    return <div className="empty"><div className="icon">⏳</div>正在验证溯源码...</div>;
  }

  const { batch, product, farmer, timeline, nodesByType, inspectionReports } = chainData;
  const filteredTimeline = activeType === 'ALL' ? (timeline || []) : (nodesByType?.[activeType] || []);

  return (
    <div>
      <div className="trace-banner">
        <h2>✅ 溯源验证成功</h2>
        <p style={{ opacity: 0.95, marginBottom: '16px' }}>
          该溯源码已通过平台验证，您可查看完整溯源信息
        </p>
        <div className="row">
          <div>📦 产品：<strong>{product?.name}</strong></div>
          <div>🏷️ 批次号：<strong>{batch?.batchNo}</strong></div>
          <div>🔍 溯源码：<strong>{batch?.traceCode}</strong></div>
          <div>
            <span className="status-badge">
              {batchStatusLabels[batch?.status] || batch?.status}
            </span>
          </div>
        </div>
        <div className="row" style={{ marginTop: '14px', fontSize: '13px', opacity: 0.9 }}>
          <div>🌾 产地：{product?.origin?.province} {product?.origin?.city}</div>
          <div>👨‍🌾 农户：{farmer?.farmName}</div>
          {batch?.plantingDate && <div>🌱 播种：{new Date(batch.plantingDate).toLocaleDateString()}</div>}
          {batch?.harvestDate && <div>🌾 采收：{new Date(batch.harvestDate).toLocaleDateString()}</div>}
        </div>
        {verifyData?.verifyCount !== undefined && (
          <div className="row" style={{ marginTop: '10px', fontSize: '13px', opacity: 0.9 }}>
            <div>🔢 累计被查询：{verifyData.verifyCount} 次</div>
            {verifyData?.isRecalled && (
              <span style={{ background: 'rgba(255,255,255,0.2)', padding: '2px 10px', borderRadius: '10px' }}>
                ⚠️ 该批次已被召回
              </span>
            )}
          </div>
        )}
      </div>

      <div className="type-tabs">
        <button
          className={`type-tab ${activeType === 'ALL' ? 'active' : ''}`}
          onClick={() => setActiveType('ALL')}
        >
          📋 全部 ({timeline?.length || 0})
        </button>
        {Object.entries(typeLabels).map(([key, label]) => (
          <button
            key={key}
            className={`type-tab ${activeType === key ? 'active' : ''}`}
            onClick={() => setActiveType(key)}
          >
            {label} ({(nodesByType?.[key] || []).length})
          </button>
        ))}
      </div>

      <h2 className="section-title">🔗 溯源时间线</h2>
      <div className="timeline">
        {filteredTimeline.length === 0 ? (
          <p style={{ color: '#888', textAlign: 'center', padding: '20px' }}>暂无该环节的溯源记录</p>
        ) : (
          filteredTimeline.map((node: any) => (
            <div key={node.id} className={`timeline-item ${node.type}`}>
              <div className="timeline-card">
                <h4>
                  <span>{typeLabels[node.type]?.split(' ')[1] || node.type} · {node.title}</span>
                  <span className="time">{new Date(node.timestamp).toLocaleString('zh-CN')}</span>
                </h4>
                {node.description && <p>{node.description}</p>}
                <div className="meta">
                  <span>👤 {node.operator}</span>
                  {node.location && <span>📍 {node.location}</span>}
                </div>
                {node.metadata && Object.keys(node.metadata).length > 0 && (
                  <div style={{ marginTop: '10px', padding: '10px', background: '#f8faf8', borderRadius: '6px', fontSize: '12px', color: '#555' }}>
                    <div style={{ fontWeight: '600', marginBottom: '6px', color: '#2d6a4f' }}>详细数据</div>
                    {Object.entries(node.metadata).map(([k, v]: [string, any]) => (
                      <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
                        <span style={{ color: '#888' }}>{k}：</span>
                        <span>{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {inspectionReports?.length > 0 && (
        <>
          <h2 className="section-title">🧪 质检报告</h2>
          {inspectionReports.map((r: any) => (
            <div key={r.id} className="inspection-report">
              <h4>📋 {r.result} · {r.reportNo}</h4>
              <div style={{ fontSize: '13px', color: '#666', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <span>检测机构：{r.agency}</span>
                <span>检测员：{r.inspector}</span>
                <span>检测日期：{r.inspectedAt ? new Date(r.inspectedAt).toLocaleDateString() : '-'}</span>
              </div>
              {r.items && Object.keys(r.items).length > 0 && (
                <div className="items">
                  {Object.entries(r.items).map(([k, v]) => (
                    <div key={k} className="item">
                      <span className="k">{k}</span>
                      <span className="v">{String(v)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
