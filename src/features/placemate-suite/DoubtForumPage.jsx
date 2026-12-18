import React, { useState, useMemo } from 'react';
import { MessageCircleQuestion, ThumbsUp, CheckCircle2, Plus, Send, Search } from 'lucide-react';
import { sriganthService } from '../../services/sriganthService';
import '../../styles/modulesCommon.css';

export default function DoubtForumPage({ user, userRole = 'student', onNotify }) {
  const [posts, setPosts] = useState(() => sriganthService.getForumPosts());
  const [search, setSearch] = useState('');
  const [showAsk, setShowAsk] = useState(false);
  const [replyText, setReplyText] = useState({});
  const [form, setForm] = useState({ title: '', body: '', tags: 'DSA, Placement' });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  }, [posts, search]);

  function handleAsk(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    sriganthService.createForumPost({
      ...form,
      author_name: user?.name || 'MURUGAN',
      author_role: userRole,
    });
    setPosts(sriganthService.getForumPosts());
    setForm({ title: '', body: '', tags: 'DSA, Placement' });
    setShowAsk(false);
    onNotify?.('Doubt posted to forum.');
  }

  function handleUpvote(id) {
    setPosts([...sriganthService.upvoteForumPost(id)]);
  }

  function handleAnswer(postId) {
    const txt = (replyText[postId] || '').trim();
    if (!txt) return;
    const updated = sriganthService.addForumAnswer(postId, {
      author_name: user?.name || 'MURUGAN',
      author_role: userRole,
      body: txt,
    });
    setPosts([...updated]);
    setReplyText((p) => ({ ...p, [postId]: '' }));
    onNotify?.('Answer posted.');
  }

  function handleAccept(postId, answerId) {
    setPosts([...sriganthService.acceptForumAnswer(postId, answerId)]);
    onNotify?.('Marked answer as accepted.');
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><MessageCircleQuestion size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Doubt Forum</h1>
          <p>Ask technical, DSA, and placement questions; collaborate with peers, alumni, and faculty mentors.</p>
        </div>
        <div className="np-mod-hero-actions">
          <button type="button" className="np-hero-btn" onClick={() => setShowAsk((v) => !v)}>
            <Plus size={15} /> {showAsk ? 'Cancel' : 'Ask a Question'}
          </button>
        </div>
      </div>

      {showAsk && (
        <form className="np-card" onSubmit={handleAsk}>
          <div className="np-field">
            <label>Question Title</label>
            <input className="np-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g., How to handle SQL N+1 queries in interviews?" />
          </div>
          <div className="np-field" style={{ marginTop: 10 }}>
            <label>Details</label>
            <textarea className="np-textarea" rows={3} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required placeholder="Explain what you tried and where you are stuck..." />
          </div>
          <div className="np-field" style={{ marginTop: 10 }}>
            <label>Tags (comma-separated)</label>
            <input className="np-input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          </div>
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="np-btn-primary">Publish Question</button>
          </div>
        </form>
      )}

      <div className="np-card">
        <div className="np-filter-bar">
          <div className="np-search-input-wrap">
            <Search size={15} color="var(--text-muted)" />
            <input
              placeholder="Search questions by keyword or tag (DSA, Zoho, HR)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {filtered.map((post) => (
          <section key={post.id} className="np-card">
            <div className="np-card-header">
              <div>
                <h2 className="np-card-title">{post.is_pinned ? '📌 ' : ''}{post.title}</h2>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Asked by {post.author_name} ({post.author_role})</span>
              </div>
              <button type="button" className="np-btn-outline" onClick={() => handleUpvote(post.id)}>
                <ThumbsUp size={14} /> {post.upvotes_count}
              </button>
            </div>
            <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--text-secondary)' }}>{post.body}</p>
            <div className="np-chip-list" style={{ marginBottom: 12 }}>
              {(post.tags || []).map((t) => <span key={t} className="np-chip">{t}</span>)}
            </div>

            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 12 }}>
              <strong style={{ fontSize: 13, color: 'var(--text-primary)' }}>Answers ({(post.answers || []).length})</strong>
              {(post.answers || []).map((ans) => (
                <div
                  key={ans.id}
                  style={{
                    background: ans.is_accepted ? 'var(--easy-green-soft)' : 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 8,
                    padding: 12,
                    marginTop: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>{ans.author_name} ({ans.author_role})</span>
                    {ans.is_accepted ? (
                      <span className="np-pill green"><CheckCircle2 size={12} /> Accepted</span>
                    ) : (
                      <button type="button" className="np-btn-outline" style={{ padding: '3px 9px', fontSize: 11.5 }} onClick={() => handleAccept(post.id, ans.id)}>
                        Accept Answer
                      </button>
                    )}
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>{ans.body}</p>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <input
                  className="np-input"
                  style={{ flex: 1 }}
                  placeholder="Write your answer..."
                  value={replyText[post.id] || ''}
                  onChange={(e) => setReplyText((p) => ({ ...p, [post.id]: e.target.value }))}
                />
                <button type="button" className="np-btn-primary" onClick={() => handleAnswer(post.id)}>
                  <Send size={14} /> Reply
                </button>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
