import React, { useEffect, useRef, useState } from 'react';
import { useApi } from '../context/ApiContext';
import { useAuth } from '../context/AuthContext';
import useSocket from '../hooks/useSocket';
import ChatInput from './ChatInput';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

const getErrorMessage = (err) => {
  const error = err?.response?.data?.error;
  if (typeof error === 'string') return error;
  return error?.message || err.message || 'Unable to load chat';
};

const ChatWindow = ({ contractId }) => {
  const api = useApi();
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const typingTimerRef = useRef(null);
  const currentUserId = user?.id || user?._id;

  useEffect(() => {
    const loadMessages = async () => {
      if (!contractId) return;

      setIsLoading(true);
      setError('');
      try {
        const res = await api.getMessages(contractId, { page: 1, limit: 40 });
        setMessages(res.data.messages || []);
        await api.markMessagesRead(contractId);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };

    loadMessages();
  }, [api, contractId]);

  useEffect(() => {
    if (!socket || !contractId) return undefined;

    socket.emit('join_room', { contractId });

    const handleMessage = (message) => {
      if (String(message.contractId) !== String(contractId)) return;
      setMessages((current) => {
        if (current.some((item) => item._id === message._id)) return current;
        return [...current, message];
      });
      socket.emit('mark_read', { contractId });
    };

    const handleTyping = (payload) => {
      if (String(payload.contractId) !== String(contractId)) return;
      if (String(payload.userId) === String(currentUserId)) return;
      setIsTyping(Boolean(payload.isTyping));
    };

    socket.on('message_received', handleMessage);
    socket.on('typing_indicator', handleTyping);

    return () => {
      socket.off('message_received', handleMessage);
      socket.off('typing_indicator', handleTyping);
    };
  }, [contractId, currentUserId, socket]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (content) => {
    if (!socket || !contractId) return;
    socket.emit('send_message', { contractId, content, type: 'text' }, (response) => {
      if (!response?.success) {
        setError(response?.error || 'Unable to send message');
      }
    });
  };

  const handleTyping = (typing) => {
    if (!socket || !contractId) return;

    socket.emit('typing_indicator', { contractId, isTyping: typing });
    window.clearTimeout(typingTimerRef.current);
    if (typing) {
      typingTimerRef.current = window.setTimeout(() => {
        socket.emit('typing_indicator', { contractId, isTyping: false });
      }, 1200);
    }
  };

  return (
    <section className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-900/70 shadow-xl shadow-black/30">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-indigo-300">Messages</p>
          <h2 className="mt-1 text-2xl font-semibold text-white">Contract Chat</h2>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isConnected ? 'bg-emerald-400/10 text-emerald-200' : 'bg-slate-800 text-slate-400'}`}>
          {isConnected ? 'Live' : 'Connecting'}
        </span>
      </div>

      {error && <p className="mx-5 mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}

      <div className="h-[420px] space-y-4 overflow-y-auto px-5 py-5">
        {isLoading ? (
          <p className="text-sm text-slate-400">Loading messages...</p>
        ) : messages.length > 0 ? (
          messages.map((message) => (
            <MessageBubble key={message._id} message={message} currentUserId={currentUserId} />
          ))
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No messages yet.
          </div>
        )}
        <TypingIndicator isVisible={isTyping} />
        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={handleSend} onTyping={handleTyping} disabled={!isConnected} />
    </section>
  );
};

export default ChatWindow;
