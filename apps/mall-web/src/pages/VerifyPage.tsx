import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@agri/api-client';

export default function VerifyPage() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await api.get<any>(`/trace/verify/${code.trim()}`);
      setResult(data);
    } catch (e: any) {
      setError(e.message || '验证失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">🔍 溯源码验真</h1>
      <p style={{ color: '#666', marginBottom: '24px' }}>
        扫描产品包装上的二维码，或手动输入溯源码，即可验证产品真伪并查看完整溯源链信息。
      </p>

      <form onSubmit={handleVerify} className="verify-input">
        <input
          type="text"
          placeholder="请输入或扫描溯源码"
          value={code}
          onChange={e => setCode(e.target.value)}
          style={{ fontSize: '18px', padding: '16px 20px' }}
        />
        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
          {loading ? '验证中...' : '立即验证'}
        </button>
      </form>

      <div style={{ marginTop: '12px', color: '#888', fontSize: '13px' }}>
        💡 示例溯源码：AGRI20240601TMT001、AGRI20240515HG001、AGRI20240320TEA001
      </div>

      {error && (
        <div style={{
          marginTop: '24px', padding: '24px', background: '#ffebee',
          borderRadius: '12px', color: '#c62828', textAlign: 'center'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>❌</div>
          <h3 style={{ marginBottom: '8px' }}>验证失败</h3>
          <p>{error}</p>
        </div>
      )}

      {result && !error && (
        <div style={{ marginTop: '24px' }}>
          <div style={{
            padding: '24px', background: '#e8f5e9',
            borderRadius: '12px', color: '#1b5e20', marginBottom: '20px',
            display: 'flex', alignItems: 'center', gap: '16px'
          }}>
            <div style={{ fontSize: '48px' }}>✅</div>
            <div>
              <h3 style={{ marginBottom: '8px' }}>溯源码验证通过</h3>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '14px' }}>
                <span>该溯源码累计被查询：<strong>{result.verifyCount}</strong> 次</span>
                {result.isRecalled && (
                  <span style={{ color: '#c62828', background: '#ffebee', padding: '2px 10px', borderRadius: '10px' }}>
                    ⚠️ 该批次已被召回
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="stats-row">
            <div className="stat-card">
              <div className="label">产品名称</div>
              <div className="value" style={{ fontSize: '18px' }}>{result.batch?.product?.name}</div>
            </div>
            <div className="stat-card">
              <div className="label">批次号</div>
              <div className="value" style={{ fontSize: '16px' }}>{result.batch?.batchNo}</div>
            </div>
            <div className="stat-card">
              <div className="label">生产农户</div>
              <div className="value" style={{ fontSize: '16px' }}>{result.batch?.farmer?.farmName}</div>
            </div>
            <div className="stat-card">
              <div className="label">溯源节点</div>
              <div className="value">{result.batch?.traceNodes?.length || 0}</div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => navigate(`/trace/${code.trim()}`)}
            >
              🔗 查看完整溯源链
            </button>
          </div>

          {result.isRecalled && result.recallInfo && (
            <div className="warning-box">
              <h4>⚠️ 召回通知</h4>
              <p style={{ fontSize: '14px', lineHeight: '1.7', color: '#333' }}>
                {result.recallInfo.recall?.title}
              </p>
              <p style={{ fontSize: '13px', color: '#666', marginTop: '8px' }}>
                召回原因：{result.recallInfo.recall?.reason}
              </p>
              {result.recallInfo.recall?.publishedAt && (
                <p style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>
                  发布时间：{new Date(result.recallInfo.recall.publishedAt).toLocaleString()}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
