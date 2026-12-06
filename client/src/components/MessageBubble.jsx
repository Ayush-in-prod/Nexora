import React from 'react';

const formatTime = (value) => new Date(value).toLocaleTimeString([], {
  hour: '2-digit',
  minute: '2-digit',
});

const MessageBubble = ({ message, currentUserId }) => {
  const senderId = message.senderId?._id || message.senderId;
  const isOwn = String(senderId) === String(currentUserId);
  const isSystem = message.type === 'system';

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <div className="max-w-[85%] rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-center text-xs font-medium text-amber-100">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[82%] rounded-2xl px-4 py-3 shadow-lg shadow-black/10 ${isOwn ? 'bg-indigo-500 text-white' : 'border border-slate-800 bg-slate-950/80 text-slate-100'}`}>
        {!isOwn && (
          <p className="mb-1 text-xs font-semibold text-indigo-200">{message.senderId?.name || 'User'}</p>
        )}
        <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.content}</p>
        <p className={`mt-1 text-right text-[11px] ${isOwn ? 'text-indigo-100' : 'text-slate-500'}`}>
          {formatTime(message.createdAt)}
        </p>
      </div>
    </div>
  );
};

export default MessageBubble;
