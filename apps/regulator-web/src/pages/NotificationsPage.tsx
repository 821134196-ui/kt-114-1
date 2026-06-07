import { useEffect, useState } from 'react';
import api from '@agri/api-client';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const load = () => {
    const url = unreadOnly ? '/notifications?unreadOnly=true' : '/notifications';
    api.get<any>(url).then((data) => setNotifications(data || []));
  };

  useEffect(() => {
    load();
  }, [unreadOnly]);

  const markAsRead = async (id: string) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (e: any) {
      alert(e.message);
    }
  };

  const getTypeBadge = (targetType: string) => {
    const map: Record<string, { text: string; cls: string }> = {
      RECALL: { text: '召回通知', cls: 'badge-red' },
      WARNING: { text: '警告', cls: 'badge-orange' },
      INFO: { text: '信息', cls: 'badge-blue' },
      FARMER: { text: '农户通知', cls: 'badge-red' },
      CONSUMER: { text: '消费者通知', cls: 'badge-blue' },
    };
    const cfg = map[targetType] || { text: targetType, cls: 'badge-grey' };
    return <span className={`badge ${cfg.cls}`}>{cfg.text}</span>;
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div>
      <div className="admin-header">
        <h1 style={{ color: '#4e342e' }}>
          🔔 通知中心
          {unreadCount > 0 && (
            <span
              className="badge badge-red"
              style={{ marginLeft: 10, fontSize: '13px' }}
            >
              {unreadCount} 条未读
            </span>
          )}
        </h1>
        <label className="checkbox" style={{ fontSize: '14px' }}>
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
          />
          仅显示未读
        </label>
      </div>

      {notifications.length === 0 ? (
        <div className="empty">
          <div className="icon">📭</div>
          暂无通知
        </div>
      ) : (
        notifications.map((n) => (
          <div
            key={n.id}
            className={`notification-item ${n.read ? 'read' : ''}`}
            style={{ borderLeftColor: n.read ? '#ccc' : '#6d4c41' }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <strong style={{ fontSize: '15px', color: '#333' }}>
                  {n.recall?.title || '系统通知'}
                </strong>
                {getTypeBadge(n.targetType)}
                {!n.read && (
                  <span className="badge badge-red" style={{ fontSize: '11px' }}>
                    未读
                  </span>
                )}
              </div>
              <div className="msg">{n.message}</div>
              <div className="time">
                {new Date(n.sentAt || n.createdAt).toLocaleString()}
              </div>
            </div>
            {!n.read && (
              <button
                className="btn btn-sm btn-outline"
                style={{ borderColor: '#6d4c41', color: '#6d4c41' }}
                onClick={() => markAsRead(n.id)}
              >
                标记已读
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}
