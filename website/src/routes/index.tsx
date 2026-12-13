import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from '../App';
import Mission from './Mission';
import RoadTo2000 from './RoadTo2000';
import NotFound from './NotFound';

/**
 * W2 — the route table. Single source of truth for which paths exist.
 *
 * `App` is imported and mounted at `/` WITHOUT MODIFICATION. That is the whole
 * preservation strategy: the home page is not rewritten, re-wrapped or split —
 * it is referenced. `website/src/App.tsx` is byte-identical to its state before
 * W2, which `git diff --name-only -- website/src/App.tsx` proves.
 *
 * The navigation inside App still uses plain `<a href="#music">` anchors. React
 * Router intercepts <Link> components only, never ordinary anchors, so all six
 * nav anchors and the three in-page buttons keep working through the browser's
 * own behaviour. No anchor was converted to a <Link>.
 *
 * Routes mapped but NOT registered here, each awaiting its own workstream:
 * /music (W3), /tribe and /account (W4), /shop (W5), /live (W6), /journal (W7).
 * A route pointing at an empty page would be a reachable blank URL, which is
 * worse than a clean 404 — so they arrive with their pages.
 *
 * /mission is intentionally not linked from the navigation in W2. It is
 * reachable by direct URL only, which keeps `/` unchanged for every visitor.
 */

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/mission" element={<Mission />} />
        <Route path="/road-to-2000" element={<RoadTo2000 />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
