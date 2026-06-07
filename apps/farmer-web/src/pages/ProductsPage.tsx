import { useEffect, useState } from 'react';
import api from '@agri/api-client';

const seasonMap: Record<string, string> = {
  SPRING: '春季',
  SUMMER: '夏季',
  AUTUMN: '秋季',
  WINTER: '冬季',
  YEAR_ROUND: '全年',
};

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [origins, setOrigins] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: '',
    originId: '',
    price: '',
    season: 'SPRING',
    description: '',
    imageUrl: '',
  });

  const load = () => {
    api.get<any>('/farmer/products?pageSize=100').then((d: any) => setProducts(d.list || []));
  };

  useEffect(() => {
    load();
    api.get<any[]>('/origins').then(setOrigins);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/farmer/products', {
        ...form,
        price: parseFloat(form.price),
      });
      alert('商品创建成功');
      setShowModal(false);
      setForm({
        name: '',
        category: '',
        originId: '',
        price: '',
        season: 'SPRING',
        description: '',
        imageUrl: '',
      });
      load();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const toggleActive = async (p: any) => {
    try {
      await api.put(`/farmer/products/${p.id}`, { isActive: !p.isActive });
      load();
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div>
      <div className="admin-header">
        <h1>🛒 商品管理</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + 新增商品
        </button>
      </div>
      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>名称</th>
              <th>分类</th>
              <th>产地</th>
              <th>价格</th>
              <th>季节</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p: any) => (
              <tr key={p.id}>
                <td style={{ fontWeight: 500 }}>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.origin?.name}</td>
                <td style={{ color: '#e63946', fontWeight: 600 }}>¥{p.price}</td>
                <td>{seasonMap[p.season] || p.season}</td>
                <td>
                  <button
                    className={`btn btn-sm ${p.isActive ? 'btn-outline' : 'btn-primary'}`}
                    onClick={() => toggleActive(p)}
                  >
                    {p.isActive ? '下架' : '上架'}
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                  暂无商品数据
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>新增商品</h3>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>商品名称 *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="请输入商品名称"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>分类 *</label>
                  <input
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="如：蔬菜、水果"
                  />
                </div>
                <div className="form-group">
                  <label>季节 *</label>
                  <select
                    value={form.season}
                    onChange={(e) => setForm({ ...form, season: e.target.value })}
                  >
                    <option value="SPRING">春季</option>
                    <option value="SUMMER">夏季</option>
                    <option value="AUTUMN">秋季</option>
                    <option value="WINTER">冬季</option>
                    <option value="YEAR_ROUND">全年</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>产地 *</label>
                <select
                  required
                  value={form.originId}
                  onChange={(e) => setForm({ ...form, originId: e.target.value })}
                >
                  <option value="">请选择产地</option>
                  {origins.map((o: any) => (
                    <option key={o.id} value={o.id}>
                      {o.name} - {o.province}{o.city}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>价格 *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="请输入价格"
                />
              </div>
              <div className="form-group">
                <label>商品图片URL *</label>
                <input
                  required
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="form-group">
                <label>商品描述</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="请输入商品描述"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>
                  取消
                </button>
                <button type="submit" className="btn btn-primary">
                  提交
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
