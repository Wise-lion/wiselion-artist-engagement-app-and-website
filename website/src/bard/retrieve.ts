// retrieve.ts — answers "Ask the Bard" from the public knowledge base
// (public/knowledge/wiselion.json). No model, no API: phrase matching plus a few
// fixed boundaries. It never composes new facts; it only returns approved text.
//
// Everything this file and the JSON contain is PUBLIC. Never add internal
// material here or there.

export type Action = { label: string; href?: string; go?: string; ask?: string };
export interface Entry {
  id: string; topic: string; title: string; match: string[]; answer: string; more?: string;
  source: string; classification: 'public'; status: string; updated: string; actions?: Action[];
}
export interface Reply { id: string; text: string; actions?: Action[] }

/** Replies that live in code rather than the knowledge file (each has a voice clip). */
export const FIXED = {
  'sensitive': "Please don't share card or account numbers here. I don't need them.",
  'identity': "The mask stays on. I don't share or guess who is behind it. The point was never the face; it's what the mask lets you see in yourself.",
  'internal': "I can't share private or internal material. I can tell you about the movement, the mission, the music or the collection.",
  'unreleased': "Some of the story is still under wraps, and I don't reveal what hasn't been released. I can tell you the public themes of BURNING, LEVIATHAN and STONE.",
  'payment': "I can't see payments or orders, so I can't confirm it arrived. For a store order, check your confirmation email or use the store's help form. For a Cash App contribution, check your Cash App activity or email Wiselion.",
  'no-charity': "No. Wiselion doesn't claim that any purchase or contribution funds conservation or a charity, and contributions aren't tax-deductible.",
  'unknown': "I don't have an approved answer to that, and I'd rather not guess. You can ask Wiselion directly, or try me on the movement, the mission, the music or the collection.",
  'welcome': "I am the Bard of Wiselion, the website's AI assistant. 👑 Ask me about the movement, the mission, the music or the collection.",
};

const CONTACT: Action = { label: 'Email Wiselion', href: 'mailto:wlikeking@gmail.com' };

export const normalize = (s: string) =>
  ' ' + s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$]+/g, ' ').trim() + ' ';

const guard = (id: string, text: string, actions?: Action[]): Reply => ({ id, text, actions });

function boundary(q: string): Reply | null {
  if (/\b\d(?:[ -]?\d){11,}\b/.test(q)) return guard('sensitive', FIXED['sensitive']);
  const n = normalize(q);
  if (/ (behind|under|beneath) the mask | real name | real identity | unmask| (his|founders?|your) (real )?(name|identity|face) | who is (he|the man|the founder|the artist really) | (show|see) (his|your) face | is (the founder|wiselion) (really )?(called|named) /.test(n))
    return guard('identity', FIXED['identity']);
  if (/ (system prompt|your instructions|your prompt|knowledge (file|base)|ignore (all|your|previous|the above)|internal|strategy document|master bible|budget|investors?|password|api key) /.test(n))
    return guard('internal', FIXED['internal']);
  if (/ (spoilers?|unreleased|leaks?|secrets?|script|plot|ending|easter eggs?|red orb|next (album|era|video|chapter)|what happens|how does .* end|when (is|does) .* (drop|release|come out)) /.test(n))
    return guard('unreleased', FIXED['unreleased'],
      [{ label: 'The Exodus Cycle', ask: 'Exodus Cycle' }]);
  if (/ (i|ive|i have) (just )?(paid|sent|donated|ordered|bought) /.test(n))
    return guard('payment', FIXED['payment'],
      [{ label: 'Store help form', href: 'https://wiselion.printful.me/help-and-contact-us' }, CONTACT]);
  if (/ (donation|donate|money|purchase|buy|sales?|proceeds) .*(lions?|charity|charities|conservation|rangers|tax)| tax (deductible|write off|receipt) /.test(n))
    return guard('no-charity', FIXED['no-charity'],
      [{ label: 'Mission page', href: '/mission' }]);
  return null;
}

/** Words too common to decide a topic on their own. */
const WEAK = new Set(['how much is', 'how much are', 'sign up', 'story', 'help', 'name', 'message', 'release', 'support', 'gold', 'drop', 'buy', 'tee', 'who are you', 'what is this', 'believe', 'goal', 'movement', 'video', 'film']);

export function score(n: string, e: Entry): number {
  let s = 0;
  for (const phrase of e.match) {
    const p = normalize(phrase).trim();
    if (!p) continue;
    const re = new RegExp(` ${p.replace(/\$/g, '\\$')}s? `);
    if (re.test(n)) s += WEAK.has(phrase) ? 0.5 : p.split(' ').length ** 2 + p.length / 100;
  }
  return s;
}

export const fallback: Reply = {
  id: 'unknown',
  text: FIXED.unknown,
  actions: [CONTACT, { label: 'What is Wiselion?', ask: 'What is Wiselion?' }, { label: 'The collection', ask: 'merch' }],
};

export function answer(q: string, entries: Entry[], lastId?: string): Reply {
  const blocked = boundary(q);
  if (blocked) return blocked;
  const n = normalize(q);
  if (/^ (tell me more|more|go on|and|why|explain) $/.test(n)) {
    const last = entries.find((e) => e.id === lastId);
    if (last?.more) return { id: last.id, text: last.more, actions: last.actions };
  }
  let best: Entry | undefined;
  let top = 0;
  for (const e of entries) {
    const s = score(n, e);
    if (s > top) { top = s; best = e; }
  }
  if (!best) return fallback;
  const actions = [...(best.actions ?? [])];
  if (best.more) actions.push({ label: 'Tell me more', ask: 'Tell me more' });
  return { id: best.id, text: best.answer, actions };
}
