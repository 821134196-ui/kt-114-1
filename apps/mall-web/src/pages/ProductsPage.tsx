import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '@agri/api-client';

const seasonLabels: Record<string, string> = {
  SPRING: '春季',
  SUMMER: '夏季',
  AUTUMN: '秋季',
  WINTER: '冬季',
  YEAR_ROUND: '全年',
};

export default function ProductsPage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [season, setSeason] = useState(searchParams.get('season') || '');
  const [category, setCategory] = useState('');
  const [originId, setOriginId] = useState(searchParams.get('originId') || '');
  const [keyword, setKeyword] = useState('');
  const [origins, setOrigins] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    api.get<any[]>('/products/origins').then(setOrigins).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (season) params.append('season', season);
    if (category) params.append('category', category);
    if (originId) params.append('originId', originId);
    if (keyword) params.append('keyword', keyword);
    api.get<any>(`/products?${params.toString()}`).then(d => {
      setProducts(d.list || []);
      setTotal(d.total || 0);
    });
  }, [page, season, category, originId, keyword, pageSize]);

  const totalPages = Math.ceil(total / pageSize);

  const resetFilters = () => {
    setSeason('');
    setCategory('');
    setOriginId('');
    setKeyword('');
    setPage(1);
  };

  return (
    <div>
      <h1 className="page-title">🛒 全部商品</h1>
      <div className="filters">
        <div className="filter-item">
          <label>关键词</label>
          <input type="text" placeholder="搜索商品..." value={keyword}
            onChange={e => { setKeyword(e.target.value); setPage(1); }} />
        </div>
        <div className="filter-item">
          <label>季节</label>
          <select value={season} onChange={e => { setSeason(e.target.value); setPage(1); }}>
            <option value="">全部季节</option>
            <option value="SPRING">春季</option>
            <option value="SUMMER">夏季</option>
            <option value="AUTUMN">秋季</option>
            <option value="WINTER">冬季</option>
            <option value="YEAR_ROUND">全年</option>
          </select>
        </div>
        <div className="filter-item">
          <label>分类</label>
          <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
            <option value="">全部分类</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="filter-item">
          <label>产地</label>
          <select value={originId} onChange={e => { setOriginId(e.target.value); setPage(1); }}>
            <option value="">全部产地</option>
            {origins.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </div>
        <div className="filter-item" style={{ justifyContent: 'flex-end' }}>
          <label>&nbsp;</label>
          <button className="btn btn-outline" onClick={resetFilters}>重置</button>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty">
          <div className="icon">📦</div>
          <p>暂无符合条件的商品</p>
        </div>
      ) : (
        <>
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
                    <span className="price">¥{p.price}/{p.unit}</span>
                    <span className="origin">{p.origin?.name || ''}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>上一页</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} className={p === page ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>下一页</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
