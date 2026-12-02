import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { employeeAPI } from '../../services/api';
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  MessageSquare,
  Send,
  CheckCircle2,
  Reply,
  MailCheck,
} from 'lucide-react';

export const EmployeeNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [sentMessages, setSentMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'UNREAD' | 'SENT'

  // Composer State (Employee -> Admin)
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState('');
  const [sendError, setSendError] = useState('');
  const titleInputRef = useRef(null);

  const fetchNotifs = async () => {
    try {
      setLoading(true);
      const [inboxRes, sentRes] = await Promise.all([
        employeeAPI.getNotifications(),
        employeeAPI.getSentNotifications().catch(() => ({ success: false })),
      ]);
      if (inboxRes.success) setNotifications(inboxRes.notifications || []);
      if (sentRes.success) setSentMessages(sentRes.messages || []);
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

  const handleReplyToAdmin = (notif) => {
    setTitle(notif.title?.startsWith('Re:') ? notif.title : `Re: ${notif.title || 'Admin Message'}`);
    titleInputRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendToAdmin = async (e) => {
    e.preventDefault();
    setSendError('');
    setSendSuccess('');
    if (!title.trim() || !message.trim()) {
      setSendError('Please enter a subject and message.');
      return;
    }
    try {
      setSending(true);
      const res = await employeeAPI.sendMessageToAdmin({
        title: title.trim(),
        message: message.trim(),
      });
      if (res.success) {
        setSendSuccess(res.message || 'Message sent to Admin!');
        setTitle('');
        setMessage('');
        const sentRes = await employeeAPI.getSentNotifications().catch(() => null);
        if (sentRes?.success) setSentMessages(sentRes.messages || []);
      }
    } catch (err) {
      setSendError(err.message || 'Failed to send message to Admin.');
    } finally {
      setSending(false);
    }
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const filteredList = useMemo(() => {
    if (filter === 'UNREAD') return notifications.filter((n) => !n.isRead);
    return notifications;
  }, [notifications, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-[#00FFC6]" />
            <span>Admin &amp; Employee Messages</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Read direct messages from Admin and send replies or questions directly back to Admin.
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

      {/* Employee -> Admin Message Composer */}
      <form
        onSubmit={handleSendToAdmin}
        className="p-5 rounded-3xl bg-[#0F172A] border border-cyan-500/30 shadow-harbor-sm space-y-3.5 text-xs"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
          <Send className="w-4 h-4 text-[#00FFC6]" />
          <h2 className="text-sm font-black text-white">Send Message / Reply to Admin</h2>
        </div>

        {sendSuccess && (
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{sendSuccess}</span>
          </div>
        )}
        {sendError && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{sendError}</span>
          </div>
        )}

        <div>
          <label className="block font-bold text-slate-300 mb-1">Subject / Title *</label>
          <input
            ref={titleInputRef}
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Question about Data Analyst Power BI project"
            className="w-full p-2.5 rounded-xl bg-[#0B0F1A] border border-slate-700 text-white focus:outline-none focus:border-[#00FFC6]"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-300 mb-1">Message *</label>
          <textarea
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message or update for Admin..."
            className="w-full p-3 rounded-xl bg-[#0B0F1A] border border-slate-700 text-white focus:outline-none focus:border-[#00FFC6]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={sending}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0EA5E9] to-[#00FFC6] text-black font-black text-xs flex items-center gap-2 shadow-neon-glow hover:brightness-110 transition disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sending ? 'Sending...' : 'Send Message to Admin'}</span>
          </button>
        </div>
      </form>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'ALL', label: `Inbox from Admin (${notifications.length})` },
          { id: 'UNREAD', label: `Unread (${unreadCount})` },
          { id: 'SENT', label: `Sent to Admin (${sentMessages.length})` },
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
        <div className="min-h-[30vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#00FFC6]"></div>
        </div>
      ) : filter === 'SENT' ? (
        sentMessages.length === 0 ? (
          <div className="p-10 text-center bg-[#0F172A] border border-[#334155] rounded-3xl text-slate-400 text-xs">
            No messages sent to Admin yet.
          </div>
        ) : (
          <div className="space-y-3">
            {sentMessages.map((log) => {
              const d = log.details || {};
              return (
                <div key={log.id} className="p-4 rounded-2xl border bg-[#0F172A] border-cyan-500/25 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white text-sm flex items-center gap-2">
                      <MailCheck className="w-4 h-4 text-[#00FFC6]" />
                      <span>{d.title || 'Message'}</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-300 whitespace-pre-wrap">{d.message}</p>
                </div>
              );
            })}
          </div>
        )
      ) : filteredList.length === 0 ? (
        <div className="p-12 text-center bg-[#0F172A] border border-[#334155] rounded-3xl text-slate-400 text-xs">
          No messages from Admin yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-2xl border transition flex items-start justify-between gap-4 text-xs ${
                n.isRead
                  ? 'bg-[#0F172A]/80 border-slate-800 text-slate-400'
                  : 'bg-[#17122B] border-purple-500/50 text-slate-100 shadow-lg'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-white text-sm">{n.title}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-mono font-bold">
                    <MessageSquare className="w-3 h-3" />
                    <span>From Admin</span>
                  </span>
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
                <button
                  type="button"
                  onClick={() => handleReplyToAdmin(n)}
                  className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] flex items-center gap-1 transition"
                >
                  <Reply className="w-3 h-3" />
                  <span>Reply</span>
                </button>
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
