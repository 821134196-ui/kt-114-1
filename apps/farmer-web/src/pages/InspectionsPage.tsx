import { useEffect, useState } from 'react';
import api from '@agri/api-client';

export default function InspectionsPage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    reportNo: '',
    inspector: '',
    inspectionDate: '',
    result: 'PASS',
    items: '{}',
    reportUrl: '',
    agency: '',
  });

  useEffect(() => {
    api.get<any>('/farmer/batches?pageSize=100').then((d: any) => setBatches(d.list || []));
  }, []);

  const loadReports = async (batchId: string) => {
    const data = await api.get<any[]>(`/farmer/batches/${batchId}/inspections`);
    setReports(data || []);
  };

  const selectBatch = async (b: any) => {
    setSelectedBatch(b);
    loadReports(b.id);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    try {
      let items: any = {};
      try {
        items = JSON.parse(form.items || '{}');
      } catch {
        items = {};
      }
      await api.post(`/farmer/batches/${selectedBatch.id}/inspections`, {
        reportNo: form.reportNo,
        inspector: form.inspector,
        inspectedAt: form.inspectionDate,
        result: form.result,
        items,
        reportUrl: form.reportUrl,
        agency: form.agency,
      });
      alert('质检报告上传成功');
      setShowModal(false);
      setForm({
        reportNo: '',
        inspector: '',
        inspectionDate: '',
        result: 'PASS',
        items: '{}',
        reportUrl: '',
        agency: '',
      });
      loadReports(selectedBatch.id);
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div>
      <div className="admin-header">
        <h1>🧪 质检报告</h1>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20 }}>
        <div className="card" style={{ padding: 16 }}>
          <h3 style={{ marginBottom: 12, fontSize: 16, color: '#1b4332' }}>选择批次</h3>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              maxHeight: 500,
              overflowY: 'auto',
            }}
          >
            {batches.map((b: any) => (
              <button
                key={b.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  textAlign: 'left',
                  background: selectedBatch?.id === b.id ? '#e8f5e9' : '#f8faf8',
                  border: selectedBatch?.id === b.id ? '1px solid #2d6a4f' : '1px solid #eee',
                }}
                onClick={() => selectBatch(b)}
              >
                <div style={{ fontWeight: 500, fontSize: 13 }}>{b.product?.name}</div>
                <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#666', marginTop: 4 }}>
                  {b.batchNo}
                </div>
              </button>
            ))}
            {batches.length === 0 && (
              <div style={{ textAlign: 'center', padding: 20, color: '#999', fontSize: 13 }}>
                暂无批次
              </div>
            )}
          </div>
        </div>
        <div>
          {selectedBatch ? (
            <>
              <div className="card" style={{ padding: 20, marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: 18, color: '#1b4332' }}>{selectedBatch.product?.name}</h3>
                    <div style={{ color: '#666', fontSize: 14, marginTop: 6 }}>
                      批次号：{selectedBatch.batchNo} · 溯源码：
                      <span style={{ color: '#2d6a4f' }}>{selectedBatch.traceCode}</span>
                    </div>
                  </div>
                  <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    + 上传质检报告
                  </button>
                </div>
              </div>
              <h3 className="section-title">已上传报告 ({reports.length})</h3>
              {reports.length === 0 ? (
                <div className="empty">
                  <div className="icon">📋</div>
                  <p>暂无质检报告</p>
                </div>
              ) : (
                reports.map((r: any) => (
                  <div key={r.id} className="inspection-report">
                    <h4>
                      {r.result} · {r.reportNo}
                    </h4>
                    <div
                      style={{
                        fontSize: 13,
                        color: '#666',
                        display: 'flex',
                        gap: 16,
                        flexWrap: 'wrap',
                      }}
                    >
                      {r.agency && <span>检测机构：{r.agency}</span>}
                      <span>检测员：{r.inspector}</span>
                      <span>检测日期：{new Date(r.inspectedAt).toLocaleDateString('zh-CN')}</span>
                      {r.reportUrl && (
                        <a href={r.reportUrl} target="_blank" style={{ color: '#1565c0' }}>
                          查看报告链接
                        </a>
                      )}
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
                ))
              )}
            </>
          ) : (
            <div className="empty">
              <div className="icon">👈</div>
              <p>请先选择一个批次</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>上传质检报告</h3>
            <form onSubmit={submit}>
              <div className="form-row">
                <div className="form-group">
                  <label>报告编号 *</label>
                  <input
                    required
                    value={form.reportNo}
                    onChange={(e) => setForm({ ...form, reportNo: e.target.value })}
                    placeholder="请输入报告编号"
                  />
                </div>
                <div className="form-group">
                  <label>检测机构 *</label>
                  <input
                    required
                    value={form.agency}
                    onChange={(e) => setForm({ ...form, agency: e.target.value })}
                    placeholder="请输入检测机构"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>检测员</label>
                  <input
                    value={form.inspector}
                    onChange={(e) => setForm({ ...form, inspector: e.target.value })}
                    placeholder="请输入检测员"
                  />
                </div>
                <div className="form-group">
                  <label>检测日期 *</label>
                  <input
                    required
                    type="date"
                    value={form.inspectionDate}
                    onChange={(e) => setForm({ ...form, inspectionDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>检测结果 *</label>
                  <select
                    value={form.result}
                    onChange={(e) => setForm({ ...form, result: e.target.value })}
                  >
                    <option value="PASS">PASS (合格)</option>
                    <option value="FAIL">FAIL (不合格)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>报告链接</label>
                  <input
                    value={form.reportUrl}
                    onChange={(e) => setForm({ ...form, reportUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </div>
              <div className="form-group">
                <label>检测项 (JSON格式)</label>
                <textarea
                  rows={4}
                  value={form.items}
                  onChange={(e) => setForm({ ...form, items: e.target.value })}
                  placeholder='{"农残": "未检出", "重金属铅": "0.02mg/kg"}'
                  style={{ fontFamily: 'monospace', fontSize: 13 }}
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
