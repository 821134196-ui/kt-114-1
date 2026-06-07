import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '@agri/api-client';

export default function CartPage() {
  const [items, setItems] = useState<any[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    recipientName: '',
    recipientPhone: '',
    address: '',
    coldChainRequired: true,
    remark: '',
  });

  const loadCart = async () => {
    const data = await api.get<any[]>('/cart');
    setItems(data || []);
  };

  useEffect(() => { loadCart(); }, []);

  const notifyCartUpdate = () => {
    window.dispatchEvent(new Event('cart-updated'));
  };

  const updateQty = async (id: string, quantity: number) => {
    if (quantity < 1) return;
    await api.put(`/cart/${id}`, { quantity });
    loadCart();
    notifyCartUpdate();
  };

  const removeItem = async (id: string) => {
    if (!confirm('确定删除该商品？')) return;
    await api.delete(`/cart/${id}`);
    loadCart();
    notifyCartUpdate();
  };

  const selected = items.filter(i => i.selected);
  const getPrice = (item: any) => {
    return parseFloat(item.price || item.product?.price || 0);
  };
  const totalAmount = selected.reduce((s, i) => s + getPrice(i) * i.quantity, 0);

  const toggleSelect = async (id: string, selected: boolean) => {
    await api.put(`/cart/${id}`, { selected });
    loadCart();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selected.length === 0) {
      alert('请选择商品');
      return;
    }
    setLoading(true);
    try {
      const orderItems = selected.map(i => ({ productId: i.productId, quantity: i.quantity }));
      const order = await api.post<any>('/orders', { ...form, items: orderItems });
      notifyCartUpdate();
      const confirmPay = confirm(`订单提交成功！订单号：${order.orderNo}\n应付金额：¥${order.totalAmount}\n是否立即支付？`);
      if (confirmPay) {
        await api.post(`/orders/${order.id}/pay`);
        alert('支付成功！');
        navigate(`/order/${order.id}`);
      } else {
        navigate('/orders');
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div>
        <h1 className="page-title">🛒 购物车</h1>
        <div className="empty">
          <div className="icon">🛒</div>
          <p>购物车是空的</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: '16px' }}>去逛逛</Link>
        </div>
      </div>
    );
  }

  const getItemProduct = (item: any) => item.product || item;
  const getItemImage = (item: any) => item.productImage || getItemProduct(item)?.imageUrl;
  const getItemName = (item: any) => item.productName || getItemProduct(item)?.name;

  return (
    <div>
      <h1 className="page-title">🛒 购物车</h1>
      <div className="cart-list">
        {items.map(item => (
          <div key={item.id} className="cart-item">
            <label className="checkbox">
              <input type="checkbox" checked={item.selected}
                onChange={e => toggleSelect(item.id, e.target.checked)} />
            </label>
            <Link to={`/product/${item.productId}`}>
              <img src={getItemImage(item)} alt={getItemName(item)} />
            </Link>
            <div className="info">
              <Link to={`/product/${item.productId}`} className="name">{getItemName(item)}</Link>
              {item.batchId && (
                <div className="batch-info">
                  批次号：{item.batchNo || item.batch?.batchNo}
                  {item.batch?.traceCode && (
                    <span style={{ marginLeft: '10px' }}>
                      <Link to={`/trace/${item.batch.traceCode}`} style={{ color: '#2d6a4f' }}>
                        🔗 查看溯源
                      </Link>
                    </span>
                  )}
                </div>
              )}
              <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span className="price">¥{getPrice(item).toFixed(2)}</span>
                <div className="qty-control">
                  <button onClick={() => updateQty(item.id, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                </div>
                <span style={{ fontWeight: '600', color: '#e63946' }}>
                  小计：¥{(getPrice(item) * item.quantity).toFixed(2)}
                </span>
              </div>
            </div>
            <button className="remove" onClick={() => removeItem(item.id)}>删除</button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <div>
          已选 <strong>{selected.length}</strong> 件商品
          &nbsp;&nbsp;合计：
          <span className="total">¥{totalAmount.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-outline" onClick={() => navigate('/products')}>继续购物</button>
          <button className="btn btn-primary btn-lg" disabled={selected.length === 0}
            onClick={() => setShowCheckout(true)}>
            去结算
          </button>
        </div>
      </div>

      {showCheckout && (
        <div className="modal-overlay" onClick={() => setShowCheckout(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>📝 填写收货信息</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>收货人姓名 *</label>
                  <input required value={form.recipientName}
                    onChange={e => setForm({ ...form, recipientName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>联系电话 *</label>
                  <input required value={form.recipientPhone}
                    onChange={e => setForm({ ...form, recipientPhone: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>收货地址 *</label>
                <input required value={form.address} placeholder="请输入详细收货地址"
                  onChange={e => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="checkbox">
                  <input type="checkbox" checked={form.coldChainRequired}
                    onChange={e => setForm({ ...form, coldChainRequired: e.target.checked })} />
                  需要冷链配送（生鲜蔬果建议开启）
                </label>
              </div>
              <div className="form-group">
                <label>订单备注</label>
                <textarea rows={3} value={form.remark}
                  onChange={e => setForm({ ...form, remark: e.target.value })} />
              </div>
              <div style={{
                padding: '16px', background: '#f8faf8', borderRadius: '10px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <span>应付金额：</span>
                <span style={{ fontSize: '24px', fontWeight: '700', color: '#e63946' }}>
                  ¥{totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowCheckout(false)}>取消</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? '提交中...' : '提交订单'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
