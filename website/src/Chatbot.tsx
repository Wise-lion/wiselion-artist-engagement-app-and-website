// Chatbot.tsx — "Ask the Bard", the Wiselion website's assistant. It answers only
// from the public knowledge base in public/knowledge/wiselion.json (edit that
// file to change an answer). Matching and boundaries live in bard/retrieve.ts.
import { useEffect, useRef, useState } from 'react';
import { answer, fallback, FIXED, type Action, type Entry } from './bard/retrieve';
import { hush, say } from './bard/voice';

type Msg = { from: 'bard' | 'you'; text: string; actions?: Action[] };

const GREETING: Msg = {
  from: 'bard',
  text: FIXED.welcome,
  actions: [
    { label: '🦁 What is Wiselion?', ask: 'What is Wiselion?' },
    { label: '👑 The Tribe', ask: 'Who are the Tribe of Kings?' },
    { label: '🎵 Music', ask: 'music' },
    { label: '🛍️ The Drop', ask: 'merch' },
  ],
};

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState('');
  const bodyRef = useRef<HTMLDivElement>(null);
  const knowledge = useRef<Promise<Entry[]> | null>(null);
  const lastId = useRef<string>();
  const [voice, setVoice] = useState(false);
  const voiceRef = useRef(false);

  // Stop talking when the panel closes or the page is left.
  useEffect(() => { if (!open) hush(); return hush; }, [open]);

  const toggleVoice = () => {
    const on = !voiceRef.current;
    voiceRef.current = on;
    setVoice(on);
    if (!on) return hush();
    // Spoken inside the tap, which phones require before they allow speech.
    const last = [...msgs].reverse().find((m) => m.from === 'bard');
    if (last) say(last.text);
  };

  const load = () =>
    (knowledge.current ??= fetch('/knowledge/wiselion.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => d.entries as Entry[])
      .catch(() => { knowledge.current = null; return [] as Entry[]; }));

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, open]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t) return;
    setInput('');
    setMsgs((m) => [...m, { from: 'you', text: t }]);
    const entries = await load();
    const reply = entries.length ? answer(t, entries, lastId.current) : fallback;
    lastId.current = reply.id;
    setMsgs((m) => [...m, { from: 'bard', text: reply.text, actions: reply.actions }]);
    if (voiceRef.current) say(reply.text);
  };

  const runAction = (a: Action) => {
    if (a.href) { window.open(a.href, a.href.startsWith('mailto:') ? '_self' : '_blank'); return; }
    if (a.go) {
      document.getElementById(a.go)?.scrollIntoView({ behavior: 'smooth' });
      setOpen(false);
      return;
    }
    if (a.ask) send(a.ask);
  };

  return (
    <>
      {/* Launcher */}
      <button
        aria-label="Ask the Bard"
        onClick={() => setOpen((o) => !o)}
        className="bard-fab"
      >
        {open ? '✕' : '👑'}
      </button>

      {open && (
        <div className="bard-panel" role="dialog" aria-label="Ask the Bard chat">
          <div className="bard-head">
            <span className="bard-dot" /> Ask the Bard
            <span className="bard-sub">AI assistant</span>
            <button
                type="button"
                className="bard-voice"
                onClick={toggleVoice}
                aria-pressed={voice}
                aria-label="Read answers aloud"
                title={voice ? 'Turn voice off' : 'Read answers aloud'}
              >
                {voice ? '🔊' : '🔇'}
              </button>
          </div>

          <div className="bard-body" ref={bodyRef}>
            {msgs.map((m, i) => (
              <div key={i} className={`bard-row ${m.from}`}>
                <div className={`bard-bubble ${m.from}`}>
                  {m.text}
                  {m.actions && (
                    <div className="bard-actions">
                      {m.actions.map((a, j) => (
                        <button key={j} className="bard-chip" onClick={() => runAction(a)}>
                          {a.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form
            className="bard-input"
            onSubmit={(e) => { e.preventDefault(); send(input); }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about the movement, music, the Tribe…"
              aria-label="Message the Bard"
            />
            <button type="submit" aria-label="Send">➤</button>
          </form>
        </div>
      )}
    </>
  );
}
