import React, { useState, useEffect, useCallback } from 'react';
import { employeeAPI } from '../../services/api';
import { WhatsAppChatLayout } from '../../components/common/WhatsAppChatLayout';

export const EmployeeNotifications = () => {
  const [messages, setMessages] = useState([]);
  const [systemNotifications, setSystemNotifications] = useState([]);
  const [adminOnline, setAdminOnline] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const fetchChat = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoadingMessages(true);
      const res = await employeeAPI.getChatMessages();
      if (res.success) {
        setMessages(res.messages || []);
        setSystemNotifications(res.systemNotifications || []);
        setAdminOnline(Boolean(res.adminOnline));
      }
    } catch (err) {
      if (!silent) setError(err.message || 'Failed to load messages.');
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    fetchChat();
  }, [fetchChat]);

  // Poll every 5 seconds for incoming Admin messages & attachments
  useEffect(() => {
    const timer = setInterval(() => {
      fetchChat(true);
    }, 5000);
    return () => clearInterval(timer);
  }, [fetchChat]);

  const handleSendMessage = async ({ text, file }) => {
    setError('');
    try {
      setSending(true);
      const formData = new FormData();
      if (text) formData.append('message', text);
      if (file) formData.append('file', file);

      const res = await employeeAPI.sendChatMessage(formData);
      if (res.success) {
        await fetchChat(true);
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
      const res = await employeeAPI.deleteChatMessage(messageId);
      if (res.success) {
        setMessages((prev) => prev.filter((m) => m.id !== messageId));
      }
    } catch (err) {
      setError(err.message || 'Failed to delete message.');
    }
  };

  return (
    <WhatsAppChatLayout
      role="EMPLOYEE"
      activeThreadId="ADMIN"
      adminOnline={adminOnline}
      messages={messages}
      systemNotifications={systemNotifications}
      loadingMessages={loadingMessages}
      sending={sending}
      error={error}
      onSendMessage={handleSendMessage}
      onDeleteMessage={handleDeleteMessage}
      onRefresh={() => fetchChat()}
    />
  );
};
