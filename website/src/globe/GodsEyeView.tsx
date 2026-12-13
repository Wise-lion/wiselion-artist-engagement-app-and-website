import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LAYERS, MARKERS, DEMONSTRATION_MARKERS, PROVENANCE_LABEL, STATUS_LABEL, fromApi,
  type GlobeMarker, type LayerId,
} from './globeData';
import { getLiveMarkers } from '../liveData';
import { useMembershipStats, communityMarkers } from '../campaign/membershipStats';

/**
 * God's Eye View — interactive globe.
 *
 * TECHNOLOGY CHOICE: 2D canvas with an orthographic projection, not Three.js
 * or WebGL. Three reasons. (1) The brief requires the site to remain usable
 * without WebGL; canvas 2D is available essentially everywhere, so the globe
 * itself IS the fallback rather than needing one. (2) It adds no dependency —
 * nothing to licence-check, nothing to audit, no bundle cost. (3) At this data
 * volume a textured 3D sphere would buy appearance, not capability.
 *
 * Basemap: Natural Earth 110m land, public domain. See public/geo/LICENCE.txt.
 * It is decorative: no border, sovereignty or territorial claim is made.
 */

const R = Math.PI / 180;

type Ring = [number, number][];

interface Projected { x: number; y: number; visible: boolean }

function project(
  lat: number, lon: number,
  rotLat: number, rotLon: number,
  cx: number, cy: number, radius: number,
): Projected {
  const p = lat * R, l = lon * R, p0 = rotLat * R, l0 = rotLon * R;
  const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l - l0);
  const x = Math.cos(p) * Math.sin(l - l0);
  const y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l - l0);
  return { x: cx + radius * x, y: cy - radius * y, visible: cosc >= 0 };
}

const COLOUR: Record<LayerId, string> = {
  pride: '#D4AF37', showcases: '#A8753F', events: '#D9B66D',
  presence: '#396BC9', intelligence: '#9AE4B8',
};

/**
 * variant 'home' is the original section on the home page. variant 'campaign'
 * is the same globe on /road-to-2000, introduced as the Tribe's world map.
 * Both read the SAME membership aggregates as the Road to 2,000 counter.
 */
