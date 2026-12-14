// Wiselion — Claude-native cyberpunk artist site (single-page, Manus-free).
// Sections: Hero · Music · Tours · Merch · Mission · Join the Tribe.
import { useEffect, useState } from 'react';
import { FEATURED_SONG, STREAM_LINKS, TOURS, MERCH, IMPACT, TIERS, orderMailto, bookingMailto, joinFreeMailto, INSTAGRAM_URL, INSTAGRAM_HANDLE, TIKTOK_URL, TIKTOK_HANDLE, YOUTUBE_URL, YOUTUBE_HANDLE } from './data';
import { getLiveProducts, LiveProduct } from './liveData';
import DropReel from './DropReel';
import GodsEyeView from './globe/GodsEyeView';
import VideoPlayer from './VideoPlayer';
import WiselionLive from './WiselionLive';
import AudioPlayer from './AudioPlayer';
import Chatbot from './Chatbot';

// Shape the live API data into what the existing card markup expects, so the
// UI is identical whether it's showing real or placeholder data.
const productToCard = (p: LiveProduct) => ({
  name: p.name,
  price: `$${(p.priceCents / 100).toFixed(2)}`,
  tag: p.stock > 0 ? 'IN STOCK' : 'SOLD OUT',
  img: p.imageUrl || MERCH[0].img,
  buyUrl: '',
});

// Hero background image. Drop the golden cyber-lion at public/hero-lion.png and
// it blends in automatically (with the neon veil/vignette on top).
// Phase 2 — the owner-supplied hero film. 1280x720, H.264, 8s, 2.9MB, copied
// byte-identical from the supplied original (md5 636f456a…). The poster is
// frame 2.5s of that same film, so the fallback is the film's own image and
// nothing was substituted or generated.
const HERO_VIDEO = '/wiselion-hero-gold.mp4';
const HERO_POSTER = '/wiselion-hero-gold-poster.jpg';
// Still fallback if the video cannot play at all.
const HERO_IMG = HERO_POSTER;

// Scrolls along the bottom of the hero film.
const TICKER = ['WISELION', 'MUSICIAN', 'LION ACTIVIST', 'KING'];

function Nav() {
  // Phase 3 — watch / globe / live join the existing destinations. They are
  // added, not substituted: every previous anchor is still here and still works.
  const links = ['watch', 'globe', 'live', 'music', 'tours', 'merch', 'reel', 'mission', 'tribe'];
  // Phase 2 — the nav was a single non-wrapping flex row. At 375px it
  // overflowed its container by 197px: MISSION, JOIN THE TRIBE and both social
  // icons were off-screen and unreachable, and the whole document scrolled
  // sideways. It is now a disclosure on small screens. The links are still
  // plain <a href="#..."> anchors — never <Link> — so React Router does not
  // intercept them and every existing in-page destination keeps working.
  const [open, setOpen] = useState(false);
  return (
    <nav className="nav">
      <a href="#top" className="nav-brand" onClick={() => setOpen(false)}>
        WISELION
      </a>
      <button
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="nav-links"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {open ? <><line x1="5" y1="5" x2="19" y2="19" /><line x1="19" y1="5" x2="5" y2="19" /></>
                : <><line x1="3" y1="7" x2="21" y2="7" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="17" x2="21" y2="17" /></>}
        </svg>
      </button>
      <div className={`nav-links${open ? ' open' : ''}`} id="nav-links">
        {links.map((l) => (
          <a key={l} href={`#${l}`} onClick={() => setOpen(false)}>
            {l === 'tribe' ? 'JOIN THE TRIBE' : l === 'globe' ? "GOD'S EYE" : l.toUpperCase()}
          </a>
        ))}
        <span className="nav-social-row">
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" title={`@${INSTAGRAM_HANDLE}`}
           className="nav-social">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Instagram">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        </a>
        <a href={TIKTOK_URL} target="_blank" rel="noreferrer" title={`@${TIKTOK_HANDLE}`}
           className="nav-social">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-label="TikTok">
            <path d="M16.5 3c.4 2.3 1.7 3.7 3.9 3.9v2.6c-1.3.1-2.5-.3-3.9-1.1v5.5c0 4-3 6.6-6.6 5.9-3.1-.6-4.4-4-3.2-6.8.9-2 2.9-3 5.3-2.8v2.7c-.4-.1-.9-.2-1.4-.1-1.3.2-2 1.2-1.8 2.5.2 1.3 1.5 2 2.8 1.7 1-.3 1.6-1.2 1.6-2.4V3h3.3z" />
          </svg>
        </a>
        </span>
      </div>
    </nav>
  );
}

