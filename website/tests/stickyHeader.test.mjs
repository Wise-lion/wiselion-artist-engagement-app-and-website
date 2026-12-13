// Regression guard for the Road to 2,000 sticky-header fix.
// In-page jumps (#tribe, #donate, ...) must land below the sticky .rt-top bar,
// which renders ~55px tall. Static check, no browser and no extra dependencies:
// run with `npm test` (node --test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/routes/RoadTo2000.tsx', import.meta.url), 'utf8');
const BAR_HEIGHT = 55;

test('campaign top bar is sticky', () => {
  assert.match(src, /\.rt-top\s*\{[^}]*position:\s*sticky/);
});

test('anchored sections clear the sticky bar', () => {
  const m = src.match(/\.rt-page \[id\]\s*\{\s*scroll-margin-top:\s*(\d+)px/);
  assert.ok(m, 'scroll-margin-top rule for .rt-page [id] is missing');
  assert.ok(Number(m[1]) >= BAR_HEIGHT, `scroll-margin-top ${m[1]}px is less than bar height ${BAR_HEIGHT}px`);
});

test('every in-page link has a target id', () => {
  const hrefs = [...src.matchAll(/href="#([\w-]+)"/g)].map((x) => x[1]);
  const ids = new Set([...src.matchAll(/id="([\w-]+)"/g)].map((x) => x[1])
);
  for (const h of hrefs) assert.ok(ids.has(h), `#${h} has no matching id`);
});
