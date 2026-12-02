import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { employeeAPI } from '../../services/api';
import { Bell, Check, CheckCheck, ExternalLink, AlertCircle, RefreshCw, MessageSquare } from 'lucide-react';

export const EmployeeNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'UNREAD' | 'ADMIN'

  const fetchNotifs = async () => {
    try {
      setLoading(true);
      const res = await employeeAPI.getNotifications();
      if (res.success) {
        setNotifications(res.notifications || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await employeeAPI.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (e) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await employeeAPI.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (e) {}
  };

  const isAdminMessage = (type = '') =>
    ['ADMIN_MESSAGE', 'ANNOUNCEMENT', 'TASK_ALERT', 'REVIEW_FEEDBACK'].includes(type);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const filteredList = useMemo(() => {
    if (filter === 'UNREAD') return notifications.filter((n) => !n.isRead);
    if (filter === 'ADMIN') return notifications.filter((n) => isAdminMessage(n.type));
    return notifications;
  }, [notifications, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-[#00FFC6]" />
            <span>Notifications &amp; Admin Messages</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Messages from Admin, project assignments, task feedback, and execution alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="px-3 py-1.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/30 text-[#00FFC6] text-xs font-bold flex items-center gap-1.5 transition"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark All Read</span>
            </button>
          )}
          <button
            type="button"
            onClick={fetchNotifs}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'ALL', label: `All (${notifications.length})` },
          { id: 'UNREAD', label: `Unread (${unreadCount})` },
          { id: 'ADMIN', label: 'Messages from Admin' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
              filter === tab.id
                ? 'bg-[#00FFC6]/15 text-[#00FFC6] border-[#00FFC6]/40'
                : 'bg-[#0F172A] text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-800 rounded-2xl text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#00FFC6]"></div>
        </div>
      ) : filteredList.length === 0 ? (
        <div className="p-12 text-center bg-[#0F172A] border border-[#334155] rounded-3xl text-slate-400 text-xs">
          No notifications found in this view.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-2xl border transition flex items-start justify-between gap-4 text-xs ${
                n.isRead
                  ? 'bg-[#0F172A]/80 border-slate-800 text-slate-400'
                  : isAdminMessage(n.type)
                  ? 'bg-[#17122B] border-purple-500/50 text-slate-100 shadow-lg'
                  : 'bg-[#131B2E] border-[#00FFC6]/40 text-slate-200 shadow-neon-glow/10'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-white text-sm">{n.title}</span>
                  {isAdminMessage(n.type) && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-mono font-bold">
                      <MessageSquare className="w-3 h-3" />
                      <span>From Admin</span>
                    </span>
                  )}
                  {!n.isRead && (
                    <span className="w-2 h-2 rounded-full bg-[#00FFC6] animate-pulse" />
                  )}
                </div>
                <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">{n.message}</p>
                <p className="text-[10px] text-slate-500 font-mono">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {n.link && n.link !== '/employee/notifications' && (
                  <Link
                    to={n.link}
                    className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                    title="Open related page"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
                {!n.isRead && (
                  <button
                    onClick={() => handleMarkRead(n.id)}
                    className="px-2.5 py-1 rounded-xl bg-cyan-950 text-[#00FFC6] border border-cyan-500/30 font-bold text-[11px] hover:brightness-110 flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" />
                    <span>Mark Read</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
