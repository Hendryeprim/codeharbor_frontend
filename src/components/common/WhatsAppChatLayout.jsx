import React, { useState, useRef, useEffect } from 'react';
import { getFullImageUrl } from '../../services/api';
import {
  Send,
  Paperclip,
  Image as ImageIcon,
  Video,
  FileText,
  File,
  Download,
  ExternalLink,
  Search,
  CheckCheck,
  X,
  RefreshCw,
  Users,
  MessageCircle,
  Bell,
  Trash2,
} from 'lucide-react';

const formatBytes = (bytes = 0) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatChatTime = (dt) => {
  if (!dt) return '';
  return new Date(dt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const formatChatDate = (dt) => {
  if (!dt) return '';
  const d = new Date(dt);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Today';
  return d.toLocaleDateString();
};

export const WhatsAppChatLayout = ({
  role = 'ADMIN', // 'ADMIN' | 'EMPLOYEE'
  threads = [],
  broadcastLast = null,
  activeThreadId = 'ADMIN',
  onSelectThread,
  activeThreadMeta = null,
  adminOnline = false,
  messages = [],
  systemNotifications = [],
  loadingThreads = false,
  loadingMessages = false,
  sending = false,
  error = '',
  onSendMessage,
  onDeleteMessage,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState('');
  const [lightboxUrl, setLightboxUrl] = useState('');
  const [showSystemAlerts, setShowSystemAlerts] = useState(false);

  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeThreadId]);

  useEffect(() => {
    if (!selectedFile) {
      setFilePreviewUrl('');
      return;
    }
    if (selectedFile.type?.startsWith('image/')) {
      const objUrl = URL.createObjectURL(selectedFile);
      setFilePreviewUrl(objUrl);
      return () => URL.revokeObjectURL(objUrl);
    }
    setFilePreviewUrl('');
  }, [selectedFile]);

  const triggerFilePicker = (accept) => {
    if (!fileInputRef.current) return;
    fileInputRef.current.accept = accept;
    fileInputRef.current.click();
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (sending) return;
    if (!text.trim() && !selectedFile) return;

    const ok = await onSendMessage({ text: text.trim(), file: selectedFile });
    if (ok) {
      setText('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredThreads = threads.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      String(t.name || '').toLowerCase().includes(q) ||
      String(t.employeeId || '').toLowerCase().includes(q) ||
      String(t.primarySkill || '').toLowerCase().includes(q)
    );
  });

  const renderAttachment = (att) => {
    if (!att || !att.url) return null;
    const fullUrl = getFullImageUrl(att.url);

    if (att.kind === 'image') {
      return (
        <div className="mb-1.5 space-y-1">
          <img
            src={fullUrl}
            alt={att.name || 'Photo'}
            onClick={() => setLightboxUrl(fullUrl)}
            className="max-w-[260px] max-h-[240px] rounded-xl object-cover cursor-pointer border border-white/10 hover:brightness-110 transition"
          />
          <div className="flex items-center justify-between text-[10px] text-slate-300/80 font-mono">
            <span className="truncate max-w-[180px]">{att.name}</span>
            <a href={fullUrl} download={att.name} target="_blank" rel="noreferrer" className="hover:text-white flex items-center gap-1">
              <Download className="w-3 h-3" /> Save
            </a>
          </div>
        </div>
      );
    }

    if (att.kind === 'video') {
      return (
        <div className="mb-1.5 space-y-1">
          <video
            src={fullUrl}
            controls
            className="max-w-[280px] max-h-[220px] rounded-xl border border-white/10 bg-black"
          />
          <div className="flex items-center justify-between text-[10px] text-slate-300/80 font-mono">
            <span className="truncate max-w-[190px]">{att.name}</span>
            <a href={fullUrl} download={att.name} target="_blank" rel="noreferrer" className="hover:text-white flex items-center gap-1">
              <Download className="w-3 h-3" /> Download
            </a>
          </div>
        </div>
      );
    }

    const isPdf = att.kind === 'pdf';
    return (
      <div className="mb-1.5 p-2.5 rounded-xl bg-black/30 border border-white/10 flex items-center gap-2.5 min-w-[220px] max-w-[290px]">
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
            isPdf ? 'bg-rose-500/20 text-rose-400' : 'bg-cyan-500/20 text-cyan-400'
          }`}
        >
          {isPdf ? <FileText className="w-5 h-5" /> : <File className="w-5 h-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-white truncate">{att.name || 'Document'}</p>
          <p className="text-[10px] text-slate-400 font-mono">
            {isPdf ? 'PDF Document' : 'File'} {att.size ? `• ${formatBytes(att.size)}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <a
            href={fullUrl}
            target="_blank"
            rel="noreferrer"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
            title="Open"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={fullUrl}
            download={att.name}
            className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 transition"
            title="Download"
          >
            <Download className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <MessageCircle className="w-6 h-6 text-[#00FFC6]" />
            <span>{role === 'ADMIN' ? 'Admin Messages & Notifications' : 'Messages & Notifications'}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {role === 'ADMIN'
              ? 'WhatsApp-style direct chat with employees — send messages, photos, videos, PDFs, and documents.'
              : 'Direct chat with CoderHarbor Admin — view messages, photos, videos, PDFs, and documents.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {role === 'EMPLOYEE' && systemNotifications.length > 0 && (
            <button
              type="button"
              onClick={() => setShowSystemAlerts((v) => !v)}
              className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                showSystemAlerts
                  ? 'bg-purple-600 text-white border-purple-500'
                  : 'bg-[#0F172A] text-slate-300 border-[#334155] hover:border-purple-400'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>System Alerts ({systemNotifications.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            className="px-3.5 py-2 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#00FFC6] text-slate-200 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Optional System Alerts Drawer for Employee */}
      {showSystemAlerts && systemNotifications.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#0F172A] border border-[#334155] space-y-2 max-h-56 overflow-y-auto">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>System & Project Alerts</span>
            <button onClick={() => setShowSystemAlerts(false)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          {systemNotifications.map((n) => (
            <div key={n.id} className="p-2.5 rounded-xl bg-[#0B0F1A] border border-slate-800 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{n.title}</span>
                <span className="text-[10px] font-mono text-slate-500">{new Date(n.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-slate-400 mt-0.5">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* WhatsApp-Style Split Chat Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-[#334155] bg-[#0B141A] shadow-2xl h-[74vh] min-h-[540px]">
        {/* Left Sidebar: Chat List */}
        <div className="lg:col-span-4 border-r border-slate-800 bg-[#111B21] flex flex-col min-h-0">
          <div className="p-3 border-b border-slate-800 bg-[#202C33]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={role === 'ADMIN' ? 'Search employees...' : 'Search chats...'}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#111B21] border border-slate-700/80 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#00A884]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
            {role === 'ADMIN' ? (
              <>
                {/* Broadcast All Employees Channel */}
                <button
                  type="button"
                  onClick={() => onSelectThread?.('ALL')}
                  className={`w-full p-3.5 flex items-center gap-3 text-left transition ${
                    activeThreadId === 'ALL' ? 'bg-[#2A3942]' : 'hover:bg-[#202C33]'
                  }`}
                >
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#00A884] to-[#0EA5E9] flex items-center justify-center text-white shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">All Employees (Broadcast)</span>
                      {broadcastLast?.createdAt && (
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">
                          {formatChatTime(broadcastLast.createdAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {broadcastLast ? broadcastLast.text || broadcastLast.attachment?.name : 'Send announcement to all active staff'}
                    </p>
                  </div>
                </button>

                {loadingThreads ? (
                  <div className="p-6 text-center text-xs text-slate-400">Loading employees...</div>
                ) : filteredThreads.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">No employees found.</div>
                ) : (
                  filteredThreads.map((t) => {
                    const isSelected = activeThreadId === t.profileId;
                    const initials = String(t.name || 'E')
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase();
                    return (
                      <button
                        key={t.profileId}
                        type="button"
                        onClick={() => onSelectThread?.(t.profileId)}
                        className={`w-full p-3.5 flex items-center gap-3 text-left transition ${
                          isSelected ? 'bg-[#2A3942]' : 'hover:bg-[#202C33]'
                        }`}
                      >
                        <div className="relative shrink-0">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-white font-black text-xs">
                            {initials}
                          </div>
                          {t.isOnline && (
                            <span
                              className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#111B21] animate-pulse"
                              title="Online"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-xs font-bold text-white truncate">{t.name}</span>
                              {t.isOnline && (
                                <span className="text-[9px] font-mono font-bold text-emerald-400 shrink-0">
                                  online
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono shrink-0">
                              {t.lastAt ? formatChatTime(t.lastAt) : ''}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-0.5">
                            <p className="text-[11px] text-slate-400 truncate">
                              {t.lastSenderRole === 'ADMIN' ? 'You: ' : ''}
                              {t.lastMessage || `${t.employeeId} • ${t.primarySkill}`}
                            </p>
                            {t.unreadCount > 0 && (
                              <span className="px-1.5 py-0.5 min-w-[18px] text-center rounded-full bg-[#00A884] text-black font-black text-[10px] shrink-0">
                                {t.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </>
            ) : (
              <div className="p-3.5 flex items-center gap-3 bg-[#2A3942]">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#00A884] to-cyan-500 flex items-center justify-center text-black font-black text-xs shrink-0">
                  CH
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">CoderHarbor Admin</span>
                    <span className="text-[10px] text-emerald-400 font-mono">Active</span>
                  </div>
                  <p className="text-[11px] text-slate-300 truncate mt-0.5">
                    {messages.length > 0
                      ? messages[messages.length - 1].text ||
                        messages[messages.length - 1].attachment?.name ||
                        'Attachment'
                      : 'Direct messages & shared files'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Active WhatsApp Chat Window */}
        <div className="lg:col-span-8 flex flex-col min-h-0 bg-[#0B141A]">
          {/* Chat Header */}
          <div className="px-4 py-3 bg-[#202C33] border-b border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00A884] to-[#0EA5E9] flex items-center justify-center text-white font-black text-xs">
                  {role === 'ADMIN'
                    ? activeThreadId === 'ALL'
                      ? 'ALL'
                      : String(activeThreadMeta?.name || 'E').slice(0, 2).toUpperCase()
                    : 'AD'}
                </div>
                {((role === 'ADMIN' && activeThreadMeta?.isOnline) || (role === 'EMPLOYEE' && adminOnline)) && (
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#202C33]" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-white truncate">
                    {role === 'ADMIN'
                      ? activeThreadId === 'ALL'
                        ? 'All Employees (Broadcast Channel)'
                        : activeThreadMeta?.name || 'Select an Employee'
                      : 'CoderHarbor Admin'}
                  </h2>
                  {((role === 'ADMIN' && activeThreadMeta?.isOnline) || (role === 'EMPLOYEE' && adminOnline)) && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold">
                      ● Online
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 font-mono truncate">
                  {role === 'ADMIN'
                    ? activeThreadId === 'ALL'
                      ? `${threads.filter((t) => t.isOnline).length} online • ${threads.length} active employees`
                      : activeThreadMeta
                      ? `${activeThreadMeta.employeeId} • ${activeThreadMeta.primarySkill} • ${activeThreadMeta.isOnline ? 'Online now' : 'Offline'}`
                      : ''
                    : adminOnline
                    ? 'Online now • Official Admin Chat & Media Channel'
                    : 'Official Admin Chat & Media Channel'}
                </p>
              </div>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0B141A]">
            {loadingMessages ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 text-xs space-y-2">
                <MessageCircle className="w-10 h-10 opacity-40 text-[#00A884]" />
                <p className="text-slate-300 font-semibold">No messages yet</p>
                <p>Send a message, photo, video, PDF, or document below.</p>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isMine = msg.senderRole === role;
                const prevDate = idx > 0 ? formatChatDate(messages[idx - 1].createdAt) : '';
                const curDate = formatChatDate(msg.createdAt);
                const showDateChip = curDate && curDate !== prevDate;

                return (
                  <React.Fragment key={msg.id || idx}>
                    {showDateChip && (
                      <div className="flex justify-center my-2">
                        <span className="px-3 py-1 rounded-full bg-[#182229] text-slate-400 text-[10px] font-mono border border-slate-800">
                          {curDate}
                        </span>
                      </div>
                    )}
                    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} group`}>
                      <div
                        className={`relative max-w-[82%] sm:max-w-[70%] rounded-2xl px-3.5 py-2 shadow-md ${
                          isMine
                            ? 'bg-[#005C4B] text-white rounded-tr-sm'
                            : 'bg-[#202C33] text-slate-100 rounded-tl-sm border border-slate-700/60'
                        }`}
                      >
                        {!isMine && (
                          <p className="text-[10px] font-bold text-[#00FFC6] mb-0.5">
                            {msg.senderName}
                          </p>
                        )}
                        {msg.recipientMode === 'ALL' && (
                          <span className="inline-block mb-1 px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono text-amber-300">
                            Broadcast
                          </span>
                        )}
                        {msg.title && (
                          <p className="text-xs font-bold text-cyan-200 mb-0.5">{msg.title}</p>
                        )}
                        {renderAttachment(msg.attachment)}
                        {msg.text && (
                          <p className="text-xs leading-relaxed whitespace-pre-wrap break-words">
                            {msg.text}
                          </p>
                        )}
                        <div className="flex items-center justify-end gap-1.5 mt-1 text-[9px] text-slate-300/75 font-mono">
                          {(isMine || role === 'ADMIN') && onDeleteMessage && msg.id && (
                            <button
                              type="button"
                              onClick={() => onDeleteMessage(msg.id)}
                              className="opacity-70 hover:opacity-100 text-rose-300 hover:text-rose-200 transition mr-1"
                              title="Delete message"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                          <span>{formatChatTime(msg.createdAt)}</span>
                          {isMine && <CheckCheck className="w-3 h-3 text-[#53BDEB]" />}
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Selected Attachment Preview Bar */}
          {selectedFile && (
            <div className="px-4 py-2 bg-[#182229] border-t border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                {filePreviewUrl ? (
                  <img src={filePreviewUrl} alt="Preview" className="w-10 h-10 rounded-lg object-cover border border-slate-700" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-[#202C33] flex items-center justify-center text-[#00FFC6]">
                    <FileText className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{selectedFile.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{formatBytes(selectedFile.size)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Bottom Composer Bar (WhatsApp Style) */}
          <form
            onSubmit={handleSend}
            className="px-3 py-2.5 bg-[#202C33] border-t border-slate-800 flex items-center gap-2 shrink-0"
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            />

            {/* Quick Media Attachment Buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => triggerFilePicker('image/*')}
                className="p-2 rounded-xl text-slate-300 hover:text-[#00FFC6] hover:bg-[#2A3942] transition"
                title="Send Photo"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => triggerFilePicker('video/*')}
                className="p-2 rounded-xl text-slate-300 hover:text-purple-400 hover:bg-[#2A3942] transition"
                title="Send Video"
              >
                <Video className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => triggerFilePicker('.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip')}
                className="p-2 rounded-xl text-slate-300 hover:text-rose-400 hover:bg-[#2A3942] transition"
                title="Send PDF / Document"
              >
                <Paperclip className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                role === 'ADMIN' && activeThreadId === 'ALL'
                  ? 'Type broadcast message to all employees...'
                  : 'Type a message...'
              }
              className="flex-1 px-4 py-2.5 rounded-2xl bg-[#2A3942] text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#00A884]"
            />

            <button
              type="submit"
              disabled={sending || (!text.trim() && !selectedFile)}
              className="p-2.5 px-4 rounded-2xl bg-[#00A884] hover:bg-[#06CF9C] text-[#0B141A] font-black text-xs flex items-center gap-1.5 transition disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Image Lightbox */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl('')}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl('')}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-white hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full Preview"
            className="max-w-full max-h-[90vh] rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
