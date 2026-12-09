import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminPortalAPI } from '../../services/api';
import { WhatsAppChatLayout } from '../../components/common/WhatsAppChatLayout';

export const AdminNotifications = () => {
  const [searchParams] = useSearchParams();
  const replyToParam = searchParams.get('replyTo');

  const [threads, setThreads] = useState([]);
  const [broadcastLast, setBroadcastLast] = useState(null);
  const [activeThreadId, setActiveThreadId] = useState(replyToParam || 'ALL');
  const [messages, setMessages] = useState([]);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const fetchThreads = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoadingThreads(true);
      const res = await adminPortalAPI.getChatThreads();
      if (res.success) {
        const list = res.threads || [];
        setThreads(list);
        setBroadcastLast(res.broadcastLast || null);
        if (!replyToParam && activeThreadId === 'ALL' && list.length > 0 && !res.broadcastLast) {
          // Keep ALL selectable; if user hasn't picked one yet and there's an unread employee thread, select it
          const unread = list.find((t) => t.unreadCount > 0);
          if (unread) setActiveThreadId(unread.profileId);
        }
      }
    } catch (err) {
      if (!silent) setError(err.message || 'Failed to load chats.');
    } finally {
      if (!silent) setLoadingThreads(false);
    }
  }, [replyToParam]);

  const fetchMessages = useCallback(async (threadId, silent = false) => {
    if (!threadId) return;
    try {
      if (!silent) setLoadingMessages(true);
      const res = await adminPortalAPI.getChatMessages(threadId);
      if (res.success) {
        setMessages(res.messages || []);
      }
    } catch (err) {
      if (!silent) setError(err.message || 'Failed to load messages.');
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  useEffect(() => {
    if (replyToParam) {
      setActiveThreadId(replyToParam);
    }
  }, [replyToParam]);

  useEffect(() => {
    fetchMessages(activeThreadId);
  }, [activeThreadId, fetchMessages]);

  // Poll every 5 seconds for live WhatsApp-like updates
  useEffect(() => {
    const timer = setInterval(() => {
      fetchThreads(true);
      fetchMessages(activeThreadId, true);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeThreadId, fetchThreads, fetchMessages]);

  const handleSendMessage = async ({ text, file }) => {
    setError('');
    try {
      setSending(true);
      const formData = new FormData();
      formData.append('employeeProfileId', activeThreadId);
      formData.append('recipientMode', activeThreadId === 'ALL' ? 'ALL' : 'SELECTED');
      if (text) formData.append('message', text);
      if (file) formData.append('file', file);

      const res = await adminPortalAPI.sendChatMessage(formData);
      if (res.success) {
        await Promise.all([fetchMessages(activeThreadId, true), fetchThreads(true)]);
        return true;
      }
      setError(res.message || 'Failed to send message.');
      return false;
    } catch (err) {
      setError(err.message || 'Failed to send message.');
      return false;
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!messageId) return;
    setError('');
    try {
      const res = await adminPortalAPI.deleteChatMessage(messageId);
      if (res.success) {
        setMessages((prev) => prev.filter((m) => m.id !== messageId));
        fetchThreads(true);
      }
    } catch (err) {
      setError(err.message || 'Failed to delete message.');
    }
  };

  const activeThreadMeta = threads.find((t) => t.profileId === activeThreadId) || null;

  return (
    <WhatsAppChatLayout
      role="ADMIN"
      threads={threads}
      broadcastLast={broadcastLast}
      activeThreadId={activeThreadId}
      onSelectThread={(id) => setActiveThreadId(id)}
      activeThreadMeta={activeThreadMeta}
      messages={messages}
      loadingThreads={loadingThreads}
      loadingMessages={loadingMessages}
      sending={sending}
      error={error}
      onSendMessage={handleSendMessage}
      onDeleteMessage={handleDeleteMessage}
      onRefresh={() => {
        fetchThreads();
        fetchMessages(activeThreadId);
      }}
    />
  );
};
