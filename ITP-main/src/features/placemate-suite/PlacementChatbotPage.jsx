import React, { useState } from 'react';
import { Bot, Send, Trash2 } from 'lucide-react';
import { sriganthService } from '../../services/sriganthService';
import '../../styles/modulesCommon.css';

const QUICK_PROMPTS = [
  'How do I prepare for Zoho Campus Drive?',
  'Tips to improve my Resume ATS score',
  'How to book a Mock Interview?',
  'Check my CGPA eligibility for drives',
];

export default function PlacementChatbotPage() {
  const [messages, setMessages] = useState(() => sriganthService.getChatMessages());
  const [input, setInput] = useState('');

  function send(text) {
    const msg = (text ?? input).trim();
    if (!msg) return;
    setMessages([...sriganthService.sendChatMessage(msg)]);
    if (text === undefined) setInput('');
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><Bot size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Placement AI Assistant</h1>
          <p>Instant guidance on drives, eligibility, resume ATS optimization, and interview preparation.</p>
        </div>
        <div className="np-mod-hero-actions">
          <button type="button" className="np-hero-btn secondary" onClick={() => setMessages([...sriganthService.clearChat()])}>
            <Trash2 size={14} /> Clear Chat
          </button>
        </div>
      </div>

      <section className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {QUICK_PROMPTS.map((q) => (
            <button key={q} type="button" className="np-btn-outline" style={{ fontSize: 12 }} onClick={() => send(q)}>
              {q}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            maxHeight: 420,
            overflowY: 'auto',
            padding: 14,
            background: 'var(--bg-subtle)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
          }}
        >
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '78%',
                padding: '10px 14px',
                borderRadius: 12,
                background: m.role === 'user' ? 'var(--primary-blue)' : 'var(--bg-card)',
                color: m.role === 'user' ? '#ffffff' : 'var(--text-primary)',
                border: m.role === 'user' ? 'none' : '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-card)',
                fontSize: 13.5,
                lineHeight: 1.45,
              }}
            >
              {m.content}
            </div>
          ))}
        </div>

        <form
          style={{ display: 'flex', gap: 8 }}
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            className="np-input"
            style={{ flex: 1 }}
            placeholder="Ask about drives, ATS, mock interviews, or DSA..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="np-btn-primary">
            <Send size={14} /> Send
          </button>
        </form>
      </section>
    </div>
  );
}