export default function GodsEyeView({ variant = 'home' }: { variant?: 'home' | 'campaign' } = {}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [land, setLand] = useState<Ring[] | null>(null);
  const [landFailed, setLandFailed] = useState(false);
  const [canvasOk, setCanvasOk] = useState(true);

  // Phase 3.1 — rotation lives in a ref, not state. The globe turns at 60fps;
  // putting that in state would re-render the whole section 60 times a second.
  // The ref is the source of truth and the canvas is repainted directly from
  // it, so React re-renders only when something a human changed.
  const rotRef = useRef({ lat: 12, lon: 8 });
  const [, forceDraw] = useState(0);        // used only for manual nudges
  const spinningRef = useRef(true);
  // Where the current spin started, and when. Reset whenever the visitor takes
  // over (drag, reset) or the globe comes back into view, so rotation always
  // continues from where they left it rather than snapping forward.
  const spinBaseRef = useRef({ lon: 8, t: performance.now() });
  const zoomRef = useRef(1);
  const visibleRef = useRef(true);
  const [zoom, setZoom] = useState(1);
  useEffect(() => { zoomRef.current = zoom; draw(); }, [zoom]);  // eslint-disable-line react-hooks/exhaustive-deps
  const [active, setActive] = useState<Record<LayerId, boolean>>({
    pride: true, showcases: true, events: true, presence: true, intelligence: true,
  });
  const [showDemo, setShowDemo] = useState(false);
  const [selected, setSelected] = useState<GlobeMarker | null>(null);
  // Published markers from the API. MARKERS stays the empty compile-time
  // default, so the globe is correct before the fetch resolves and correct
  // again if it fails.
  const [published, setPublished] = useState<GlobeMarker[]>(MARKERS);

  useEffect(() => {
    let alive = true;
    getLiveMarkers().then((rows) => { if (alive) setPublished(rows.map(fromApi)); });
    return () => { alive = false; };
  }, []);

  // Verified membership aggregates (country level) for the community layer.
  const membership = useMembershipStats();
  const tribe = useMemo(
    () => communityMarkers(membership.state === 'ready' ? membership.stats : null),
    [membership],
  );

  // Live markers first; demonstration markers only when explicitly switched on.
  const markers = useMemo(
    () => [...tribe, ...published, ...(showDemo ? DEMONSTRATION_MARKERS : [])].filter((m) => active[m.layer]),
    [tribe, published, showDemo, active],
  );

  useEffect(() => {
    let alive = true;
    fetch('/geo/land.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => { if (alive) setLand(d.rings as Ring[]); })
      .catch(() => { if (alive) setLandFailed(true); });  // graticule-only globe
    return () => { alive = false; };
  }, []);

  // ── Draw ────────────────────────────────────────────────────────────────
  const draw = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const rot = rotRef.current;
    const zoom = zoomRef.current;
    const ctx = cv.getContext('2d');
    if (!ctx) { setCanvasOk(false); return; }

    // Current orientation, exposed for measurement. Keeping the rotation in a
    // ref makes it invisible to the DOM, which also makes it untestable from
    // outside; this attribute is how a test asserts the actual rotation rate.
    cv.dataset.lon = rot.lon.toFixed(2);
    cv.dataset.lat = rot.lat.toFixed(2);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2, cy = h / 2;
    const radius = Math.min(w, h) / 2 * 0.86 * zoom;

    // Sphere
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(cx - radius * .3, cy - radius * .35, radius * .1, cx, cy, radius);
    g.addColorStop(0, '#1A2742'); g.addColorStop(.72, '#121C30'); g.addColorStop(1, '#0C1322');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(212,175,55,.42)'; ctx.lineWidth = 1; ctx.stroke();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.clip();

    // Graticule
    ctx.strokeStyle = 'rgba(170,166,155,.17)'; ctx.lineWidth = .7;
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath(); let started = false;
      for (let lon = -180; lon <= 180; lon += 4) {
        const p = project(lat, lon, rot.lat, rot.lon, cx, cy, radius);
        if (!p.visible) { started = false; continue; }
        started ? ctx.lineTo(p.x, p.y) : (ctx.moveTo(p.x, p.y), started = true);
      }
      ctx.stroke();
    }
    for (let lon = -180; lon < 180; lon += 30) {
      ctx.beginPath(); let started = false;
      for (let lat = -90; lat <= 90; lat += 4) {
        const p = project(lat, lon, rot.lat, rot.lon, cx, cy, radius);
        if (!p.visible) { started = false; continue; }
        started ? ctx.lineTo(p.x, p.y) : (ctx.moveTo(p.x, p.y), started = true);
      }
      ctx.stroke();
    }

    // Land
    if (land) {
      ctx.fillStyle = 'rgba(168,117,63,.30)';
      ctx.strokeStyle = 'rgba(212,175,55,.5)'; ctx.lineWidth = .8;
      for (const ring of land) {
        ctx.beginPath(); let started = false, any = false;
        for (const [lon, lat] of ring) {
          const p = project(lat, lon, rot.lat, rot.lon, cx, cy, radius);
          if (!p.visible) { started = false; continue; }
          any = true;
          started ? ctx.lineTo(p.x, p.y) : (ctx.moveTo(p.x, p.y), started = true);
        }
        if (any) { ctx.fill(); ctx.stroke(); }
      }
    }
    ctx.restore();

    // Markers
    for (const m of markers) {
      const p = project(m.lat, m.lon, rot.lat, rot.lon, cx, cy, radius);
      if (!p.visible) continue;
      const c = COLOUR[m.layer];
      const isSel = selected?.id === m.id;
      // Status is shown by shape as well as colour: active is filled,
      // upcoming is a ring, historical is a dimmed small dot.
      ctx.beginPath(); ctx.arc(p.x, p.y, isSel ? 7 : 5, 0, Math.PI * 2);
      if (m.status === 'active') { ctx.fillStyle = c; ctx.fill(); }
      else if (m.status === 'upcoming') { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke(); }
      else { ctx.fillStyle = c + '66'; ctx.fill(); }
      if (isSel) {
        ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
        ctx.strokeStyle = '#F2EFE7'; ctx.lineWidth = 1.2; ctx.stroke();
      }
    }
  }, [land, markers, selected]);

  /**
   * Continuous rotation.
   *
   * One requestAnimationFrame loop advances longitude by elapsed time, so the
   * speed is identical on a 60Hz and a 144Hz display — ROTATION_DEG_PER_SEC is
   * degrees of longitude per real second, not per frame. A full turn takes
   * 360 / 6 = 60 seconds: clearly moving, never busy.
   *
   * The loop does not run when it would be wasted: it stops while the section
   * is off-screen (IntersectionObserver), while the tab is hidden, and while
   * the visitor is dragging. It never runs at all under prefers-reduced-motion.
   */
  const ROTATION_DEG_PER_SEC = 6;

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const frame = () => {
      if (!reduced && spinningRef.current && visibleRef.current && !document.hidden) {
        // The angle is derived from WALL-CLOCK time, not accumulated per frame.
        // Adding a per-frame delta makes the rate hostage to the frame rate —
        // a throttled tab rotates slower, and a dropped frame loses ground for
        // good. Computing the angle from elapsed time instead means 6°/s is
        // exactly 6°/s at 144Hz, at 60Hz and at 2fps; a slow display just
        // shows fewer, larger steps of the same journey.
        const base = spinBaseRef.current;
        rotRef.current = {
          ...rotRef.current,
          lon: base.lon + ((performance.now() - base.t) / 1000) * ROTATION_DEG_PER_SEC,
        };
        draw();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [draw]);

  // Repaint when something other than time changes (layers, selection, land).
  useEffect(() => { draw(); }, [draw]);

  // Pause entirely when the globe is scrolled out of view — no CPU spent
  // animating a section nobody is looking at.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !visibleRef.current) {
          spinBaseRef.current = { lon: rotRef.current.lon, t: performance.now() };
        }
        visibleRef.current = e.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [draw]);

  // ── Interaction ─────────────────────────────────────────────────────────
  const drag = useRef<{ x: number; y: number; lat: number; lon: number; moved: boolean } | null>(null);

  const pointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    // The visitor's hand beats the animation: stop spinning for the duration
    // of the drag so automatic rotation never fights the pointer.
    spinningRef.current = false;
    const r = rotRef.current;
    drag.current = { x: e.clientX, y: e.clientY, lat: r.lat, lon: r.lon, moved: false };
  };
  const pointerMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
    rotRef.current = {
      lon: d.lon + dx * 0.32 / zoomRef.current,
      lat: Math.max(-85, Math.min(85, d.lat + dy * 0.32 / zoomRef.current)),
    };
    draw();
  };
  const pointerUp = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null;
    // Resume from the orientation they left it at, counting from now.
    spinBaseRef.current = { lon: rotRef.current.lon, t: performance.now() };
    spinningRef.current = true;
    if (!d || d.moved) return;           // a drag is not a click
    const cv = canvasRef.current; if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const cx = rect.width / 2, cy = rect.height / 2;
    const radius = Math.min(rect.width, rect.height) / 2 * 0.86 * zoomRef.current;
    const r = rotRef.current;
    let best: GlobeMarker | null = null, bestD = 18;
    for (const m of markers) {
      const p = project(m.lat, m.lon, r.lat, r.lon, cx, cy, radius);
      if (!p.visible) continue;
      const dist = Math.hypot(p.x - mx, p.y - my);
      if (dist < bestD) { bestD = dist; best = m; }
    }
    setSelected(best);
  };
  const wheel = (e: React.WheelEvent) =>
    setZoom((z) => Math.max(0.75, Math.min(2.6, z - e.deltaY * 0.0012)));

  // Reset restores the intended opening orientation and zoom, and sets the
  // globe spinning again from there.
  const reset = () => {
    rotRef.current = { lat: 12, lon: 8 };
    spinBaseRef.current = { lon: 8, t: performance.now() };
    setZoom(1);
    setSelected(null);
    spinningRef.current = true;
    forceDraw((n) => n + 1);
    draw();
  };

  const S = {
    panel: { background: 'var(--panel)', border: '1px solid rgba(81,64,43,.55)', borderRadius: 3, padding: 16 } as const,
    chip: { fontSize: 10.5, letterSpacing: '.1em', textTransform: 'uppercase', padding: '3px 8px', borderRadius: 2, border: '1px solid var(--line)', color: 'var(--warm)' } as const,
  };

  const visibleCount = markers.length;

  return (
    <section id={variant === 'campaign' ? 'tribe-globe' : 'globe'} className="section">
      <div className="wrap">
        <div className="eyebrow">// GOD'S EYE VIEW</div>
        {variant === 'campaign' ? (
          <>
            <h2>Where the Tribe stands</h2>
            <p className="lede" style={{ marginBottom: 28 }}>
              The same verified membership records behind the count above, shown by country.
              A country appears once it has at least {membership.state === 'ready' ? membership.stats.countryThreshold : 5} members;
              no member, city or address is ever shown.
            </p>
          </>
        ) : (
          <>
            <h2>The world, watched</h2>
            <p className="lede" style={{ marginBottom: 28 }}>
              Rotate the globe, switch the layers, and select a marker to read what is behind it.
              Every item carries its own source label, so you can always tell live data from something
              an administrator typed, and both from a demonstration.
            </p>
          </>
        )}

        <div ref={wrapRef} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: 20, alignItems: 'start' }} className="globe-grid">
          {/* ── Globe ── */}
          <div style={{ ...S.panel, padding: 0, position: 'relative', overflow: 'hidden' }}>
            {canvasOk ? (
              <canvas
                ref={canvasRef}
                role="img"
                aria-label={`Interactive globe. ${visibleCount} marker${visibleCount === 1 ? '' : 's'} shown.`}
                style={{ width: '100%', height: 440, display: 'block', cursor: drag.current ? 'grabbing' : 'grab', touchAction: 'none' }}
                onPointerDown={pointerDown}
                onPointerMove={pointerMove}
                onPointerUp={pointerUp}
                onPointerCancel={() => {
                  drag.current = null;
                  spinBaseRef.current = { lon: rotRef.current.lon, t: performance.now() };
                  spinningRef.current = true;
                }}
                onWheel={wheel}
              />
            ) : (
              <div style={{ padding: 24, color: 'var(--warm)' }}>
                This browser cannot draw the globe. Everything it would show is listed below instead.
              </div>
            )}

            {/* Controls */}
            <div className="globe-controls" style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 8 }}>
              <button className="btn btn-cyan" style={{ padding: '7px 12px', fontSize: 11 }} onClick={() => setZoom((z) => Math.min(2.6, z + 0.25))} aria-label="Zoom in">+</button>
              <button className="btn btn-cyan" style={{ padding: '7px 12px', fontSize: 11 }} onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))} aria-label="Zoom out">−</button>
              <button className="btn btn-cyan" style={{ padding: '7px 12px', fontSize: 11 }} onClick={reset}>Reset view</button>
            </div>

            {landFailed && (
              <div style={{ position: 'absolute', bottom: 12, left: 12, right: 12, fontSize: 12, color: 'var(--warn)' }}>
                Coastline data could not be loaded — the globe is showing its grid only. Markers and
                selection still work.
              </div>
            )}
          </div>

          {/* ── Layers, legend, provenance ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={S.panel}>
              <div style={{ fontSize: 11, letterSpacing: '.22em', color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 12 }}>Layers</div>
              {LAYERS.map((l) => {
                const n = [...tribe, ...published, ...(showDemo ? DEMONSTRATION_MARKERS : [])].filter((m) => m.layer === l.id).length;
                return (
                  <label key={l.id} style={{ display: 'flex', gap: 9, alignItems: 'flex-start', marginBottom: 11, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={active[l.id]}
                      onChange={() => setActive((a) => ({ ...a, [l.id]: !a[l.id] }))}
                      style={{ marginTop: 3, accentColor: COLOUR[l.id] }}
                    />
                    <span style={{ flex: 1 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span style={{ width: 9, height: 9, borderRadius: '50%', background: COLOUR[l.id], flex: '0 0 auto' }} />
                        <span style={{ color: 'var(--ivory)', fontSize: 13.5, fontWeight: 500 }}>{l.label}</span>
                        <span style={{ color: 'var(--warm)', fontSize: 11.5, marginLeft: 'auto' }}>{n}</span>
                      </span>
                      <span style={{ display: 'block', color: 'var(--warm)', fontSize: 11.5, lineHeight: 1.45, marginTop: 3 }}>{l.blurb}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            <div style={S.panel}>
              <div style={{ fontSize: 11, letterSpacing: '.22em', color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 10 }}>Legend</div>
              {([['active', 'filled dot'], ['upcoming', 'open ring'], ['historical', 'faded dot']] as const).map(([k, shape]) => (
                <div key={k} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5, color: 'var(--warm)', marginBottom: 6 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', flex: '0 0 auto',
                    background: k === 'active' ? 'var(--gold)' : k === 'historical' ? 'rgba(212,175,55,.4)' : 'transparent',
                    border: k === 'upcoming' ? '2px solid var(--gold)' : 'none' }} />
                  <span style={{ color: 'var(--ivory)' }}>{STATUS_LABEL[k]}</span>
                  <span style={{ marginLeft: 'auto' }}>{shape}</span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid rgba(81,64,43,.5)', marginTop: 12, paddingTop: 12 }}>
                <label style={{ display: 'flex', gap: 9, alignItems: 'flex-start', cursor: 'pointer' }}>
                  <input type="checkbox" checked={showDemo} onChange={() => { setShowDemo((v) => !v); setSelected(null); }} style={{ marginTop: 3, accentColor: 'var(--warn)' }} />
                  <span>
                    <span style={{ color: 'var(--ivory)', fontSize: 13 }}>Show demonstration markers</span>
                    <span style={{ display: 'block', color: 'var(--warm)', fontSize: 11.5, lineHeight: 1.45, marginTop: 3 }}>
                      Sample pins that exercise the interface. They describe no real event, member or
                      partnership, and each is badged as a demonstration.
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* ── Selection panel / empty state ── */}
        <div style={{ ...S.panel, marginTop: 20 }}>
          {selected ? (
            <>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span style={{ ...S.chip, color: selected.provenance === 'demonstration' ? 'var(--warn)' : 'var(--gold)', borderColor: selected.provenance === 'demonstration' ? 'var(--warn)' : 'var(--line)' }}>
                  {PROVENANCE_LABEL[selected.provenance]}
                </span>
                <span style={S.chip}>{STATUS_LABEL[selected.status]}</span>
                <span style={S.chip}>{LAYERS.find((l) => l.id === selected.layer)?.label}</span>
              </div>
              <h3 style={{ marginBottom: 4 }}>{selected.title}</h3>
              <div style={{ color: 'var(--gold)', fontSize: 13, marginBottom: 10 }}>
                {selected.place}{selected.date ? ` · ${selected.date}` : ''}
              </div>
              {selected.description && <p style={{ margin: 0, maxWidth: '68ch' }}>{selected.description}</p>}
              {selected.imageUrl && (
                <img src={selected.imageUrl} alt="" style={{ maxWidth: 320, width: '100%', marginTop: 14, borderRadius: 3 }} />
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
                {selected.href && <a className="btn btn-gold" href={selected.href}>Open</a>}
                {/* The globe links to a video when one is attached, but never
                    depends on the player: no marker requires it. */}
                {selected.mediaId && <a className="btn btn-cyan" href={`#watch`}>Watch the related film</a>}
                <button className="btn btn-cyan" onClick={() => setSelected(null)}>Close</button>
              </div>
            </>
          ) : visibleCount === 0 ? (
            <>
              <h3 style={{ marginBottom: 6 }}>Nothing on the globe yet</h3>
              <p style={{ margin: 0, maxWidth: '72ch' }}>
                No locations have been published yet. Tribe countries appear here automatically
                once verified membership records reach the privacy threshold, and other markers
                once an administrator publishes them — until then, an empty globe is the honest
                answer. To see how the interface behaves meanwhile, switch on the demonstration
                markers.
              </p>
            </>
          ) : (
            <p style={{ margin: 0 }}>Select a marker on the globe to read what is behind it.</p>
          )}
        </div>

        {/* Text equivalent — also the fallback when the canvas cannot draw. */}
        {visibleCount > 0 && (
          <details style={{ marginTop: 14 }}>
            <summary style={{ cursor: 'pointer', color: 'var(--gold)', fontSize: 13 }}>
              List every marker as text ({visibleCount})
            </summary>
            <ul style={{ color: 'var(--warm)', fontSize: 13.5, lineHeight: 1.7, paddingLeft: 20, marginTop: 10 }}>
              {markers.map((m) => (
                <li key={m.id}>
                  <button
                    onClick={() => setSelected(m)}
                    style={{ background: 'none', border: 'none', padding: 0, color: 'var(--ivory)', cursor: 'pointer', font: 'inherit', textAlign: 'left' }}
                  >
                    <strong>{m.place}</strong> — {m.title}
                  </button>
                  {' '}· {STATUS_LABEL[m.status]} · {PROVENANCE_LABEL[m.provenance]}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}
