import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '@agri/api-client';

const statusMap: Record<string, { label: string; class: string }> = {
  PENDING: { label: '待支付', class: 'status-PENDING' },
  PAID: { label: '已支付', class: 'status-PAID' },
  SHIPPED: { label: '已发货', class: 'status-SHIPPED' },
  DELIVERED: { label: '已完成', class: 'status-DELIVERED' },
  CANCELLED: { label: '已取消', class: 'status-CANCELLED' },
  REFUNDED: { label: '已退款', class: 'status-REFUNDED' },
};

const tabList = [
  { value: '', label: '全部' },
  { value: 'PENDING', label: '待支付' },
  { value: 'PAID', label: '已支付' },
  { value: 'SHIPPED', label: '已发货' },
  { value: 'DELIVERED', label: '已完成' },
  { value: 'CANCELLED', label: '已取消' },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  const loadOrders = async () => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (status) params.append('status', status);
    const data = await api.get<any>(`/orders?${params.toString()}`);
    setOrders(data.list || []);
    setTotal(data.total || 0);
  };

  useEffect(() => { loadOrders(); }, [page, status]);

  const payOrder = async (id: string) => {
    if (!confirm('确认支付该订单？')) return;
    try {
      await api.post(`/orders/${id}/pay`);
      alert('支付成功！');
      loadOrders();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const cancelOrder = async (id: string) => {
    if (!confirm('确认取消该订单？')) return;
    try {
      await api.post(`/orders/${id}/cancel`);
      loadOrders();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div>
      <h1 className="page-title">📋 我的订单</h1>

      <div className="order-tabs">
        {tabList.map(tab => (
          <button
            key={tab.value}
            className={`order-tab ${status === tab.value ? 'active' : ''}`}
            onClick={() => { setStatus(tab.value); setPage(1); }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="empty">
          <div className="icon">📋</div>
          <p>暂无订单</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: '16px' }}>去购买</Link>
        </div>
      ) : (
        <>
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div>
                  <span className="order-no">订单号：{order.orderNo}</span>
                  <span style={{ marginLeft: '16px', color: '#888', fontSize: '13px' }}>
                    {new Date(order.createdAt).toLocaleString('zh-CN')}
                  </span>
                </div>
                <span className={`order-status ${statusMap[order.status]?.class}`}>
                  {statusMap[order.status]?.label || order.status}
                </span>
              </div>
              {order.items.map((item: any) => (
                <div key={item.id} className="order-item">
                  <img src={item.productImage} alt={item.productName} />
                  <div className="name">
                    {item.productName}
                    {item.batchId && (
                      <div style={{ fontSize: '12px', color: '#2d6a4f', marginTop: '4px' }}>
                        <Link to={`/trace/${item.batch?.traceCode || ''}`}>🔗 查看溯源</Link>
                      </div>
                    )}
                  </div>
                  <div style={{ color: '#666', fontSize: '13px' }}>
                    ¥{item.unitPrice} × {item.quantity}
                  </div>
                  <div className="subtotal">¥{item.subtotal}</div>
                </div>
              ))}
              <div className="order-footer">
                <div style={{ display: 'flex', gap: '16px', color: '#888', fontSize: '13px' }}>
                  {order.coldChainRequired && <span>❄️ 冷链配送</span>}
                  <span>共 {order.items.length} 件商品</span>
                  {order.shipments?.[0] && (
                    <span>🚚 {order.shipments[0].carrier} {order.shipments[0].trackingNo}</span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div>
                    <span style={{ color: '#666' }}>合计：</span>
                    <span className="total">¥{order.totalAmount}</span>
                  </div>
                  <Link to={`/order/${order.id}`} className="btn btn-outline btn-sm">详情</Link>
                  {order.status === 'PENDING' && (
                    <>
                      <button className="btn btn-outline btn-sm" onClick={() => cancelOrder(order.id)}>取消</button>
                      <button className="btn btn-primary btn-sm" onClick={() => payOrder(order.id)}>立即付款</button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
          {totalPages > 1 && (
            <div className="pagination">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>上一页</button>
              <button>{page} / {totalPages}</button>
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>下一页</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
