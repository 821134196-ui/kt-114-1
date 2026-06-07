import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '@agri/api-client';

const seasonLabels: Record<string, string> = {
  SPRING: '春季',
  SUMMER: '夏季',
  AUTUMN: '秋季',
  WINTER: '冬季',
  YEAR_ROUND: '全年',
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

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) api.get<any>(`/products/${id}`).then(setProduct);
  }, [id]);

  const addToCart = async () => {
    setLoading(true);
    try {
      await api.post('/cart', { productId: id, quantity: qty });
      window.dispatchEvent(new Event('cart-updated'));
      alert('已加入购物车');
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const buyNow = async () => {
    setLoading(true);
    try {
      await api.post('/cart', { productId: id, quantity: qty });
      window.dispatchEvent(new Event('cart-updated'));
      navigate('/cart');
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!product) return <div className="empty"><div className="icon">⏳</div>加载中...</div>;

  return (
    <div>
      <Link to="/products" style={{ color: '#2d6a4f', fontSize: '14px' }}>← 返回商品列表</Link>
      <div style={{ height: '20px' }} />
      <div className="product-detail">
        <div>
          <img src={product.imageUrl} alt={product.name} />
          <h2 className="section-title">🌾 产地信息</h2>
          <div className="card" style={{ padding: '18px' }}>
            <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>
              {product.origin?.name}
            </div>
            <div style={{ color: '#666', fontSize: '14px' }}>
              {product.origin?.province} {product.origin?.city} {product.origin?.district}
            </div>
            {product.origin?.description && (
              <div style={{ marginTop: '10px', fontSize: '13px', color: '#555' }}>
                {product.origin.description}
              </div>
            )}
            <div style={{ marginTop: '12px', fontSize: '13px', color: '#888' }}>
              提供方：{product.farmer?.farmName}
            </div>
          </div>
        </div>
        <div>
          <h1>{product.name}</h1>
          <div style={{ display: 'flex', gap: '8px', margin: '12px 0' }}>
            <span className="tag tag-season">{seasonLabels[product.season] || product.season}</span>
            <span className="tag">{product.category}</span>
            {product.isActive ? <span className="tag">在售</span> : <span className="tag" style={{ background: '#ffebee', color: '#c62828' }}>已下架</span>}
          </div>
          <div style={{ color: '#555', fontSize: '15px', lineHeight: '1.8' }}>
            {product.description}
          </div>
          <div className="price">¥{product.price} <span style={{ fontSize: '16px', fontWeight: '400', color: '#888' }}>/{product.unit}</span></div>
          <div className="info-row">
            <div>
              <span className="info-label">库存：</span>
              <span>{product.stock} {product.unit}</span>
            </div>
            <div>
              <span className="info-label">产地：</span>
              <span>{product.origin?.name}</span>
            </div>
          </div>

          {product.batches?.length > 0 && (
            <>
              <h2 className="section-title">📦 当前批次</h2>
              {product.batches.map((b: any) => (
                <div key={b.id} className="card" style={{ padding: '16px', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div>
                      <div style={{ fontWeight: '600' }}>批次号：{b.batchNo}</div>
                      <div style={{ fontSize: '13px', color: '#888', marginTop: '4px' }}>
                        溯源码：{b.traceCode}
                      </div>
                    </div>
                    <Link to={`/trace/${b.traceCode}`} className="btn btn-outline btn-sm">
                      溯源链入口
                    </Link>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <span className="tag-batch tag">数量：{b.quantity}</span>
                    <span className="tag-batch tag">状态：{batchStatusLabels[b.status] || b.status}</span>
                  </div>
                </div>
              ))}
            </>
          )}

          <div style={{ marginTop: '24px' }}>
            <span className="info-label" style={{ marginRight: '12px' }}>数量：</span>
            <div className="qty-control" style={{ verticalAlign: 'middle' }}>
              <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(q => q + 1)}>+</button>
            </div>
          </div>
          <div className="actions">
            <button className="btn btn-outline btn-lg" onClick={addToCart} disabled={loading || !product.isActive}>
              🛒 加入购物车
            </button>
            <button className="btn btn-primary btn-lg" onClick={buyNow} disabled={loading || !product.isActive}>
              立即购买
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
