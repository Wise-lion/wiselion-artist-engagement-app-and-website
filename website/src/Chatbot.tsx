// Chatbot.tsx — "Ask the Bard", a self-contained concierge for the Wiselion
// site. No backend, no API key: keyword intents map to on-brand answers with
// quick-reply buttons that jump to sections or open the store / socials.
// Upgrade path: swap `answer()` for a fetch to a Gemini function later.
import { useEffect, useRef, useState } from 'react';
import { INSTAGRAM_URL, TIKTOK_URL, ORDER_EMAIL, orderMailto } from './data';

type Action = { label: string; href?: string; go?: string; ask?: string };
type Msg = { from: 'bard' | 'you'; text: string; actions?: Action[] };

const GREETING: Msg = {
  from: 'bard',
  text: "I am the Bard of Wiselion. 👑 Ask, and the Tribe shall answer. What calls to you?",
  actions: [
    { label: '🛍️ The Drop', ask: 'merch' },
    { label: '🎵 Music', ask: 'music' },
    { label: '👑 Join the Tribe', ask: 'membership' },
    { label: '🦁 The Mission', ask: 'mission' },
  ],
};

// Intent matcher: returns the Bard's reply for a user message.
function answer(raw: string): Msg {
  const q = raw.toLowerCase();
  const has = (...w: string[]) => w.some((x) => q.includes(x));

  if (has('merch', 'shop', 'buy', 'tee', 'shirt', 'drop', 'cop', 'store', 'clothing', 'hoodie', 'wear'))
    return {
      from: 'bard',
      // Phase 1.1 — the closing sentence "Each purchase protects real lions."
      // was removed: no such arrangement has been verified, and a chatbot
      // repeating it is still a public claim.
      // Rewritten for CORONATION — CHAPTER ONE. The old line named six tees at
      // $44–$52 that are no longer the collection, and called it a "limited
      // run" — a scarcity claim with no number behind it. Prices are omitted
      // because none has been set. "Open the store" was removed: that shop is
      // in maintenance mode with no products, so the button went nowhere.
      text: "Coronation — Chapter One is five pieces: a hoodie, two tees, a cap and a mug. Nothing is on sale yet — prices and sizes go up once they're confirmed. 🦁",
      actions: [
        { label: 'See the collection', go: 'merch' },
        { label: 'Email to be told first', href: orderMailto('Coronation — Chapter One', 'price not yet set') },
      ],
    };

  if (has('music', 'song', 'listen', 'stream', 'spotify', 'apple', 'track', 'album', 'ep', 'play'))
    return {
      from: 'bard',
      // Phase 1.1 — "stream on your platform of choice" and a "Streaming links"
      // button implied published streaming destinations. None are confirmed, so
      // the answer now offers only what actually works: playback on the site.
      text: "Wiselion is the Artist-king — raw lyricism over cinematic production. The featured song, As It Is in Heaven, So Shall It Be on the Earth, plays right here on the site; streaming links aren't published yet.",
      actions: [
        { label: 'Play on site', go: 'music' },
      ],
    };

  if (has('member', 'tribe', 'pride', 'join', 'subscribe', 'tier', 'passport', 'throne', 'perk', 'vip'))
    return {
      from: 'bard',
      // Phase 1.1 — the THRONE ROOM ($15/mo) tier was removed from this answer:
      // it is not an active offer, and only free + $5 may be presented.
      text: "Join the Tribe: CUB is free (community, show announcements, public drops) and KINGDOM PASSPORT is $5/mo (early tickets, city stamps, exclusives). Paid sign-up isn't open yet — the free tier is, and you'll hear first.",
      actions: [
        { label: 'See the tiers', go: 'tribe' },
      ],
    };

  if (has('mission', 'lion', 'charity', 'conserv', 'ranger', 'poach', 'cause', 'donate', 'impact'))
    return {
      from: 'bard',
      // Phase 1.1 — this previously claimed "a share of all we make funds
      // rangers, anti-poaching patrols, and lion habitat protection". No such
      // arrangement has been verified. The answer now points at the sourced
      // mission page instead of describing funding that cannot be evidenced.
      text: "Three commitments stand behind the crown: the lions, an end to modern slavery, and historical memory. The mission page sets out each one with its sources — and says where a figure can't be confirmed.",
      actions: [{ label: 'Read the Mission', go: 'mission' }],
    };

  if (has('tour', 'show', 'ticket', 'concert', 'live', 'gig', 'event', 'city', 'venue'))
    return {
      from: 'bard',
      // Phase 1.1 — this said "some nights are already low-stock or sold out",
      // which asserted ticket scarcity for shows that were placeholder data.
      text: "The court travels, but no dates are on the calendar yet. Follow the socials for the announcement — or ask about booking a show.",
      actions: [{ label: 'Tour dates', go: 'tours' }],
    };

  if (has('insta', 'tiktok', 'social', 'follow', 'gram', 'handle'))
    return {
      from: 'bard',
      text: "Follow the reign — same handle everywhere: @Wiselionlikeking.",
      actions: [
        { label: 'Instagram', href: INSTAGRAM_URL },
        { label: 'TikTok', href: TIKTOK_URL },
      ],
    };

  if (has('contact', 'email', 'reach', 'support', 'help', 'question', 'order status', 'refund'))
    return {
      from: 'bard',
      text: `For anything a Bard can't settle, reach the court directly at ${ORDER_EMAIL}.`,
      actions: [{ label: 'Email us', href: `mailto:${ORDER_EMAIL}` }],
    };

  if (has('hi', 'hey', 'hello', 'yo', 'sup', 'greet'))
    return { ...GREETING, text: 'Well met. 👑 What do you seek?' };

  if (has('who', 'what is', 'about', 'wiselion'))
    return {
      from: 'bard',
      text: "Wiselion is the Artist-king — music, merch, and a movement. Cyberpunk-regal by design, lion-hearted by cause. Reign like a king.",
      actions: [
        { label: 'Music', go: 'music' },
        { label: 'The Drop', go: 'merch' },
        { label: 'The Mission', go: 'mission' },
      ],
    };

  // Fallback.
  return {
    from: 'bard',
    text: "The Bard didn't quite catch that. Choose a path, noble one:",
    actions: [
      { label: '🛍️ The Drop', ask: 'merch' },
      { label: '🎵 Music', ask: 'music' },
      { label: '👑 Join the Tribe', ask: 'membership' },
      { label: '📫 Contact', ask: 'contact' },
    ],
  };
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState('');
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, open]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setMsgs((m) => [...m, { from: 'you', text: t }, answer(t)]);
    setInput('');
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
            <span className="bard-sub">Wiselion concierge</span>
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
              placeholder="Ask about drops, music, the Tribe…"
              aria-label="Message the Bard"
            />
            <button type="submit" aria-label="Send">➤</button>
          </form>
        </div>
      )}
    </>
  );
}
