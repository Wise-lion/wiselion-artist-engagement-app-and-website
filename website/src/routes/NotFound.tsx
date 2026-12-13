import React from 'react';
import { Link } from 'react-router-dom';

/**
 * W2 — 404.
 *
 * Deliberately plain, and deliberately not a blank screen: before the router
 * existed an unknown path was served index.html and silently rendered the home
 * page, which told the visitor nothing. Styling uses the W1 tokens and its own
 * scoped <style>, so styles.css is untouched.
 */

const CSS = `
.wnf-page {
  background: var(--ink);
  color: var(--paper);
  font-family: var(--brand-body);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding-block: 64px;
  padding-left: max(20px, env(safe-area-inset-left, 0px));
  padding-right: max(20px, env(safe-area-inset-right, 0px));
}
.wnf-inner { max-width: 440px; }
.wnf-code {
  font-family: var(--brand-body);
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--bronze);
  font-weight: 700;
  margin: 0 0 14px;
}
.wnf-h1 {
  font-family: var(--brand-display);
  font-size: clamp(32px, 6vw, 44px);
  font-weight: 400;
  line-height: 1.1;
  margin: 0 0 14px;
  text-wrap: balance;
}
.wnf-p { font-size: 15px; line-height: 1.6; color: var(--mute); margin: 0 0 28px; }
.wnf-link {
  display: inline-block;
  border: 1px solid var(--bronze);
  color: var(--amber);
  text-decoration: none;
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 11px 22px;
}
.wnf-link:hover { background: var(--char-2); }
`;

export default function NotFound() {
  return (
    <div className="wnf-page">
      <style>{CSS}</style>
      <div className="wnf-inner">
        <p className="wnf-code">Error 404</p>
        <h1 className="wnf-h1">This page does not exist</h1>
        <p className="wnf-p">
          The address you followed does not match anything on this site. The link may be old, or
          it may have a typo in it.
        </p>
        <Link to="/" className="wnf-link">Go to the home page</Link>
      </div>
    </div>
  );
}
