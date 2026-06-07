import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '@agri/api-client';

const statusMap: Record<string, { label: string; class: string }> = {
  PENDING: { label: '待支付', class: 'status-PENDING' },
  PAID: { label: '已支付', class: 'status-PAID' },
  SHIPPED: { label: '已发货', class: 'status-SHIPPED' },
  DELIVERED: { label: '已完成', class: 'status-DELIVERED' },
  CANCELLED: { label: '已取消', class: 'status-CANCELLED' },
  REFUNDED: { label: '已退款', class: 'status-REFUNDED' },
};

const batchStatusLabels: Record<string, string> = {
  GROWING: '种植中',
  HARVESTED: '已采收',
  PROCESSING: '加工中',
  SHIPPING: '发货中',
  ON_SALE: '在售',
  SOLD_OUT: '售罄',
  RECALLED: '已召回',
};

const nodeTypeIcons: Record<string, string> = {
  PLANTING: '🌱',
  INSPECTION: '🧪',
  PROCESSING: '🏭',
  LOGISTICS: '🚚',
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (id) api.get<any>(`/orders/${id}`).then(setOrder);
  }, [id]);

  if (!order) return <div className="empty"><div className="icon">⏳</div>加载中...</div>;

  return (
    <div>
      <Link to="/orders" style={{ color: '#2d6a4f', fontSize: '14px' }}>← 返回订单列表</Link>
      <div style={{ height: '20px' }} />

      <div className="order-banner">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="status-label">
              {statusMap[order.status]?.label || order.status}
            </div>
            <div className="order-meta">
              订单号：{order.orderNo} · 下单时间：{new Date(order.createdAt).toLocaleString('zh-CN')}
            </div>
          </div>
          {order.shipments?.[0] && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '14px', opacity: 0.9 }}>
                {order.shipments[0].carrier}
              </div>
              <div style={{ fontSize: '16px', fontWeight: '600' }}>
                {order.shipments[0].trackingNo}
              </div>
              {order.shipments[0].coldChain && (
                <div style={{ fontSize: '13px', opacity: 0.9, marginTop: '4px' }}>
                  ❄️ 冷链运输 · {order.shipments[0].temperature}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: '24px', marginBottom: '20px' }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>📍 收货信息</h2>
        <div className="form-row">
          <div>
            <div style={{ color: '#888', fontSize: '13px' }}>收货人</div>
            <div style={{ fontWeight: '600', marginTop: '4px' }}>{order.recipientName}</div>
          </div>
          <div>
            <div style={{ color: '#888', fontSize: '13px' }}>联系电话</div>
            <div style={{ fontWeight: '600', marginTop: '4px' }}>{order.recipientPhone}</div>
          </div>
        </div>
        <div style={{ marginTop: '16px' }}>
          <div style={{ color: '#888', fontSize: '13px' }}>收货地址</div>
          <div style={{ fontWeight: '600', marginTop: '4px' }}>{order.address}</div>
        </div>
        {order.remark && (
          <div style={{ marginTop: '16px' }}>
            <div style={{ color: '#888', fontSize: '13px' }}>订单备注</div>
            <div style={{ marginTop: '4px' }}>{order.remark}</div>
          </div>
        )}
      </div>

      <h2 className="section-title">🛒 订单商品</h2>
      {order.items.map((item: any) => (
        <div key={item.id} className="card" style={{ padding: '18px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <img src={item.productImage} alt={item.productName}
              style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>
                {item.productName}
              </div>
              <div style={{ color: '#666', fontSize: '14px' }}>
                单价：¥{item.unitPrice} × {item.quantity}
                <span style={{ marginLeft: '20px', fontWeight: '600', color: '#e63946' }}>
                  小计：¥{item.subtotal}
                </span>
              </div>
              {item.batch && (
                <div style={{ marginTop: '14px', padding: '14px', background: '#f8faf8', borderRadius: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '600', color: '#1b4332', marginBottom: '6px' }}>
                        📦 溯源批次信息
                      </div>
                      <div style={{ fontSize: '13px', color: '#555' }}>
                        批次号：{item.batch.batchNo} · 溯源码：{item.batch.traceCode}
                      </div>
                      <div style={{ fontSize: '13px', color: '#555', marginTop: '4px' }}>
                        状态：{batchStatusLabels[item.batch.status] || item.batch.status}
                        &nbsp;·&nbsp; 溯源节点：{item.batch.traceNodes?.length || 0} 个
                      </div>
                    </div>
                    <Link to={`/trace/${item.batch.traceCode}`} className="btn btn-primary btn-sm">
                      查看溯源链
                    </Link>
                  </div>
                  {item.batch.traceNodes?.length > 0 && (
                    <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {item.batch.traceNodes.slice(0, 4).map((n: any) => (
                        <span key={n.id} className="tag">
                          {nodeTypeIcons[n.type] || '📌'} {n.title}
                        </span>
                      ))}
                    </div>
                  )}
                  {item.batch.inspectionReports?.length > 0 && (
                    <div style={{ marginTop: '12px' }}>
                      {item.batch.inspectionReports.map((r: any) => (
                        <div key={r.id} style={{
                          padding: '10px 14px', background: 'white',
                          borderRadius: '8px', borderLeft: '3px solid #42a5f5', fontSize: '13px'
                        }}>
                          📋 质检报告：{r.result} · {r.agency} · {r.reportNo}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}

      <div className="card" style={{ padding: '24px', marginTop: '20px' }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>💰 支付信息</h2>
        {order.payment ? (
          <div className="form-row">
            <div>
              <div style={{ color: '#888', fontSize: '13px' }}>支付方式</div>
              <div style={{ fontWeight: '600', marginTop: '4px' }}>
                {order.payment.method === 'sandbox' ? '沙箱支付' : order.payment.method}
              </div>
            </div>
            <div>
              <div style={{ color: '#888', fontSize: '13px' }}>支付状态</div>
              <div style={{ fontWeight: '600', marginTop: '4px' }}>
                {order.payment.status === 'PAID' ? '✅ 已支付' : '⏳ 未支付'}
              </div>
            </div>
            <div>
              <div style={{ color: '#888', fontSize: '13px' }}>交易流水号</div>
              <div style={{ fontWeight: '600', marginTop: '4px', fontSize: '13px' }}>
                {order.payment.transactionId}
              </div>
            </div>
            <div>
              <div style={{ color: '#888', fontSize: '13px' }}>支付金额</div>
              <div style={{ fontWeight: '700', color: '#e63946', fontSize: '20px', marginTop: '4px' }}>
                ¥{order.totalAmount}
              </div>
            </div>
          </div>
        ) : (
          <p style={{ color: '#888' }}>尚未支付</p>
        )}
      </div>
    </div>
  );
}
