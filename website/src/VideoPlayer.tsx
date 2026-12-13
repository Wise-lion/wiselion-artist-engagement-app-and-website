import { useEffect, useState } from 'react';
import { getLiveVideos, type LiveMedia } from './liveData';

/**
 * Visual Communication player.
 *
 * Plays an MP4 through the browser's own <video> element — native controls, so
 * play/pause, volume, mute, timeline seeking and full-screen all come from the
 * platform and behave the way the visitor already expects, including on iOS.
 *
 * It NEVER autoplays. There is no autoplay attribute anywhere in this file;
 * playback starts only when the visitor presses play, so sound is never forced.
 *
 * CONTENT SOURCE — no new backend. The featured film is read from the existing
 * public endpoint `GET /api/public/media?kind=VIDEO`, which already returns
 * url, artworkUrl (the poster), title and description, and already filters to
 * active + non-premium items. Publishing, titling and replacing a video is
 * therefore the EXISTING admin media flow (POST/PATCH /api/media, requireAdmin)
 * — nothing was invented and no migration is needed.
 */

export default function VideoPlayer() {
  const [video, setVideo] = useState<LiveMedia | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'none'>('loading');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    getLiveVideos().then((list) => {
      if (!alive) return;
      // sortOrder is applied server-side, so the first item is the featured one.
      const first = list.find((m) => m.url);
      if (first) { setVideo(first); setState('ready'); } else { setState('none'); }
    });
    return () => { alive = false; };
  }, []);

  return (
    <section id="watch" className="section">
      <div className="wrap">
        <div className="eyebrow">// VISUAL COMMUNICATION</div>
        <h2>Straight from the King</h2>
        <p className="lede" style={{ marginBottom: 28 }}>
          Messages, announcements and films — spoken, not written.
        </p>

        {state === 'loading' && (
          <div style={{ color: 'var(--warm)', padding: '20px 0' }}>Loading the latest film…</div>
        )}

        {state === 'none' && (
          <div style={{ border: '1px dashed var(--line)', borderRadius: 3, padding: 28, textAlign: 'center' }}>
            <h3 style={{ marginBottom: 8 }}>No film published yet</h3>
            <p style={{ margin: '0 auto', maxWidth: '62ch' }}>
              Nothing has been published to the media library, so there is nothing to play. This is
              an empty library, not a broken player — a film appears here as soon as one is
              published from the admin dashboard.
            </p>
          </div>
        )}

        {state === 'ready' && video && (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', gap: 24, alignItems: 'start' }} className="watch-grid">
            <div style={{ background: 'var(--panel)', border: '1px solid rgba(81,64,43,.55)', borderRadius: 3, overflow: 'hidden' }}>
              {failed ? (
                <div style={{ padding: 28, color: 'var(--warn)' }}>
                  This film could not be played — the file may have moved or the format may not be
                  supported by this browser. Nothing else on the page is affected.
                </div>
              ) : (
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster={video.artworkUrl || undefined}
                  onError={() => setFailed(true)}
                  style={{ width: '100%', display: 'block', background: '#000', aspectRatio: '16 / 9' }}
                >
                  <source src={video.url} type="video/mp4" />
                  {/* Captions are rendered when a track is supplied; none is
                      invented when the media item carries no caption file. */}
                  {video.captionsUrl && (
                    <track kind="captions" src={video.captionsUrl} srcLang="en" label="English" default />
                  )}
                  Your browser cannot play this video.
                </video>
              )}
            </div>

            <div>
              <h3 style={{ marginBottom: 8 }}>{video.title}</h3>
              {video.description && <p style={{ marginTop: 0 }}>{video.description}</p>}
              {!video.captionsUrl && (
                <p style={{ fontSize: 12.5, color: 'var(--warm)', marginBottom: 0 }}>
                  No captions have been supplied for this film.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
