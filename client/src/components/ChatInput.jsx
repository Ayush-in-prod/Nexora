import React, { useState } from 'react';

const ChatInput = ({ onSend, onTyping, disabled }) => {
  const [content, setContent] = useState('');

  const handleSend = () => {
    const cleanContent = content.trim();
    if (!cleanContent || disabled) return;

    onSend(cleanContent);
    setContent('');
    onTyping?.(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-slate-800 bg-slate-950/60 p-4">
      <div className="flex items-end gap-3">
        <textarea
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            onTyping?.(event.target.value.trim().length > 0);
          }}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={1}
          placeholder="Write a message..."
          className="min-h-[44px] flex-1 resize-none rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || !content.trim()}
          className="h-11 rounded-full bg-indigo-500 px-5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatInput;
