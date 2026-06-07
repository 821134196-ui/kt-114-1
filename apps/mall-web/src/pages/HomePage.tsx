import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '@agri/api-client';

const seasonLabels: Record<string, string> = {
  SPRING: '春季',
  SUMMER: '夏季',
  AUTUMN: '秋季',
  WINTER: '冬季',
  YEAR_ROUND: '全年',
};

export default function HomePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [origins, setOrigins] = useState<any[]>([]);
  const [verifyCode, setVerifyCode] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get<any>('/products?limit=8').then(d => setProducts(d.list || d || []));
    api.get<any[]>('/products/origins').then(setOrigins).catch(() => {});
  }, []);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyCode.trim()) {
      navigate(`/trace/${verifyCode.trim()}`);
    }
  };

  return (
    <div>
      <section className="hero">
        <div>
          <div className="subtitle">绿田溯源 安心之选</div>
          <h1>🌿 从田间到餐桌<br />每一份食材都有迹可循</h1>
          <p>绿田溯源致力于搭建可信任的农产品溯源电商平台，连接产地与消费者。
             扫码即可查看种植、检测、加工、物流全流程溯源信息，吃得安心，买得放心。</p>
          <div className="features">
            <div className="feature">🌱 产地直采</div>
            <div className="feature">🔍 全程溯源</div>
            <div className="feature">🧪 质量检测</div>
            <div className="feature">❄️ 冷链配送</div>
          </div>
        </div>
        <div className="verify-box">
          <h3>🔍 溯源码查询</h3>
          <p style={{ fontSize: '13px', color: '#666', marginBottom: '12px' }}>
            输入产品包装上的溯源码，查看完整溯源信息
          </p>
          <form onSubmit={handleVerify} className="verify-input" style={{ marginBottom: 0 }}>
            <input
              type="text"
              placeholder="请输入溯源码，如 AGRI20240601..."
              value={verifyCode}
              onChange={e => setVerifyCode(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">查询</button>
          </form>
          <p style={{ fontSize: '12px', color: '#999', marginTop: '12px' }}>
            示例溯源码：AGRI20240601TMT001
          </p>
        </div>
      </section>

      {origins.length > 0 && (
        <>
          <h2 className="section-title">📍 精选产地</h2>
          <div className="origin-grid">
            {origins.map(o => (
              <Link key={o.id} to={`/products?originId=${o.id}`} className="origin-card">
                {o.imageUrl && <img src={o.imageUrl} alt={o.name} />}
                <div className="body">
                  <div className="name">{o.name}</div>
                  <div className="addr">{o.province} · {o.city}</div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      <h2 className="section-title">🛒 热门商品</h2>
      <div className="grid grid-products">
        {products.map(p => (
          <Link key={p.id} to={`/product/${p.id}`} className="card product-card">
            <img src={p.imageUrl} alt={p.name} />
            <div className="info">
              <div className="name">{p.name}</div>
              <div className="desc">{p.description}</div>
              <div style={{ margin: '8px 0' }}>
                <span className="tag tag-season">{seasonLabels[p.season] || p.season}</span>
                <span className="tag">{p.category}</span>
              </div>
              <div className="meta">
                <span className="price">¥{p.price}</span>
                <span className="origin">{p.origin?.name || ''}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
