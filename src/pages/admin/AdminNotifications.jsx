import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adminPortalAPI } from '../../services/api';
import { PRIMARY_SKILLS_LIST } from '../../constants/skills';
import {
  Bell,
  Check,
  ExternalLink,
  AlertCircle,
  Send,
  Users,
  CheckCircle2,
  Search,
  MailCheck,
  RefreshCw,
  Reply,
  MessageSquare,
  Trash2,
} from 'lucide-react';

export const AdminNotifications = () => {
  const [searchParams] = useSearchParams();
  const [notifications, setNotifications] = useState([]);
  const [sentMessages, setSentMessages] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('alerts'); // 'alerts' | 'sent'

  // Composer State
  const [recipientMode, setRecipientMode] = useState('SELECTED'); // 'SELECTED' | 'SKILL' | 'ALL'
  const [selectedEmpIds, setSelectedEmpIds] = useState([]);
  const [empSearch, setEmpSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('Data Analyst');
  const [priorityType, setPriorityType] = useState('ADMIN_MESSAGE');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('/employee/tasks');
  const [sending, setSending] = useState(false);
  const [sendFeedback, setSendFeedback] = useState('');
  const [sendError, setSendError] = useState('');

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [notifRes, sentRes, empRes] = await Promise.all([
        adminPortalAPI.getNotifications(),
        adminPortalAPI.getSentNotifications().catch(() => ({ success: false })),
        adminPortalAPI.getEmployees().catch(() => ({ success: false })),
      ]);
      if (notifRes.success) setNotifications(notifRes.notifications || []);
      if (sentRes.success) setSentMessages(sentRes.messages || []);
      if (empRes.success) setEmployees(empRes.employees || []);
    } catch (err) {
      setError(err.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    const replyTo = searchParams.get('replyTo');
    if (replyTo) {
      setRecipientMode('SELECTED');
      setSelectedEmpIds((prev) => (prev.includes(replyTo) ? prev : [replyTo]));
    }
  }, [searchParams]);

  const handleDeleteNotification = async (id) => {
    try {
      const res = await adminPortalAPI.deleteNotification(id);
      if (res.success) {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }
    } catch (err) {
      setError(err.message || 'Failed to delete notification.');
    }
  };

  const handleDeleteSentMessage = async (id) => {
    try {
      const res = await adminPortalAPI.deleteSentNotification(id);
      if (res.success) {
        setSentMessages((prev) => prev.filter((m) => m.id !== id));
      }
    } catch (err) {
      setError(err.message || 'Failed to delete sent message.');
    }
  };

  const handleQuickReplyToEmployee = (notif) => {
    let targetId = '';
    try {
      if (notif.link && notif.link.includes('replyTo=')) {
        const q = notif.link.split('?')[1] || '';
        targetId = new URLSearchParams(q).get('replyTo') || '';
      }
    } catch {}
    if (targetId) {
      setRecipientMode('SELECTED');
      setSelectedEmpIds([targetId]);
    }
    const cleanOrigTitle = String(notif.title || '').replace(/^\[From [^\]]+\]\s*/, '');
    setTitle(cleanOrigTitle.startsWith('Re:') ? cleanOrigTitle : `Re: ${cleanOrigTitle || 'Employee Message'}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredEmployees = useMemo(() => {
    const q = empSearch.trim().toLowerCase();
    return employees.filter((e) => {
      if (!q) return true;
      return (
        (e.name || '').toLowerCase().includes(q) ||
        (e.employeeId || '').toLowerCase().includes(q) ||
        (e.primarySkill || '').toLowerCase().includes(q) ||
        (e.email || '').toLowerCase().includes(q)
      );
    });
  }, [employees, empSearch]);

  const toggleEmployee = (id) => {
    setSelectedEmpIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleMarkRead = async (id) => {
    try {
      await adminPortalAPI.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (e) {}
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    setSendError('');
    setSendFeedback('');

    if (recipientMode === 'SELECTED' && selectedEmpIds.length === 0) {
      setSendError('Please select at least one employee from the list.');
      return;
    }

    try {
      setSending(true);
      const res = await adminPortalAPI.sendMessageToEmployees({
        recipientMode,
        employeeProfileIds: selectedEmpIds,
        skillFilter,
        title: title.trim(),
        message: message.trim(),
        link,
        priorityType,
      });
      if (res.success) {
        setSendFeedback(res.message || `Sent to ${res.sentCount} employee(s).`);
        setTitle('');
        setMessage('');
        setSelectedEmpIds([]);
        const sentRes = await adminPortalAPI.getSentNotifications().catch(() => null);
        if (sentRes?.success) setSentMessages(sentRes.messages || []);
      }
    } catch (err) {
      setSendError(err.message || 'Failed to send notification.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-amber-400" />
            <span>Notifications &amp; Employee Messaging</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Send direct messages to selected employees, skill teams, or all staff — delivered straight to their Employee Notifications.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchAll}
          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Send Message Composer */}
      <form
        onSubmit={handleSendMessage}
        className="p-5 sm:p-6 rounded-3xl bg-[#0F172A] border border-purple-500/30 shadow-harbor-sm space-y-4"
      >
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-[#00FFC6]" />
            <h2 className="text-sm font-black text-white">Send Message / Notification to Employee(s)</h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'SELECTED', label: 'Specific Employee(s)' },
              { id: 'SKILL', label: 'By Skill Group' },
              { id: 'ALL', label: 'All Active Employees' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setRecipientMode(m.id)}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition ${
                  recipientMode === m.id
                    ? 'bg-gradient-to-r from-[#A855F7] to-[#C084FC] text-white border-purple-400/50'
                    : 'bg-[#0B0F1A] text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {sendFeedback && (
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{sendFeedback}</span>
          </div>
        )}
        {sendError && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{sendError}</span>
          </div>
        )}

        {/* Target Recipient Picker */}
        {recipientMode === 'SELECTED' && (
          <div className="p-3.5 rounded-2xl bg-[#0B0F1A] border border-slate-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                <span>Select Employees ({selectedEmpIds.length} selected)</span>
              </span>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={empSearch}
                  onChange={(e) => setEmpSearch(e.target.value)}
                  placeholder="Search name, EMP ID, or skill..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0F172A] border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {filteredEmployees.map((emp) => {
                const checked = selectedEmpIds.includes(emp.id);
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => toggleEmployee(emp.id)}
                    className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                      checked
                        ? 'bg-cyan-950/40 border-[#00FFC6]/60 text-white'
                        : 'bg-[#0F172A]/80 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{emp.name}</p>
                      <p className="text-[10px] font-mono text-slate-400 truncate">
                        {emp.employeeId} • {emp.primarySkill}
                      </p>
                    </div>
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-black shrink-0 ${
                        checked
                          ? 'bg-[#00FFC6] text-black'
                          : 'border border-slate-600 text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                  </button>
                );
              })}
              {filteredEmployees.length === 0 && (
                <p className="text-xs text-slate-500 col-span-full py-2 text-center">No matching employees.</p>
              )}
            </div>
          </div>
        )}

        {recipientMode === 'SKILL' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Target Skill Team</label>
              <select
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#0B0F1A] border border-slate-700 text-white focus:outline-none focus:border-purple-400"
              >
                {PRIMARY_SKILLS_LIST.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <p className="text-[11px] text-slate-400 p-2.5 rounded-xl bg-[#0B0F1A] border border-slate-800 w-full">
                All active employees in <b className="text-cyan-300">{skillFilter}</b> will receive this notification.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-300 mb-1">Notification Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Data Analyst Power BI Dashboard Review Needed"
              className="w-full p-2.5 rounded-xl bg-[#0B0F1A] border border-slate-700 text-white focus:outline-none focus:border-purple-400"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-300 mb-1">Notification Type</label>
            <select
              value={priorityType}
              onChange={(e) => setPriorityType(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#0B0F1A] border border-slate-700 text-white focus:outline-none focus:border-purple-400"
            >
              <option value="ADMIN_MESSAGE">Direct Message</option>
              <option value="ANNOUNCEMENT">Announcement</option>
              <option value="TASK_ALERT">Task Alert</option>
            </select>
          </div>
        </div>

        <div className="text-xs">
          <label className="block font-bold text-slate-300 mb-1">Message Content *</label>
          <textarea
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write instructions, project notes, or deadline updates for the employee(s)..."
            className="w-full p-3 rounded-xl bg-[#0B0F1A] border border-slate-700 text-white focus:outline-none focus:border-purple-400"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-bold">Action Link:</span>
            <select
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-[#0B0F1A] border border-slate-700 text-slate-200 text-xs focus:outline-none"
            >
              <option value="/employee/tasks">My Tasks</option>
              <option value="/employee/skills">My Skills &amp; Workspace</option>
              <option value="/employee/projects">My Projects</option>
              <option value="/employee/notifications">Notifications</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0EA5E9] to-[#00FFC6] text-black font-black text-xs flex items-center gap-2 shadow-neon-glow hover:brightness-110 transition disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sending ? 'Sending Notification...' : 'Send Notification'}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-800 rounded-2xl text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Alerts / Sent Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('alerts')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'alerts'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          System Alerts ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sent')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
            activeTab === 'sent'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <MailCheck className="w-3.5 h-3.5" />
          <span>Sent Employee Messages ({sentMessages.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="min-h-[30vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-400"></div>
        </div>
      ) : activeTab === 'sent' ? (
        sentMessages.length === 0 ? (
          <div className="p-10 text-center bg-[#0F172A] border border-[#334155] rounded-3xl text-slate-400 text-xs">
            No messages sent to employees yet.
          </div>
        ) : (
          <div className="space-y-3">
            {sentMessages.map((log) => {
              const d = log.details || {};
              const recips = Array.isArray(d.recipients) ? d.recipients : [];
              return (
                <div
                  key={log.id}
                  className="p-4 rounded-2xl border bg-[#0F172A] border-cyan-500/25 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{d.title || 'Message'}</span>
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-mono text-[10px]">
                        Sent to {d.sentCount || recips.length} employee(s)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteSentMessage(log.id)}
                        title="Delete sent message"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-slate-300">{d.message}</p>
                  {recips.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {recips.slice(0, 12).map((r, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300"
                        >
                          {r.name} ({r.employeeId})
                        </span>
                      ))}
                      {recips.length > 12 && (
                        <span className="text-[10px] font-mono text-slate-400">
                          +{recips.length - 12} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : notifications.length === 0 ? (
        <div className="p-12 text-center bg-[#0F172A] border border-[#334155] rounded-3xl text-slate-400 text-xs">
          No active admin notifications.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-2xl border transition flex items-start justify-between gap-4 text-xs ${
                n.isRead
                  ? 'bg-[#0F172A]/80 border-slate-800 text-slate-400'
                  : 'bg-[#131B2E] border-amber-500/40 text-slate-200'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-white text-sm">{n.title}</span>
                  {n.type === 'EMPLOYEE_MESSAGE' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/20 text-[#00FFC6] border border-cyan-500/30 text-[10px] font-mono font-bold">
                      <MessageSquare className="w-3 h-3" />
                      <span>From Employee</span>
                    </span>
                  )}
                  {!n.isRead && (
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  )}
                </div>
                <p className="text-xs text-slate-300 whitespace-pre-wrap">{n.message}</p>
                <p className="text-[10px] text-slate-500 font-mono">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {n.type === 'EMPLOYEE_MESSAGE' && (
                  <button
                    type="button"
                    onClick={() => handleQuickReplyToEmployee(n)}
                    className="px-2.5 py-1 rounded-xl bg-cyan-950/70 text-[#00FFC6] border border-cyan-500/30 font-bold text-[11px] hover:brightness-110 flex items-center gap-1"
                  >
                    <Reply className="w-3 h-3" />
                    <span>Reply</span>
                  </button>
                )}
                {n.link && !n.link.startsWith('/admin/notifications') && (
                  <Link
                    to={n.link}
                    className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
                {!n.isRead && (
                  <button
                    onClick={() => handleMarkRead(n.id)}
                    className="px-2.5 py-1 rounded-xl bg-amber-950/60 text-amber-300 border border-amber-500/30 font-bold text-[11px] hover:brightness-110 flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" />
                    <span>Mark Read</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteNotification(n.id)}
                  title="Delete notification"
                  className="p-2 rounded-xl bg-rose-950/40 text-rose-400 border border-rose-500/30 hover:bg-rose-900/50 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
