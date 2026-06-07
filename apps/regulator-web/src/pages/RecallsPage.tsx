import { useEffect, useState } from 'react';
import api from '@agri/api-client';

export default function RecallsPage() {
  const [recalls, setRecalls] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', reason: '', batchIds: [] as string[] });
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const load = () => {
    api.get<any>('/recalls?pageSize=100').then((d) => setRecalls(d.list || []));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!searchKeyword.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    api
      .get<any>(`/affected-batches/search?keyword=${encodeURIComponent(searchKeyword)}`)
      .then((data) => setSearchResults(data || []))
      .finally(() => setSearching(false));
  }, [searchKeyword]);

  const toggleBatch = (batchId: string) => {
    setForm((prev) => ({
      ...prev,
      batchIds: prev.batchIds.includes(batchId)
        ? prev.batchIds.filter((id) => id !== batchId)
        : [...prev.batchIds, batchId],
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.reason || form.batchIds.length === 0) {
      alert('请填写完整信息并选择批次');
      return;
    }
    try {
      await api.post('/recalls', form);
      alert('召回创建成功');
      setShowModal(false);
      setForm({ title: '', reason: '', batchIds: [] });
      setSearchKeyword('');
      setSearchResults([]);
      load();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const publish = async (id: string) => {
    if (!confirm('确定发布此召回吗？发布后相关批次将标记为已召回，并向相关方发送通知。')) return;
    try {
      await api.post(`/recalls/${id}/publish`);
      alert('召回发布成功');
      load();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const resolve = async (id: string) => {
    if (!confirm('确定将此召回标记为已解决吗？')) return;
    try {
      await api.post(`/recalls/${id}/resolve`);
      alert('召回已标记为已解决');
      load();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const statusMap: Record<string, { text: string; cls: string }> = {
    DRAFT: { text: '草稿', cls: 'badge-grey' },
    PUBLISHED: { text: '已发布', cls: 'badge-red' },
    RESOLVED: { text: '已解决', cls: 'badge-green' },
  };

  return (
    <div>
      <div className="admin-header">
        <h1 style={{ color: '#4e342e' }}>📢 召回管理</h1>
        <button
          className="btn btn-primary"
          style={{ background: '#6d4c41' }}
          onClick={() => setShowModal(true)}
        >
          + 发起召回
        </button>
      </div>

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>召回编号</th>
              <th>原因</th>
              <th>状态</th>
              <th>涉及批次</th>
              <th>创建时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {recalls.map((r) => (
              <tr key={r.id}>
                <td style={{ fontFamily: 'monospace', fontWeight: 500 }}>
                  {r.title}
                </td>
                <td>{r.reason}</td>
                <td>
                  <span className={`badge ${statusMap[r.status]?.cls || 'badge-grey'}`}>
                    {statusMap[r.status]?.text || r.status}
                  </span>
                </td>
                <td>
                  {r.batches?.length || 0} 个批次
                  {r.batches?.length > 0 && (
                    <div style={{ fontSize: '12px', color: '#888', marginTop: 4 }}>
                      {r.batches
                        .slice(0, 2)
                        .map((b: any) => b.batch?.batchNo)
                        .join('、')}
                      {r.batches.length > 2 && ` 等`}
                    </div>
                  )}
                </td>
                <td style={{ color: '#888', fontSize: '13px' }}>
                  {new Date(r.createdAt).toLocaleString()}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {r.status === 'DRAFT' && (
                      <button
                        className="btn btn-sm"
                        style={{ background: '#6d4c41', color: 'white' }}
                        onClick={() => publish(r.id)}
                      >
                        发布
                      </button>
                    )}
                    {r.status === 'PUBLISHED' && (
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => resolve(r.id)}
                      >
                        解决
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {recalls.length === 0 && (
              <tr>
                <td colSpan={6} className="empty">
                  <div className="icon">📋</div>
                  暂无召回记录
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 700 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ color: '#4e342e' }}>发起召回</h3>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>召回标题 *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="如：XX批次产品质量问题召回"
                />
              </div>
              <div className="form-group">
                <label>召回原因 *</label>
                <textarea
                  required
                  rows={3}
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="请详细说明召回原因"
                />
              </div>
              <div className="form-group">
                <label>搜索批次 *</label>
                <input
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="输入批次号、溯源码或商品名称搜索"
                />
                {searching && (
                  <div style={{ fontSize: '13px', color: '#888', marginTop: 8 }}>搜索中...</div>
                )}
                {searchResults.length > 0 && (
                  <div
                    style={{
                      marginTop: 12,
                      maxHeight: 200,
                      overflowY: 'auto',
                      border: '1px solid #eee',
                      borderRadius: 8,
                      padding: 8,
                    }}
                  >
                    {searchResults.map((b) => (
                      <label
                        key={b.id}
                        className="checkbox"
                        style={{
                          display: 'flex',
                          padding: '8px 4px',
                          borderBottom: '1px solid #f5f5f5',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={form.batchIds.includes(b.id)}
                          onChange={() => toggleBatch(b.id)}
                        />
                        <div>
                          <div style={{ fontWeight: 500 }}>
                            {b.batchNo} - {b.product?.name}
                          </div>
                          <div style={{ fontSize: '12px', color: '#888' }}>
                            溯源码: {b.traceCode} | 农户: {b.farmer?.farmName || '-'}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
                {form.batchIds.length > 0 && (
                  <div style={{ marginTop: 8, fontSize: '13px', color: '#4e342e' }}>
                    已选择 {form.batchIds.length} 个批次
                  </div>
                )}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>
                  取消
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ background: '#6d4c41' }}
                >
                  创建召回
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
