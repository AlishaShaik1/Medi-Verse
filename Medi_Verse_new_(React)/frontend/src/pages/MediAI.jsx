import React, { useState, useRef, useEffect } from 'react';
import { apiFetch } from '../utils/api.js';
import { Send, Bot, User, Activity, Trash2 } from 'lucide-react';

export default function MediAI() {
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hello! 🩺 I am **Medi AI**, your personal health assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    async function handleSend(e) {
        e?.preventDefault();
        const msg = input.trim();
        if (!msg || sending) return;

        setMessages(prev => [...prev, { role: 'user', text: msg }]);
        setInput('');
        setSending(true);

        // Thinking msg
        setMessages(prev => [...prev, { role: 'bot', text: '💬 Thinking…', temp: true }]);

        try {
            const data = await apiFetch('/chat', {
                method: 'POST',
                body: JSON.stringify({ message: msg })
            });

            setMessages(prev =>
                prev.filter(m => !m.temp).concat({ role: 'bot', text: data.reply || data.message || 'No response.' })
            );
        } catch (err) {
            setMessages(prev =>
                prev.filter(m => !m.temp).concat({ role: 'bot', text: `⚠️ Error: ${err.message || 'Server unavailable'}` })
            );
        }
        setSending(false);
    }

    function clearChat() {
        setMessages([
            { role: 'bot', text: 'Chat cleared! How can I help you?' }
        ]);
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }

    // Simple markdown-like rendering
    function renderText(text) {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br/>');
    }

    const QUICK_PROMPTS = [
        '🤒 I have a headache',
        '💊 Suggest vitamins for immunity',
        '🏥 What are diabetes symptoms?',
        '🥗 Give me healthy diet tips',
        '😰 How to manage stress?',
        '🩺 When should I see a doctor?',
    ];

    return (
        <div className="medi-ai-page">
            <div className="chat-container">
                {/* Sidebar */}
                <div className="chat-sidebar">
                    <div className="sidebar-header">
                        <Activity size={24} />
                        <h2>Medi AI</h2>
                    </div>
                    <p className="sidebar-desc">Your AI-powered health assistant. Ask me anything about symptoms, medicines, nutrition, or mental health.</p>
                    <div className="quick-prompts-heading">💡 Quick Prompts</div>
                    <div className="quick-prompts">
                        {QUICK_PROMPTS.map((q, i) => (
                            <button key={i} className="quick-btn" onClick={() => { setInput(q.substring(2)); }}>
                                {q}
                            </button>
                        ))}
                    </div>
                    <button className="clear-btn" onClick={clearChat}><Trash2 size={14} /> Clear Conversation</button>
                </div>

                {/* Chat Area */}
                <div className="chat-main">
                    <div className="chat-messages">
                        {messages.map((msg, i) => (
                            <div key={i} className={`chat-msg ${msg.role}`}>
                                <div className="msg-avatar">
                                    {msg.role === 'bot' ? <Bot size={18} /> : <User size={18} />}
                                </div>
                                <div className="msg-bubble" dangerouslySetInnerHTML={{ __html: renderText(msg.text) }} />
                            </div>
                        ))}
                        <div ref={bottomRef} />
                    </div>
                    <form className="chat-input-bar" onSubmit={handleSend}>
                        <input
                            type="text"
                            placeholder="Type your health question…"
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={sending}
                        />
                        <button type="submit" disabled={sending || !input.trim()}>
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            </div>

            <style jsx>{`
        .medi-ai-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; height: calc(100vh - 100px); }
        .chat-container {
          display: grid; grid-template-columns: 280px 1fr;
          background: white; border-radius: 24px; overflow: hidden;
          border: 1px solid #f0f4f8; box-shadow: 0 8px 40px rgba(0,0,0,0.06);
          height: 100%;
        }

        .chat-sidebar {
          padding: 28px 20px; background: linear-gradient(180deg, #f8fbff, #eef4ff);
          border-right: 1px solid #f0f4f8; display: flex; flex-direction: column;
        }
        .sidebar-header { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; color: var(--blue); }
        .sidebar-header h2 { font-size: 1.3rem; font-weight: 800; }
        .sidebar-desc { font-size: 13px; color: var(--text-secondary); margin-bottom: 24px; line-height: 1.5; }
        .quick-prompts-heading { font-size: 13px; font-weight: 700; color: var(--text-secondary); margin-bottom: 10px; }
        .quick-prompts { display: flex; flex-direction: column; gap: 6px; flex: 1; overflow-y: auto; }
        .quick-btn {
          text-align: left; padding: 10px 14px; border-radius: 12px; border: 1px solid #e2e8f0;
          background: white; font-size: 13px; cursor: pointer; transition: all 0.2s;
        }
        .quick-btn:hover { border-color: var(--blue); background: #eff6ff; }
        .clear-btn {
          display: flex; align-items: center; gap: 6px; padding: 10px 14px; border-radius: 12px;
          border: 1px solid #ffe0e0; background: #fff5f5; color: #dc2626; font-size: 13px;
          cursor: pointer; margin-top: 16px; font-weight: 600;
        }

        .chat-main { display: flex; flex-direction: column; height: 100%; }
        .chat-messages { flex: 1; overflow-y: auto; padding: 30px; display: flex; flex-direction: column; gap: 16px; }
        .chat-msg { display: flex; gap: 12px; align-items: flex-start; max-width: 85%; }
        .chat-msg.user { margin-left: auto; flex-direction: row-reverse; }
        .msg-avatar {
          width: 36px; height: 36px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .chat-msg.bot .msg-avatar { background: #eff6ff; color: var(--blue); }
        .chat-msg.user .msg-avatar { background: linear-gradient(135deg, var(--blue), var(--teal)); color: white; }
        .msg-bubble {
          padding: 14px 18px; border-radius: 18px; font-size: 14px; line-height: 1.6;
        }
        .chat-msg.bot .msg-bubble {
          background: #f1f5f9; color: var(--text-primary); border-bottom-left-radius: 4px;
        }
        .chat-msg.user .msg-bubble {
          background: linear-gradient(135deg, var(--blue), var(--teal)); color: white; border-bottom-right-radius: 4px;
        }

        .chat-input-bar {
          display: flex; gap: 10px; padding: 16px 24px;
          border-top: 1px solid #f0f4f8; background: #fcfdfe;
        }
        .chat-input-bar input {
          flex: 1; padding: 14px 18px; border-radius: 14px; border: 1px solid #e2e8f0;
          font-size: 14px; background: white;
        }
        .chat-input-bar input:focus { border-color: var(--blue); outline: none; }
        .chat-input-bar button {
          width: 48px; height: 48px; border-radius: 14px;
          background: linear-gradient(135deg, var(--blue), var(--teal));
          color: white; display: flex; align-items: center; justify-content: center;
          transition: all 0.2s;
        }
        .chat-input-bar button:disabled { opacity: 0.5; cursor: not-allowed; }
        .chat-input-bar button:hover:not(:disabled) { transform: scale(1.05); }

        @media (max-width: 900px) {
          .medi-ai-page { padding: 10px; height: calc(100vh - 80px); }
          .chat-container { grid-template-columns: 1fr; }
          .chat-sidebar { display: none; }
        }
      `}</style>
        </div>
    );
}