// Phase 2 — the ember generator and flame wordmark were retired with the
// neon identity; the hero film now carries the motion.

// Hero background film. Falls back to the still if the video errors, and
// respects prefers-reduced-motion by showing the still instead of looping video.
function HeroMedia() {
  const [failed, setFailed] = useState(false);
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (failed || reduced) {
    // Reduced motion, or video blocked/failed: the film's own poster frame.
    // The page stays fully usable either way — nothing is gated on the video.
    return <img className="hero-media" src={HERO_IMG} alt="" aria-hidden="true" />;
  }
  return (
    <video
      className="hero-media hero-video"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      poster={HERO_POSTER}
      aria-hidden="true"
      onError={() => setFailed(true)}
    >
      <source src={HERO_VIDEO} type="video/mp4" />
    </video>
  );
}

function Hero() {
  return (
    <header id="top" className="hero hud">
      <span className="c-bl" /><span className="c-br" />
      {/* Looping hero film: Wiselion with the lion behind him. Muted + playsInline
          so mobile browsers allow autoplay; poster covers the load; if the video
          can't play we fall back to the lion-mask still. */}
      {/* Phase 3.1 — the film now lives in its own band. Previously the
          wordmark and a heavy bottom scrim sat ON TOP of the mask, which is
          what read as "lettering and lighting across the face". The footage
          itself was always clean: 192 frames inspected, no text in any of
          them. Nothing is drawn over the face any more, at any width. */}
      <div className="hero-film">
        <HeroMedia />
        <div className="hero-vignette" />
      </div>

      {/* Phase 2 — the wordmark and CTAs sit on the scrim band beneath the
          film rather than across his face, so the film reads full-bleed and
          the text stays legible without dimming the whole frame. */}
      <div className="hero-inner">
        <h1>WISELION<em>-LIKE-KING</em></h1>
        <div className="hero-tag">A wise lion like king</div>
        <div className="hero-cta">
          <a className="btn btn-gold" href="#music">Hear the music</a>
          <a className="btn btn-cyan" href="#tribe">Join the Tribe</a>
        </div>
      </div>

      {/* Name + billing scroll along the bottom edge instead of sitting on his
          face. Duplicated once so the marquee loops with no visible seam. */}
      <div className="hero-ticker" aria-label="WISELION — Musician, Lion Activist, King">
        <div className="hero-ticker-track">
          {[0, 1].map((n) => (
            <span className="hero-ticker-run" key={n} aria-hidden={n === 1}>
              {TICKER.map((t, i) => (
                <span className="hero-ticker-item" key={i}>
                  <b>{t}</b><i>◆</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}

function Music() {
  // One featured song. The earlier tracks and placeholder release cards were
  // removed at the owner's request (see MUSIC_PREVIOUS_ARCHIVE in data.ts).
  return (
    <section id="music" className="section">
      <div className="wrap">
        <div className="eyebrow">// MUSIC</div>
        <h2 style={{ fontSize: 32, marginBottom: 16 }}>Latest Release</h2>
        <div style={{ marginBottom: 16 }}>
          <video controls playsInline preload="metadata" poster={FEATURED_SONG.poster} src={FEATURED_SONG.videoSrc} aria-label={FEATURED_SONG.title} style={{ width: '100%', maxWidth: 960, aspectRatio: '16 / 9', background: '#000', borderRadius: 8, display: 'block' }} />
          <div style={{ marginTop: 8, fontFamily: 'var(--display)', color: 'var(--ivory)' }}>{FEATURED_SONG.title}</div>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
          <span style={{ color: 'var(--warm)', maxWidth: 560 }}>{FEATURED_SONG.campaignLine}</span>
          <a className="btn btn-gold" href="/road-to-2000">Join the Road to 2,000</a>
        </div>
        {/* Phase 1.1 — the previous buttons linked to Spotify's and Apple's
            HOMEPAGES, not to Wiselion artist pages, so they implied a presence
            the links did not prove. They are suppressed until real artist-page
            URLs exist (see STREAM_LINKS_UNVERIFIED_ARCHIVE in data.ts). No
            destination has been invented. */}
        <div style={{ marginTop: 24, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {STREAM_LINKS.length > 0 ? (
            <>
              <span style={{ fontFamily: 'var(--display)', color: 'var(--ivory)' }}>Stream everywhere:</span>
              {STREAM_LINKS.map((s) => (
                <a key={s.label} className="btn btn-cyan" href={s.url} target="_blank" rel="noreferrer">{s.label}</a>
              ))}
            </>
          ) : (
            <span style={{ fontSize: 13, color: 'var(--warm)' }}>
              Streaming links are not published yet — the video above plays here on the site.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

function Tours() {
  // Status colours: sold out reads muted, low stock warns, tickets lead in gold.
  const color = (s: string) => (s === 'SOLD OUT' ? 'var(--warm)' : s === 'LOW STOCK' ? 'var(--warn)' : 'var(--gold)');
  return (
    <section id="tours" className="section" style={{ background: 'var(--panel)' }}>
      <div className="wrap">
        <div className="eyebrow">// TOURS</div>
        <h2 style={{ fontSize: 32, marginBottom: 24 }}>The Roar Tour</h2>
        {/* Phase 1.1 — the four dates previously shown here were placeholder
            content rendered with live-looking ticket badges, including SOLD OUT
            on a show that does not exist. They are suppressed (see
            TOURS_UNVERIFIED_ARCHIVE in data.ts) and no dates were invented. The
            badge rendering below is kept intact for real dates. */}
        {TOURS.length === 0 && (
          <div className="card" style={{ marginBottom: 12 }}>
            <div style={{ color: 'var(--ivory)', fontFamily: 'var(--display)' }}>NO DATES ANNOUNCED YET</div>
            <div style={{ fontSize: 13, color: 'var(--warm)', marginTop: 6 }}>
              There are no confirmed shows on the calendar right now. Follow the socials below for the
              announcement, or get in touch about booking a show.
            </div>
          </div>
        )}
        {TOURS.map((t) => (
          <div key={t.city} className="card" style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 12 }}>
            <div style={{ fontFamily: 'var(--display)', color: 'var(--gold)', fontSize: 20, minWidth: 88 }}>{t.date}</div>
            <div style={{ flex: 1 }}>
              <div style={{ color: 'var(--ivory)', fontFamily: 'var(--display)' }}>{t.city}</div>
              <div style={{ fontSize: 12, color: 'var(--warm)' }}>{t.venue}</div>
            </div>
            <span className="btn" style={{ background: 'transparent', color: color(t.status), border: `1px solid ${color(t.status)}` }}>{t.status}</span>
          </div>
        ))}
        {/* Phase 1.1 — this was href="#", which scrolled to the top and did
            nothing. It now opens a pre-filled enquiry to the owner-operated
            address already used for merch orders. No booking service, agency or
            form backend has been invented. */}
        <a className="btn btn-cyan" href={bookingMailto()} style={{ marginTop: 8 }}>ENQUIRE ABOUT BOOKING</a>
      </div>
    </section>
  );
}

function Merch() {
  // Live products from the app's Prisma database; falls back to the
  // placeholder MERCH list in data.ts if the server isn't deployed yet.
  const [items, setItems] = useState(MERCH);
  useEffect(() => {
    getLiveProducts([]).then((live) => {
      if (live.length) setItems(live.map(productToCard));
    });
  }, []);

  return (
    <section id="merch" className="section">
      <div className="wrap">
        <div className="eyebrow">// MERCH</div>
        <h2 style={{ fontSize: 32, marginBottom: 24 }}>The Drop</h2>
        <div className="grid grid-3">
          {items.map((m) => (
            <div key={m.name} className="card gold">
              <div style={{ height: 280, overflow: 'hidden', background: 'var(--ob)' }}>
                <img src={m.img} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              <div style={{ fontFamily: 'var(--display)', fontSize: 10, color: 'var(--gold)', letterSpacing: 2, marginTop: 12 }}>{m.tag}</div>
              <div style={{ fontFamily: 'var(--display)', color: 'var(--ivory)', fontSize: 16, marginTop: 4 }}>{m.name}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                {/* No product is published anywhere yet, so an item without a buyUrl shows
                    an OPENING SOON label and NO button. It must never fall back to SHOP_URL:
                    that shop is in maintenance mode and a COP NOW leading there would be a
                    buy button to nowhere. Set buyUrl on the item to turn the button on. */}
                <span style={{ fontFamily: 'var(--display)', fontSize: m.buyUrl ? 22 : 13, letterSpacing: m.buyUrl ? 0 : 2, color: 'var(--gold)' }}>{m.price}</span>
                {m.buyUrl ? (
                  <a className="btn btn-gold" href={m.buyUrl} target="_blank" rel="noreferrer">COP NOW</a>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 20, fontFamily: 'var(--display)', fontSize: 12, color: 'var(--warm)' }}>
          Coronation — Chapter One. Printed to order. Model photos are AI-generated design mockups.
        </div>
      </div>
    </section>
  );
}

function Reel() {
  return (
    <section id="reel" className="section" style={{ background: 'var(--panel)' }}>
      <div className="wrap" style={{ display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        <DropReel />
        <div style={{ flex: 1, minWidth: 260 }}>
          <div className="eyebrow">// THE DROP REEL</div>
          <h2 style={{ fontSize: 34 }}>Wiselion × Tribe of Kings</h2>
          <p style={{ color: 'var(--warm)', maxWidth: 460 }}>
            Eight designs. One mask, every form. The same cinematic drop reel that runs in the app —
            now here on the web, calling each tee like a king.
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
            <a className="btn btn-gold" href="#merch">SHOP THE DROP</a>
            <a className="btn btn-cyan" href="#tribe">JOIN THE TRIBE</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Mission() {
  return (
    <section id="mission" className="section" style={{ background: 'var(--panel)' }}>
      <div className="wrap">
        <div className="eyebrow">// MISSION</div>
        <h2 style={{ fontSize: 32 }}>The Roar Kingdom Story</h2>
        {/* Phase 1.1 — this block previously stated that Wiselion "partners
            with Big Life Foundation" and that "every show, drop, and membership
            protects wild lions", showed four pillars describing that funding as
            already happening, displayed three unsourced counters (37 RANGERS /
            12,400 ACRES / $84K RAISED) and linked biglife.org/donate.
            No such arrangement has been verified, so all of it is suppressed —
            see PILLARS_UNVERIFIED_ARCHIVE and IMPACT_UNVERIFIED_ARCHIVE in
            data.ts. Nothing was invented to replace it. The block now points at
            /mission, which IS fully sourced and label-audited. */}
        <p style={{ color: 'var(--warm)', maxWidth: 620 }}>
          Wiselion stands for three commitments — the lions, an end to modern slavery, and historical
          memory. Every factual claim behind them is published with its source and a label saying what
          kind of claim it is.
        </p>
        <div className="grid grid-2" style={{ marginTop: 20 }}>
          <div className="card purple">
            <div style={{ color: 'var(--ivory)', fontSize: 14, marginBottom: 12 }}>
              The mission page states each commitment in full, cites every figure at its original
              source, and says plainly where a number cannot be confirmed.
            </div>
            <a className="btn btn-cyan" href="/mission">READ THE MISSION</a>
          </div>
          {IMPACT.length > 0 && (
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignContent: 'start' }}>
              {IMPACT.map((s) => (
                <div key={s.label} className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--display)', fontSize: 28, color: 'var(--gold)' }} className="glow-cyan">{s.value}</div>
                  <div style={{ fontSize: 10, color: 'var(--warm)', letterSpacing: 1 }}>{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Tribe() {
  return (
    <section id="tribe" className="section">
      <div className="wrap">
        <div className="eyebrow">// MEMBERSHIP</div>
        <h2 style={{ fontSize: 32, marginBottom: 24 }}>Join the Tribe</h2>
        <div className="grid grid-3">
          {TIERS.map((t) => (
            <div key={t.name} className={`card ${t.featured ? 'gold' : ''}`} style={t.featured ? { borderColor: 'var(--gold)' } : undefined}>
              {t.featured && <div style={{ fontFamily: 'var(--display)', fontSize: 10, color: 'var(--gold)', letterSpacing: 2 }}>MOST POPULAR</div>}
              <div style={{ fontFamily: 'var(--display)', color: 'var(--ivory)', fontSize: 18, marginTop: 4 }}>{t.name}</div>
              <div style={{ margin: '8px 0 14px' }}>
                <span style={{ fontFamily: 'var(--display)', fontSize: 32, color: t.featured ? 'var(--gold)' : 'var(--gold)' }}>{t.price}</span>
                <span style={{ fontSize: 11, color: 'var(--warm)' }}> {t.sub}</span>
              </div>
              {t.perks.map((p) => (
                <div key={p} style={{ fontSize: 13, color: 'var(--ivory)', marginBottom: 6 }}>✦ {p}</div>
              ))}
              {/* Phase 1.1 — these were <button> elements with no onClick: a
                  visitor clicking SUBSCRIBE on the paid tier got nothing at
                  all. No checkout has been faked. The free tier now opens a
                  real enquiry email; the paid tier shows an honest unavailable
                  state until Stripe subscription checkout is connected. */}
              {t.price === '$0' ? (
                <a className="btn btn-cyan" href={joinFreeMailto()} style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}>
                  JOIN FREE
                </a>
              ) : (
                <>
                  <span
                    className="btn"
                    aria-disabled="true"
                    style={{ marginTop: 12, width: '100%', justifyContent: 'center', background: 'transparent', color: 'var(--warm)', border: '1px solid var(--line)', cursor: 'default' }}
                  >
                    SIGN-UP OPENING SOON
                  </span>
                  <div style={{ fontSize: 11, color: 'var(--warm)', marginTop: 8, textAlign: 'center' }}>
                    Paid membership is not open yet. Join on the free CUB tier and you will hear first.
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <Hero />
      {/* Phase 3 — visual communication, the globe, then the live destination,
          ahead of the existing catalogue sections, which are unchanged. */}
      <VideoPlayer />
      <GodsEyeView />
      <WiselionLive />
      <Music />
      <Tours />
      <Merch />
      <Reel />
      <Mission />
      <Tribe />
      <footer className="site-footer">
        <span>© WISELION · A TRIBE OF KINGS LINE · built Claude-native</span>
        <span style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
            INSTAGRAM @{INSTAGRAM_HANDLE.toUpperCase()}
          </a>
          <a href={YOUTUBE_URL} target="_blank" rel="noreferrer">
            YOUTUBE @{YOUTUBE_HANDLE.toUpperCase()}
          </a>
          <a href={TIKTOK_URL} target="_blank" rel="noreferrer">
            TIKTOK @{TIKTOK_HANDLE.toUpperCase()}
          </a>
        </span>
      </footer>
      <Chatbot />
    </>
  );
}
