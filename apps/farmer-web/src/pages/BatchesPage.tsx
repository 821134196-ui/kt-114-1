import { useEffect, useState } from 'react';
import api from '@agri/api-client';

const statusMap: Record<string, string> = {
  GROWING: '种植中',
  HARVESTED: '已采收',
  PROCESSING: '加工中',
  SHIPPING: '发货中',
  ON_SALE: '在售',
  SOLD_OUT: '售罄',
  RECALLED: '已召回',
};

const statusBadgeClass: Record<string, string> = {
  GROWING: 'badge-blue',
  HARVESTED: 'badge-orange',
  PROCESSING: 'badge-orange',
  SHIPPING: 'badge-purple',
  ON_SALE: 'badge-green',
  SOLD_OUT: 'badge-grey',
  RECALLED: 'badge-red',
};

const nextStatusMap: Record<string, string> = {
  GROWING: 'HARVESTED',
  HARVESTED: 'PROCESSING',
  PROCESSING: 'ON_SALE',
  ON_SALE: 'SOLD_OUT',
};

export default function BatchesPage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    productId: '',
    quantity: '',
    plantDate: '',
    harvestDate: '',
    location: '',
  });
  const [shipBatchId, setShipBatchId] = useState<string | null>(null);
  const [shipForm, setShipForm] = useState({
    logisticsCompany: '',
    trackingNo: '',
  });

  const load = () => {
    api.get<any>('/farmer/batches?pageSize=100').then((d: any) => setBatches(d.list || []));
  };

  useEffect(() => {
    load();
    api.get<any>('/farmer/products?pageSize=100').then((d: any) => setProducts(d.list || []));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/farmer/batches', {
        productId: form.productId,
        quantity: parseInt(form.quantity),
        plantingDate: form.plantDate,
        description: `预计采收: ${form.harvestDate || '待定'}, 产地位置: ${form.location || '未填写'}`,
      });
      alert('批次创建成功，溯源码已自动生成');
      setShowModal(false);
      setForm({
        productId: '',
        quantity: '',
        plantDate: '',
        harvestDate: '',
        location: '',
      });
      load();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    if (!confirm(`确定将批次状态更新为「${statusMap[status]}」吗？`)) return;
    try {
      await api.put(`/farmer/batches/${id}/status`, { status });
      load();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const submitShip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipBatchId) return;
    try {
      await api.post(`/farmer/batches/${shipBatchId}/ship`, {
        carrier: shipForm.logisticsCompany,
        trackingNo: shipForm.trackingNo,
      });
      alert('发货成功');
      setShipBatchId(null);
      setShipForm({
        logisticsCompany: '',
        trackingNo: '',
      });
      load();
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div>
      <div className="admin-header">
        <h1>📦 批次管理</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + 新增批次
        </button>
      </div>
      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>批次号</th>
              <th>商品</th>
              <th>状态</th>
              <th>溯源码</th>
              <th>数量</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {batches.map((b: any) => (
              <tr key={b.id}>
                <td style={{ fontFamily: 'monospace', fontWeight: 500 }}>{b.batchNo}</td>
                <td>{b.product?.name}</td>
                <td>
                  <span className={`badge ${statusBadgeClass[b.status] || ''}`}>
                    {statusMap[b.status] || b.status}
                  </span>
                </td>
                <td style={{ fontFamily: 'monospace', color: '#2d6a4f' }}>{b.traceCode}</td>
                <td>{b.quantity}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {nextStatusMap[b.status] && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => updateStatus(b.id, nextStatusMap[b.status])}
                      >
                        推进到：{statusMap[nextStatusMap[b.status]]}
                      </button>
                    )}
                    {b.status !== 'RECALLED' && b.status !== 'SOLD_OUT' && b.status !== 'SHIPPING' && (
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => setShipBatchId(b.id)}
                      >
                        发货
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {batches.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                  暂无批次数据
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>新增批次</h3>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>关联商品 *</label>
                <select
                  required
                  value={form.productId}
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}
                >
                  <option value="">请选择商品</option>
                  {products.map((p: any) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>数量 *</label>
                  <input
                    required
                    type="number"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    placeholder="请输入数量"
                  />
                </div>
                <div className="form-group">
                  <label>种植日期</label>
                  <input
                    type="date"
                    value={form.plantDate}
                    onChange={(e) => setForm({ ...form, plantDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>预计采收日期</label>
                  <input
                    type="date"
                    value={form.harvestDate}
                    onChange={(e) => setForm({ ...form, harvestDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>种植地点</label>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="请输入种植地点"
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowModal(false)}
                >
                  取消
                </button>
                <button type="submit" className="btn btn-primary">
                  创建批次
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {shipBatchId && (
        <div className="modal-overlay" onClick={() => setShipBatchId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>批次发货</h3>
            <form onSubmit={submitShip}>
              <div className="form-group">
                <label>物流公司 *</label>
                <input
                  required
                  value={shipForm.logisticsCompany}
                  onChange={(e) => setShipForm({ ...shipForm, logisticsCompany: e.target.value })}
                  placeholder="如：顺丰冷链"
                />
              </div>
              <div className="form-group">
                <label>运单号 *</label>
                <input
                  required
                  value={shipForm.trackingNo}
                  onChange={(e) => setShipForm({ ...shipForm, trackingNo: e.target.value })}
                  placeholder="请输入运单号"
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShipBatchId(null)}
                >
                  取消
                </button>
                <button type="submit" className="btn btn-primary">
                  确认发货
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
