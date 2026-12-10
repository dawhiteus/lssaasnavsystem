// Messages: conversations beside the thread, each tied to a booking where there is one.
import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, MessageSquare, Plus, Send } from 'lucide-react';
import { PageHead } from '../../marketplace/parts';
import { Avatar, Dialog, useToast } from '../../marketplace/ui';
import { VENUES } from '../../marketplace/data';
import { useStore } from '../../marketplace/store';

const initials = (n: string) => n.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

export default function MessagesPage() {
  const { threads, sendMessage, markRead } = useStore();
  const toast = useToast();
  const [sel, setSel] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [composeOpen, setComposeOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const thread = threads.find(t => t.id === sel);
  const list = threads.filter(t => filter === 'all' || t.unread);

  useEffect(() => { if (sel) markRead(sel); }, [sel]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [thread?.messages.length, sel]);

  // Desktop starts on the first thread; phones start on the list.
  useEffect(() => { if (window.innerWidth > 767 && threads[0]) setSel(threads[0].id); }, []);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!thread || !text.trim()) return;
    sendMessage(thread.id, text.trim());
    setText('');
  };

  return (
    <div className="mk-page">
      <PageHead title="Messages" sub="Talk to hosts about your bookings, or to LiquidSpace support."
        actions={<button type="button" className="ls-btn ls-btn--primary" onClick={() => setComposeOpen(true)}><Plus /> New message</button>} />
      <div className={`mk-msgs${thread ? ' has-thread' : ''}`}>
        <aside className="mk-msgs__list" aria-label="Conversations">
          <div className="ls-segmented" role="group" aria-label="Show">
            <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All</button>
            <button type="button" aria-pressed={filter === 'unread'} onClick={() => setFilter('unread')}>Unread</button>
          </div>
          {list.length === 0 ? <p className="ls-small" style={{ padding: '16px 4px' }}>No unread messages.</p> : (
            <ul>
              {list.map(t => (
                <li key={t.id}>
                  <button type="button" className={`mk-thread${t.id === sel ? ' is-sel' : ''}`} onClick={() => setSel(t.id)} aria-current={t.id === sel ? 'true' : undefined}>
                    <span className="ls-avatar">{initials(t.who)}</span>
                    <span className="mk-thread__text">
                      <span className="mk-thread__who">{t.who}{t.unread && <i className="mk-dot" aria-label="Unread" />}</span>
                      <span className="mk-thread__sub">{t.subject}</span>
                      <span className="mk-thread__last">{t.messages[t.messages.length - 1].text}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
        <section className="mk-msgs__thread" aria-label="Conversation">
          {thread ? (<>
            <header className="mk-msgs__head">
              <button type="button" className="ls-btn ls-btn--ghost ls-btn--icon ls-btn--sm mk-msgs__back" aria-label="Back to conversations" onClick={() => setSel(null)}><ChevronLeft /></button>
              <div><p className="ls-label" style={{ margin: 0 }}>{thread.who}</p><p className="ls-meta" style={{ margin: 0 }}>{thread.venueId ? VENUES.find(v => v.id === thread.venueId)?.name + ' · ' : ''}{thread.subject}</p></div>
            </header>
            <div className="mk-msgs__body">
              {thread.messages.map((m, i) => (
                <div key={i} className={`mk-bubble${m.from === 'me' ? ' is-me' : ''}`}>
                  <p>{m.text}</p><span className="ls-meta">{m.at}</span>
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <form className="mk-msgs__compose" onSubmit={send}>
              <label htmlFor="msg-text" className="mk-sr">Message</label>
              <input id="msg-text" className="ls-input" placeholder={`Message ${thread.who.split(' ')[0]}`} value={text} onChange={e => setText(e.target.value)} />
              <button type="submit" className="ls-btn ls-btn--primary ls-btn--icon" aria-label="Send" disabled={!text.trim()}><Send /></button>
            </form>
          </>) : (
            <div className="ls-empty">
              <div className="ls-icon-tile"><MessageSquare /></div>
              <p className="ls-label">Pick a conversation</p>
              <p className="ls-small">Or start a new message to a host or support.</p>
            </div>
          )}
        </section>
      </div>

      <Dialog open={composeOpen} onClose={() => setComposeOpen(false)} title="New message"
        foot={<>
          <button type="button" className="ls-btn ls-btn--secondary" onClick={() => setComposeOpen(false)}>Cancel</button>
          <button type="button" className="ls-btn ls-btn--primary" onClick={() => { setComposeOpen(false); toast({ tone: 'success', text: 'Message sent' }); }}>Send</button>
        </>}>
        <div className="mk-co">
          <div className="ls-field">
            <label htmlFor="nm-to">To</label>
            <select id="nm-to" className="ls-select" data-autofocus>
              <option>LiquidSpace support</option>
              {VENUES.map(v => <option key={v.id}>{v.host.name}, {v.name}</option>)}
            </select>
          </div>
          <div className="ls-field">
            <label htmlFor="nm-about">About</label>
            <select id="nm-about" className="ls-select"><option>A booking</option><option>A space I am looking at</option><option>Something else</option></select>
          </div>
          <div className="ls-field">
            <label htmlFor="nm-text">Message</label>
            <textarea id="nm-text" className="ls-input" />
            <span className="ls-hint">To keep you safe, messages hide email addresses and phone numbers.</span>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
