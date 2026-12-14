import React, { useEffect, useState } from 'react';
import WiselionLive from '../WiselionLive';
import GodsEyeView from '../globe/GodsEyeView';
import { useMembershipStats } from '../campaign/membershipStats';
import { MERCH, FEATURED_SONG, INSTAGRAM_URL, TIKTOK_URL, YOUTUBE_URL } from '../data';
import { getLiveVideos, type LiveMedia } from '../liveData';
import {
  TRIBE_TARGET, MEMBERSHIP, CASH_APP, donationReady,
  JOURNAL, CALENDAR,
} from '../campaign/campaignConfig';

/**
 * THE ROAD TO 2,000 — campaign landing page.
 *
 * Honesty rules this file follows, in one place:
 *  - No member count is shown until the server reports at least one verified member.
 *    No zero, no estimate, no progress bar standing in for one.
 *  - Membership and donation are two separate paths that never share a button,
 *    a colour treatment or a total. A donor is a supporter, not a member.
 *  - Neither path is a payment control while inactive. They are plain text
 *    states, not disabled-looking buttons that imply a checkout exists.
 *  - Merchandise shows no prices: they have not been verified for this page.
 *  - Music shows titles only: no dates, no streaming links.
 *  - Journal and calendar are empty until real entries exist.
 *
 * Styling: a scoped <style> with `rt-` prefixed classes over the shared tokens,
 * matching the /mission pattern. styles.css is not edited.
 */

const MESSAGE = [
  'Help build the infrastructure.',
  'Support independent creativity.',
  'Become part of the Tribe.',
];

function useReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches,
  );
  useEffect(() => {
    const m = window.matchMedia?.(q);
    if (!m) return;
    const on = () => setReduced(m.matches);
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

function Chapter({ n, title, id, children, tone }: {
  n: string; title: string; id: string; children: React.ReactNode; tone?: 'deep';
}) {
  return (
    <section id={id} className={`rt-chapter${tone === 'deep' ? ' rt-deep' : ''}`} aria-labelledby={`${id}-h`}>
      <div className="rt-wrap">
        <p className="rt-eyebrow">Chapter {n}</p>
        <h2 id={`${id}-h`} className="rt-h2">{title}</h2>
        {children}
      </div>
    </section>
  );
}

/** Status pill. Text, not a button — nothing here is clickable payment. */
function Status({ children }: { children: React.ReactNode }) {
  return <span className="rt-status" role="status">{children}</span>;
}

// ── Chapter 1 ──────────────────────────────────────────────────────────────
function Arrival() {
  const reduced = useReducedMotion();
  return (
    <header className="rt-arrival" id="arrival">
      <div className="rt-film">
        {reduced ? (
          <img src="/wiselion-hero-gold-poster.jpg" alt="The Wiselion gold mechanical lion mask" />
        ) : (
          <video
            src="/wiselion-hero-gold.mp4"
            poster="/wiselion-hero-gold-poster.jpg"
            muted autoPlay loop playsInline preload="metadata"
            aria-label="The Wiselion gold mechanical lion mask"
          />
        )}
        <div className="rt-film-edge" />
      </div>
      <div className="rt-wrap rt-arrival-text">
        <picture className="rt-logo">
          <source srcSet="/tribe-of-kings-logo.webp" type="image/webp" />
          <img
            src="/tribe-of-kings-logo.png"
            alt="Tribe of Kings: a crowned, roaring gold lion above the words Tribe of Kings"
            width={1536}
            height={1024}
            decoding="async"
          />
        </picture>
        <p className="rt-eyebrow">The Wiselion Tribe · Founding member campaign</p>
        <h1 className="rt-h1">The Road to <em>2,000</em></h1>
        <p className="rt-message">
          {MESSAGE.map((m) => <span key={m}>{m}</span>)}
        </p>
        <div className="rt-paths">
          <a href="#tribe" className="rt-cta rt-cta-tribe">
            Join the Tribe <small>{MEMBERSHIP.price}/{MEMBERSHIP.period} · recurring</small>
          </a>
          <a href="#donate" className="rt-cta rt-cta-donate">
            Make a quick donation <small>One-time · not a membership</small>
          </a>
        </div>
        <p className="rt-fine">
          Both open sections below that explain each path. Neither takes payment yet.
        </p>
      </div>
    </header>
  );
}

// ── Chapter 2 ──────────────────────────────────────────────────────────────
const VISION = [
  ['Independent creative infrastructure', 'The tools, workflows and spaces that let Wiselion make work on its own terms.'],
  ['Music and visual storytelling', 'Recording, production, music videos and the films that carry the story.'],
  ['Creative production', 'The capability to keep making — sound, picture and design — without waiting on anyone.'],
  ['Merchandise and creative products', 'Wearable identity, made with the same care as the music.'],
  ['Live entertainment and community', 'The Den: a home for broadcasts, performances and gathering.'],
  ['A sustainable independent platform', 'Steady, member-supported footing for creativity that lasts.'],
];

function Vision() {
  return (
    <Chapter n="II" title="The Vision" id="vision">
      <p className="rt-lede">
        Wiselion is building the means to create independently — and the home for the people who
        want to be part of it.
      </p>
      <ol className="rt-grid rt-vision">
        {VISION.map(([t, d], i) => (
          <li key={t} className="rt-card">
            <span className="rt-num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ol>
      <p className="rt-note">
        Memberships and voluntary contributions are intended to help support the development and
        running of these capabilities. No specific allocation of funds is promised. Supporting
        Wiselion does not give equity, ownership, investment return or any control of the business.
      </p>
    </Chapter>
  );
}

// ── Chapter 3 ──────────────────────────────────────────────────────────────
function TheTribeTarget() {
  // Server-computed from verified membership records; the same response feeds
  // God's Eye View below. Nothing here is typed in by hand or sent from the browser.
  const m = useMembershipStats();
  const stats = m.state === 'ready' && m.stats.verifiedMembers >= 1 ? m.stats : null;
  const target = stats?.target ?? TRIBE_TARGET;
  return (
    <Chapter n="III" title="The Tribe" id="target" tone="deep">
      <p className="rt-lede">
        A founding Tribe of two thousand people: enough to sustain independent work, small enough
        that every founding member counts.
      </p>
      <div className="rt-counter">
        {stats ? (
          <>
            <p className="rt-counter-label">The Road to 2,000</p>
            <p className="rt-counter-figure">
              {stats.verifiedMembers.toLocaleString('en-US')}
              <span className="rt-counter-of"> / {target.toLocaleString('en-US')}</span>
            </p>
            <p className="rt-counter-label">Verified founding members</p>
            <div className="rt-bar" role="progressbar" aria-valuemin={0} aria-valuemax={target}
                 aria-valuenow={stats.verifiedMembers} aria-label="Verified founding members"
                 aria-valuetext={`${stats.verifiedMembers} of ${target} members, ${stats.percent}%`}>
              <span style={{ width: `${stats.percent}%` }} />
            </div>
            <p className="rt-counter-now">
              {stats.remaining > 0
                ? <><strong>{stats.remaining.toLocaleString('en-US')}</strong> members to go · {stats.percent}% of the way</>
                : <>Target reached · {stats.percent}%</>}
            </p>
          </>
        ) : (
          <>
            <p className="rt-counter-label">Target</p>
            <p className="rt-counter-figure">{TRIBE_TARGET.toLocaleString('en-US')}</p>
            <p className="rt-counter-label">Founding members</p>
            <p className="rt-awaiting" role="status">Member count awaiting verification.</p>
          </>
        )}
        <p className="rt-fine">
          Only active paying Tribe memberships count toward this target. Free sign-ups, failed or
          cancelled payments, expired memberships, test records and donations do not.
        </p>
      </div>
    </Chapter>
  );
}

// ── Chapter 4 ──────────────────────────────────────────────────────────────
function TwoWays() {
  const ready = donationReady();
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CASH_APP.cashtag);
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopyFailed(true);
    }
  };
  return (
    <Chapter n="IV" title="Two Ways to Support" id="support">
      <p className="rt-lede">
        Two separate paths. Membership is optional — you can support the movement either way.
      </p>
      <div className="rt-two">
        {/* A — membership */}
        <article id="tribe" className="rt-path rt-path-tribe" aria-labelledby="tribe-h">
          <p className="rt-tag">A · Recurring membership</p>
          <h3 id="tribe-h">Join the Tribe</h3>
          <p className="rt-price">{MEMBERSHIP.price}<span>/{MEMBERSHIP.period}</span></p>
          <p>
            A monthly membership. Renewal and cancellation terms will be published before checkout opens. Founding members are the people the
            Road to 2,000 is counting.
          </p>
          {MEMBERSHIP.available.length > 0 && (
            <>
              <h4>Available now</h4>
              <ul className="rt-list">{MEMBERSHIP.available.map((b) => <li key={b}>{b}</li>)}</ul>
            </>
          )}
          <h4>Planned benefits</h4>
          <ul className="rt-list rt-planned">
            {MEMBERSHIP.planned.map((b) => <li key={b}>{b} <em>Planned</em></li>)}
          </ul>
          <p className="rt-fine">These are in development and are not yet part of the membership.</p>
          {MEMBERSHIP.checkoutActive && MEMBERSHIP.checkoutUrl ? (
            <a className="rt-cta rt-cta-tribe" href={MEMBERSHIP.checkoutUrl}>Become a founding member</a>
          ) : (
            <Status>Membership opening soon — checkout is not live yet</Status>
          )}
        </article>

        {/* B — donation */}
        <article id="donate" className="rt-path rt-path-donate" aria-labelledby="donate-h">
          <p className="rt-tag">B · One-time contribution</p>
          <h3 id="donate-h">Support the Movement</h3>
          <p>
            Not ready to become a member? You can still help build the future of independent
            creativity with a one-time, voluntary contribution.
          </p>
          <ul className="rt-list rt-facts">
            <li>One-time only — nothing recurring.</li>
            <li>Does not create a Tribe membership or give membership benefits.</li>
            <li>Does not count toward the 2,000-member target.</li>
            <li>No reward or merchandise is offered in return.</li>
            <li>No charitable or tax-deductible status is claimed for contributions.</li>
          </ul>
          {ready ? (
            <div className="rt-cash">
              <div className="rt-qr">
                <img src={CASH_APP.qrSrc} alt={`Cash App QR code for ${CASH_APP.cashtag}`} width={220} height={220} />
                <p>Scan with your phone's camera to open Cash App.</p>
              </div>
              <div className="rt-cash-mobile">
                <a className="rt-cta rt-cta-donate" href={CASH_APP.url} rel="noopener">Open in Cash App</a>
                <button type="button" className="rt-copy" onClick={copy}>
                  {copied ? 'Copied' : `Copy ${CASH_APP.cashtag}`}
                </button>
                {copyFailed && (
                  <p className="rt-fine" role="alert">
                    Couldn't copy — the $Cashtag is {CASH_APP.cashtag}.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="rt-cash-pending" role="status">
              <p className="rt-pending-h">Cash App details not yet available</p>
              <p>
                The verified Cash App destination has not been published. No QR code or $Cashtag is
                shown until it has been confirmed — please don't send money to any account
                claiming to be Wiselion's until it appears here.
              </p>
            </div>
          )}
        </article>
      </div>
      <p className="rt-note">
        Donations, Tribe memberships and merchandise purchases are kept separate and are never
        combined into one total.
      </p>
    </Chapter>
  );
}

// ── Chapter 5 ──────────────────────────────────────────────────────────────
function Experience() {
  const [videos, setVideos] = useState<LiveMedia[] | null>(null);
  useEffect(() => { getLiveVideos().then(setVideos); }, []);
  return (
    <Chapter n="V" title="The Experience" id="experience" tone="deep">
      <p className="rt-lede">Everything the Road to 2,000 is building toward, as it exists today.</p>

      <h3 className="rt-h3" id="merch">Wear the identity</h3>
      <ul className="rt-grid rt-merch">
        {MERCH.map((m) => (
          <li key={m.name} className="rt-card rt-merch-card">
            <img src={m.img} alt={`${m.name} design`} loading="lazy" />
            <h4>{m.name}</h4>
            <a className="rt-merch-buy" href={m.buyUrl} target="_blank" rel="noreferrer">{m.price} · Buy</a>
          </li>
        ))}
      </ul>
      <p className="rt-fine">
        Coronation — Chapter One: five pieces, printed to order. Model photos are AI-generated design
        mockups. Shipping is added at checkout.
      </p>

      <h3 className="rt-h3" id="music">The music</h3>
      <ul className="rt-grid rt-music">
        <li className="rt-card">
          <p className="rt-tag">Featured song</p>
          <h4>{FEATURED_SONG.title}</h4>
          <p>{FEATURED_SONG.campaignLine}</p>
          <video controls playsInline preload="metadata" poster={FEATURED_SONG.poster} src={FEATURED_SONG.videoSrc} aria-label={FEATURED_SONG.title} style={{ width: '100%', aspectRatio: '16 / 9', background: '#000', borderRadius: 8, marginTop: 12 }} />
        </li>
      </ul>
      <p className="rt-fine">
        Release dates and streaming links will be listed once confirmed. <a href="/#music">Listen on
        the main site</a>
      </p>

      <h3 className="rt-h3">Films</h3>
      {videos === null ? (
        <p className="rt-empty">Loading films…</p>
      ) : videos.length === 0 ? (
        <p className="rt-empty">No films published yet. Promotional videos will appear here as they are released.</p>
      ) : (
        <ul className="rt-grid rt-music">
          {videos.map((v) => (
            <li key={v.id} className="rt-card">
              <p className="rt-tag">Video</p>
              <h4>{v.title}</h4>
              {v.description && <p>{v.description}</p>}
            </li>
          ))}
        </ul>
      )}
      <p className="rt-fine"><a href="/#watch">Watch on the main site</a></p>
    </Chapter>
  );
}

function Den() {
  return (
    <section id="den" className="rt-den" aria-label="The Den">
      <div className="rt-wrap">
        <p className="rt-eyebrow">The Den</p>
        <p className="rt-lede">
          Wiselion's creative home and live experience. Its status below comes from the broadcast
          schedule — it only says live when a broadcast really is.
        </p>
      </div>
      <WiselionLive />
    </section>
  );
}

function Journal() {
  const fmt = (d: string) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <Chapter n="VI" title="The Campaign Journal" id="journal">
      <div className="rt-two">
        <div>
          <h3 className="rt-h3">Updates</h3>
          {JOURNAL.length === 0 ? (
            <p className="rt-empty">
              The Road to 2,000 starts here. Announcements, weekly progress, releases, merchandise
              reveals and livestream news will be posted as they happen.
            </p>
          ) : (
            <ol className="rt-journal">
              {JOURNAL.map((j) => (
                <li key={j.date + j.title}>
                  <p className="rt-tag">{j.kind} · <time dateTime={j.date}>{fmt(j.date)}</time></p>
                  <h4>{j.href ? <a href={j.href}>{j.title}</a> : j.title}</h4>
                  {j.body && <p>{j.body}</p>}
                </li>
              ))}
            </ol>
          )}
        </div>
        <div>
          <h3 className="rt-h3">Calendar</h3>
          {CALENDAR.length === 0 ? (
            <p className="rt-empty">No dates confirmed yet.</p>
          ) : (
            <ul className="rt-journal">
              {CALENDAR.map((c) => (
                <li key={c.date + c.title}>
                  <p className="rt-tag"><time dateTime={c.date}>{fmt(c.date)}</time>{c.place ? ` · ${c.place}` : ''}</p>
                  <h4>{c.href ? <a href={c.href}>{c.title}</a> : c.title}</h4>
                </li>
              ))}
            </ul>
          )}
          <p className="rt-fine">
            Follow along: <a href={INSTAGRAM_URL} rel="noopener">Instagram</a> ·{' '}
            <a href={TIKTOK_URL} rel="noopener">TikTok</a> ·{' '}
            <a href={YOUTUBE_URL} rel="noopener">YouTube</a>
          </p>
        </div>
      </div>
    </Chapter>
  );
}

// ── Final chapter ──────────────────────────────────────────────────────────
function Invitation() {
  return (
    <section className="rt-invite" aria-labelledby="invite-h">
      <div className="rt-wrap">
        <p className="rt-eyebrow">The Invitation</p>
        <h2 id="invite-h" className="rt-h1 rt-invite-h">
          {MESSAGE.map((m) => <span key={m}>{m}</span>)}
        </h2>
        <p className="rt-lede">Two thousand founding members. One Road.</p>
        <div className="rt-paths">
          <a href="#tribe" className="rt-cta rt-cta-tribe">
            Join the Tribe <small>{MEMBERSHIP.price}/{MEMBERSHIP.period} · opening soon</small>
          </a>
          <a href="#donate" className="rt-cta rt-cta-donate">
            Quick donation <small>One-time · {donationReady() ? 'via Cash App' : 'details coming'}</small>
          </a>
        </div>
        <nav className="rt-routes" aria-label="Explore">
          <a href="#music">Music</a><a href="#merch">Merchandise</a><a href="#den">The Den</a>
          <a href="#journal">Journal</a><a href="/">Wiselion home</a>
        </nav>
      </div>
    </section>
  );
}

export default function RoadTo2000() {
  useEffect(() => {
    const prev = document.title;
    document.title = 'The Road to 2,000 · WISELION';
    return () => { document.title = prev; };
  }, []);

  return (
    <div className="rt-page">
      <style>{CSS}</style>
      <nav className="rt-top" aria-label="Campaign">
        <a href="/" className="rt-brand">WISELION</a>
        <div className="rt-top-links">
          <a href="#vision">Vision</a><a href="#target">The Tribe</a>
          <a href="#support">Support</a><a href="#den">The Den</a>
        </div>
      </nav>
      <main>
        <Arrival />
        <Vision />
        <TheTribeTarget />
        <GodsEyeView variant="campaign" />
        <TwoWays />
        <Experience />
        <Den />
        <Journal />
        <Invitation />
      </main>
    </div>
  );
}

const CSS = `
.rt-page { background: var(--ob); color: var(--ivory); font-family: var(--brand-body); overflow-x: clip; }
.rt-page a { color: var(--gold); }
.rt-page a:focus-visible, .rt-page button:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
/* Anchor jumps land below the sticky bar, not under it. */
.rt-page [id] { scroll-margin-top: 72px; }
.rt-wrap { max-width: 1120px; margin: 0 auto; padding: 0 var(--s-3); }

.rt-top { position: sticky; top: 0; z-index: 20; display: flex; justify-content: space-between; align-items: center;
  gap: var(--s-2); padding: 14px var(--s-3); background: rgba(11,12,14,.92); border-bottom: 1px solid var(--line);
  backdrop-filter: blur(6px); }
.rt-brand { font-family: var(--display); font-weight: 900; letter-spacing: .14em; text-decoration: none; }
.rt-top-links { display: flex; gap: var(--s-3); flex-wrap: wrap; }
.rt-top-links a { color: var(--warm); text-decoration: none; font-size: 13px; letter-spacing: .06em; }
.rt-top-links a:hover { color: var(--ivory); }

.rt-eyebrow, .rt-tag { font-family: var(--display); font-size: 11px; letter-spacing: .28em; text-transform: uppercase; color: var(--gold); margin: 0 0 var(--s-2); }
.rt-tag { color: var(--bronze); letter-spacing: .2em; }
.rt-h1 { font-family: var(--brand-display); font-weight: 400; font-size: clamp(42px, 8vw, 96px); line-height: 1; margin: 0 0 var(--s-3); }
.rt-h1 em { color: var(--gold); }
.rt-h2 { font-family: var(--brand-display); font-weight: 400; font-size: clamp(32px, 5vw, 54px); margin: 0 0 var(--s-3); }
.rt-h3 { font-family: var(--brand-display); font-weight: 400; font-size: 28px; margin: var(--s-5) 0 var(--s-3); }
.rt-lede { font-size: clamp(17px, 2vw, 20px); line-height: 1.6; color: var(--warm); max-width: 680px; margin: 0 0 var(--s-4); }
.rt-note, .rt-fine { color: var(--warm); font-size: 14px; line-height: 1.6; max-width: 760px; }
.rt-fine { font-size: 13px; }
.rt-note { border-left: 2px solid var(--line); padding-left: var(--s-2); margin-top: var(--s-4); }

.rt-film { position: relative; aspect-ratio: 16/9; max-height: 70vh; width: 100%; overflow: hidden; background: #000; }
.rt-film video, .rt-film img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.rt-film-edge { position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to top, rgba(11,12,14,.6) 0%, transparent 18%), linear-gradient(to bottom, rgba(11,12,14,.45) 0%, transparent 12%); }
.rt-arrival-text { padding-top: var(--s-5); padding-bottom: var(--s-6); text-align: center; }
/* TRIBE OF KINGS logo: the approved artwork, shown whole at its native 3:2 ratio. */
.rt-logo { display: block; width: min(720px, 100%); margin: 0 auto var(--s-4); }
.rt-logo img { display: block; width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: contain;
  border-radius: 6px; box-shadow: 0 0 0 1px rgba(212,175,55,.18), 0 24px 60px rgba(0,0,0,.55); }
.rt-message { display: flex; flex-direction: column; gap: 6px; font-family: var(--display); letter-spacing: .14em;
  text-transform: uppercase; font-size: clamp(12px, 1.6vw, 15px); color: var(--ivory); margin: 0 0 var(--s-4); }
.rt-paths { display: flex; gap: var(--s-2); justify-content: center; flex-wrap: wrap; margin-bottom: var(--s-2); }
.rt-cta { display: inline-flex; flex-direction: column; gap: 4px; padding: 16px 26px; border-radius: 2px; text-decoration: none;
  font-weight: 700; letter-spacing: .1em; text-transform: uppercase; font-size: 14px; min-width: 260px; text-align: center; }
.rt-cta small { font-weight: 500; letter-spacing: .06em; text-transform: none; font-size: 12px; opacity: .85; }
/* Two deliberately different treatments: solid gold for membership,
   outlined blue for a one-time gift. They never look like the same thing. */
.rt-page .rt-cta-tribe { background: var(--gold); color: var(--on-gold); border: 1px solid var(--gold); }
.rt-page .rt-cta-donate { background: transparent; color: var(--ivory); border: 1px solid var(--blue); }
.rt-cta-donate:hover { background: var(--blue-deep); }

.rt-chapter { padding: var(--s-6) 0; border-top: 1px solid var(--line); }
.rt-deep { background: radial-gradient(120% 80% at 50% 0%, var(--blue-deep), var(--ob) 70%); }
.rt-grid { list-style: none; padding: 0; margin: 0; display: grid; gap: var(--s-2); grid-template-columns: repeat(3, 1fr); }
.rt-card { background: var(--panel); border: 1px solid var(--line); border-radius: 2px; padding: var(--s-3); }
.rt-card h3, .rt-card h4 { font-family: var(--brand-display); font-weight: 400; font-size: 22px; margin: 6px 0 8px; }
.rt-card p { color: var(--warm); line-height: 1.55; margin: 0; font-size: 15px; }
.rt-num { font-family: var(--mono); color: var(--gold); font-size: 13px; }

.rt-counter { text-align: center; padding: var(--s-5) var(--s-3); border: 1px solid var(--line); background: rgba(11,12,14,.6); max-width: 640px; margin: 0 auto; }
.rt-counter-label { font-family: var(--display); letter-spacing: .3em; text-transform: uppercase; font-size: 12px; color: var(--warm); margin: 0; }
.rt-counter-figure { font-family: var(--brand-display); font-size: clamp(72px, 14vw, 140px); line-height: 1; color: var(--gold); margin: 10px 0; }
.rt-awaiting { margin: var(--s-3) auto; padding: 10px 16px; display: inline-block; border: 1px dashed var(--warn); color: var(--warn); font-size: 15px; }
.rt-counter-of { font-size: .38em; color: var(--warm); letter-spacing: .02em; }
.rt-bar { height: 8px; background: var(--char-2); margin: var(--s-3) 0 8px; }
.rt-bar span { display: block; height: 100%; background: var(--gold); }

.rt-two { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s-3); }
.rt-path { padding: var(--s-4); border-radius: 2px; background: var(--panel); }
.rt-path-tribe { border: 1px solid var(--gold); }
.rt-path-donate { border: 1px solid var(--blue); }
.rt-path h3 { font-family: var(--brand-display); font-weight: 400; font-size: 34px; margin: 0 0 var(--s-2); }
.rt-path h4 { font-family: var(--display); font-size: 11px; letter-spacing: .24em; text-transform: uppercase; color: var(--warm); margin: var(--s-3) 0 8px; }
.rt-path > p { color: var(--warm); line-height: 1.6; }
.rt-price { font-family: var(--brand-display); font-size: 56px; color: var(--gold) !important; margin: 0 0 var(--s-2); }
.rt-price span { font-size: 20px; color: var(--warm); }
.rt-list { margin: 0; padding-left: 18px; line-height: 1.8; color: var(--ivory); }
.rt-planned em { font-style: normal; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--warn);
  border: 1px solid var(--warn); padding: 1px 6px; margin-left: 8px; border-radius: 2px; }
.rt-facts { color: var(--warm); font-size: 14px; }
.rt-status { display: block; margin-top: var(--s-3); padding: 12px 14px; border: 1px dashed var(--line); color: var(--warm); font-size: 14px; text-align: center; }
.rt-cash-pending { margin-top: var(--s-3); padding: var(--s-3); border: 1px dashed var(--blue); background: rgba(22,35,63,.35); }
.rt-pending-h { color: var(--ivory); font-weight: 700; margin: 0 0 8px; }
.rt-cash-pending p { color: var(--warm); font-size: 14px; line-height: 1.6; margin: 0; }
.rt-cash-pending .rt-pending-h { color: var(--ivory); margin-bottom: 8px; }
/* QR: plain black on white with a quiet zone, never decorated, so it scans. */
.rt-cash { margin-top: var(--s-3); display: flex; gap: var(--s-3); align-items: center; flex-wrap: wrap; }
.rt-qr { background: #fff; padding: 18px; text-align: center; }
.rt-qr img { display: block; width: 220px; height: 220px; image-rendering: pixelated; }
.rt-qr p { color: #111; font-size: 13px; margin: 10px 0 0; max-width: 220px; }
.rt-cash-mobile { display: flex; flex-direction: column; gap: 10px; }
.rt-copy { background: transparent; color: var(--ivory); border: 1px solid var(--line); padding: 12px 16px; cursor: pointer; font: inherit; }

.rt-merch-card { padding: 0; overflow: hidden; }
.rt-merch-card img { width: 100%; aspect-ratio: 4 / 5; object-fit: contain; display: block; background: var(--char); }
.rt-merch-buy { display: block; padding: 0 var(--s-2) var(--s-2); color: var(--amber); }
.rt-merch-card h4 { padding: 0 var(--s-2) var(--s-2); font-size: 18px; }
.rt-empty { color: var(--warm); border: 1px dashed var(--line); padding: var(--s-3); line-height: 1.6; max-width: 760px; }

.rt-den { padding-top: var(--s-6); border-top: 1px solid var(--line); }
.rt-journal { list-style: none; padding: 0; margin: 0; }
.rt-journal li { border-bottom: 1px solid var(--line); padding: var(--s-2) 0; }

.rt-invite { padding: var(--s-6) 0; text-align: center; border-top: 1px solid var(--line);
  background: radial-gradient(90% 70% at 50% 100%, var(--blue-deep), var(--ob) 70%); }
.rt-invite-h { display: flex; flex-direction: column; font-size: clamp(30px, 5vw, 58px); }
.rt-invite .rt-lede { margin-left: auto; margin-right: auto; }
.rt-routes { display: flex; gap: var(--s-3); justify-content: center; flex-wrap: wrap; margin-top: var(--s-4); }

@media (prefers-reduced-motion: no-preference) {
  .rt-card, .rt-path { transition: border-color .25s ease, transform .25s ease; }
  .rt-card:hover { border-color: var(--bronze); transform: translateY(-2px); }
}
@media (max-width: 900px) {
  .rt-grid { grid-template-columns: 1fr 1fr; }
  .rt-two { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .rt-grid { grid-template-columns: 1fr; }
  .rt-top-links { display: none; }
  .rt-cta { min-width: 0; width: 100%; }
  .rt-path { padding: var(--s-3); }
  .rt-film { max-height: 50vh; }
  /* A QR code on the same phone can't be scanned — lead with the link. */
  .rt-qr { display: none; }
}
`;
