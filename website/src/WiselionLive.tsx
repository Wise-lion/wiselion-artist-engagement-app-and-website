import { useEffect, useState } from 'react';
import { getLiveStreams, type LiveStream } from './liveData';
import { LIVE_CHANNEL_URL, LIVE_PLATFORM } from './data';

/**
 * Wiselion Live — a destination, not a broadcast platform.
 *
 * THE RULE THIS FILE EXISTS TO ENFORCE: the site never says Wiselion is live
 * because a streaming link exists. LIVE is shown only when a record returned by
 * `GET /api/public/streams` carries status 'LIVE' — a value only an authorised
 * administrator can set through the existing admin stream routes. With no API
 * reachable, or no such record, the state is OFFLINE. There is no clock-based
 * guess and no "probably live".
 *
 * No ingest server, chat, embed infrastructure or streaming-service clone is
 * built here. No account is assumed: if no channel URL has been configured the
 * section says so rather than linking somewhere invented.
 */

type View =
  | { s: 'loading' }
  | { s: 'live'; stream: LiveStream }
  | { s: 'upcoming'; stream: LiveStream }
  | { s: 'offline' };

export default function WiselionLive() {
  const [view, setView] = useState<View>({ s: 'loading' });

  useEffect(() => {
    let alive = true;
    getLiveStreams([]).then((streams) => {
      if (!alive) return;
      const live = streams.find((x) => x.status === 'LIVE');
      if (live) return setView({ s: 'live', stream: live });
      const next = streams
        .filter((x) => x.status === 'UPCOMING')
        .sort((a, b) => +new Date(a.scheduledAt) - +new Date(b.scheduledAt))[0];
      setView(next ? { s: 'upcoming', stream: next } : { s: 'offline' });
    });
    return () => { alive = false; };
  }, []);

  const when = (iso: string) => {
    const d = new Date(iso);
    return isNaN(+d) ? iso : d.toLocaleString(undefined, {
      weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
    });
  };

  const channelButton = LIVE_CHANNEL_URL ? (
    <a className="btn btn-cyan" href={LIVE_CHANNEL_URL} target="_blank" rel="noreferrer">
      Go to the {LIVE_PLATFORM} channel
    </a>
  ) : null;

  return (
    <section id="live" className="section">
      <div className="wrap">
        <div className="eyebrow">// WISELION LIVE</div>
        <h2>Enter the Den</h2>

        <div style={{ background: 'var(--panel)', border: '1px solid rgba(81,64,43,.55)', borderRadius: 3, padding: 26, marginTop: 20 }}>
          {view.s === 'loading' && <span style={{ color: 'var(--warm)' }}>Checking the broadcast schedule…</span>}

          {view.s === 'live' && (
            <>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#9AE4B8', fontSize: 12, letterSpacing: '.2em', textTransform: 'uppercase', marginBottom: 12 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#9AE4B8' }} /> Live now
              </span>
              <h3 style={{ marginBottom: 8 }}>{view.stream.title}</h3>
              {view.stream.description && <p style={{ marginTop: 0 }}>{view.stream.description}</p>}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>
                {LIVE_CHANNEL_URL ? (
                  <a className="btn btn-gold" href={LIVE_CHANNEL_URL} target="_blank" rel="noreferrer">Watch live</a>
                ) : (
                  <span style={{ color: 'var(--warn)', fontSize: 13 }}>
                    A broadcast is live, but no watch destination has been configured yet.
                  </span>
                )}
              </div>
            </>
          )}

          {view.s === 'upcoming' && (
            <>
              <span style={{ display: 'inline-block', color: 'var(--warn)', fontSize: 12, letterSpacing: '.2em', textTransform: 'uppercase', marginBottom: 12 }}>
                Next broadcast
              </span>
              <h3 style={{ marginBottom: 8 }}>{view.stream.title}</h3>
              <div style={{ color: 'var(--gold)', fontSize: 14, marginBottom: 10 }}>{when(view.stream.scheduledAt)}</div>
              {view.stream.description && <p style={{ marginTop: 0 }}>{view.stream.description}</p>}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>{channelButton}</div>
            </>
          )}

          {view.s === 'offline' && (
            <>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--warm)', fontSize: 12, letterSpacing: '.2em', textTransform: 'uppercase', marginBottom: 12 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', border: '1px solid var(--warm)' }} /> Offline
              </span>
              <h3 style={{ marginBottom: 8 }}>Not broadcasting right now</h3>
              <p style={{ marginTop: 0, maxWidth: '66ch' }}>
                {LIVE_CHANNEL_URL
                  ? 'No broadcast is scheduled. The channel is below — follow it there and you will know when the Den opens.'
                  : 'No broadcast is scheduled, and no streaming channel has been configured on this site yet. Nothing is linked here until a confirmed destination is supplied, so you are never sent somewhere that is not his.'}
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>{channelButton}</div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
