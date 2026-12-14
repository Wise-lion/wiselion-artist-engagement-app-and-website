// voice.ts — reads the Bard's answers aloud. Each fixed answer has a recorded
// clip in public/voice/ (made by scripts/make-voice.py, Kokoro voice "bm_george",
// named by a hash of the text). An edited answer without a new clip falls back to
// the device's own voice.

export const spoken = (t: string) =>
  t.replace(/[\p{Extended_Pictographic}️]/gu, '').replace(/\$5\b/g, '5 dollars').trim();

export function clipName(text: string): string {
  let h = 0x811c9dc5;
  for (const c of spoken(text)) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193);
  return `${(h >>> 0).toString(16).padStart(8, '0')}.m4a`;
}

const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);
let player: HTMLAudioElement | null = null;

export function hush() {
  if (player) { player.onerror = null; player.pause(); }
  synth()?.cancel();
}

function deviceVoice(text: string) {
  const s = synth();
  if (!s) return;
  const u = new SpeechSynthesisUtterance(spoken(text).replace(/wise-?lion/gi, 'Wise Lion'));
  u.lang = 'en-GB';
  u.rate = 0.92;
  s.speak(u);
}

export function say(text: string) {
  hush();
  // One reused element: phones allow it to keep playing after the first tap.
  player ??= new Audio();
  player.onerror = () => deviceVoice(text);
  player.src = `/voice/${clipName(text)}`;
  player.play().catch(() => { /* interrupted, or handled by onerror */ });
}
