import React from 'react';
import { Link } from 'react-router-dom';

/**
 * W2 — the Mission page.
 *
 * Styling note: every colour and typeface here comes from the W1 token block in
 * styles.css. This file adds its own scoped <style> rather than editing
 * styles.css, so W1's two files stay byte-identical. Class names are prefixed
 * `wm-` so nothing can collide with the existing neon stylesheet.
 *
 * Evidence note: every factual claim below was read at its original source and
 * carries one of four labels — Documented, Contested, Hypothesis,
 * Interpretation. Figures that could not be verified at source were omitted,
 * not approximated. No campaign measurements appear, because none currently has
 * a source, a date and a method.
 */

type Kind = 'documented' | 'contested' | 'hypothesis' | 'interpretation';

const LABEL: Record<Kind, string> = {
  documented: 'Documented',
  contested: 'Contested',
  hypothesis: 'Hypothesis',
  interpretation: 'Interpretation',
};

function Claim({ kind, children }: { kind: Kind; children: React.ReactNode }) {
  return (
    <div className="wm-claim">
      <span className={`wm-chip wm-chip-${kind}`}>{LABEL[kind]}</span>
      <p>{children}</p>
    </div>
  );
}

function Uncertainty({ children }: { children: React.ReactNode }) {
  return (
    <div className="wm-uncertain">
      <span className="wm-uncertain-label">Uncertainty</span>
      <p>{children}</p>
    </div>
  );
}

const CSS = `
.wm-page {
  background: var(--ink);
  color: var(--paper);
  font-family: var(--brand-body);
  min-height: 100vh;
  padding-block: 0 72px;
  -webkit-font-smoothing: antialiased;
}
.wm-wrap {
  max-width: 760px;
  margin: 0 auto;
  padding-left: max(20px, env(safe-area-inset-left, 0px));
  padding-right: max(20px, env(safe-area-inset-right, 0px));
}
.wm-top {
  border-bottom: 1px solid var(--line);
  padding-block: 20px;
  margin-bottom: 48px;
}
.wm-top .wm-wrap { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; }
.wm-mark {
  font-family: var(--brand-display);
  font-size: 20px;
  letter-spacing: 0.04em;
  color: var(--paper);
  text-decoration: none;
}
.wm-back { color: var(--mute); text-decoration: none; font-size: 13px; }
.wm-back:hover { color: var(--amber); }
.wm-h1 {
  font-family: var(--brand-display);
  font-size: clamp(38px, 7vw, 60px);
  line-height: 1.05;
  font-weight: 400;
  margin: 0 0 20px;
  text-wrap: balance;
}
.wm-lead { font-size: 17px; line-height: 1.6; color: var(--paper); margin: 0 0 18px; }
.wm-note { font-size: 14px; line-height: 1.65; color: var(--mute); margin: 0 0 14px; }
.wm-legend {
  border: 1px solid var(--line);
  background: var(--char);
  padding: 18px 20px;
  margin: 32px 0 56px;
}
.wm-legend h2 { font-family: var(--brand-body); font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--mute); margin: 0 0 14px; font-weight: 600; }
.wm-legend dl { margin: 0; display: grid; gap: 10px; }
.wm-legend div { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap; }
.wm-legend dt { flex: 0 0 auto; }
.wm-legend dd { margin: 0; font-size: 13.5px; color: var(--mute); line-height: 1.5; min-width: 0; }
.wm-pillar { margin-bottom: 56px; }
.wm-pillar-n {
  font-family: var(--brand-body);
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--bronze);
  text-transform: uppercase;
  font-weight: 600;
  display: block;
  margin-bottom: 8px;
}
.wm-h2 {
  font-family: var(--brand-display);
  font-size: clamp(26px, 4.5vw, 34px);
  font-weight: 400;
  line-height: 1.15;
  margin: 0 0 12px;
  text-wrap: balance;
}
.wm-claim { display: flex; gap: 14px; align-items: baseline; margin-top: 16px; flex-wrap: wrap; }
.wm-claim p { margin: 0; font-size: 15px; line-height: 1.62; flex: 1 1 320px; min-width: 0; }
.wm-chip {
  flex: 0 0 auto;
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-weight: 700;
  padding: 4px 9px;
  border: 1px solid;
  white-space: nowrap;
}
.wm-chip-documented { color: var(--bronze); border-color: color-mix(in srgb, var(--bronze) 50%, transparent); }
.wm-chip-contested { color: var(--amber); border-color: color-mix(in srgb, var(--amber) 50%, transparent); }
.wm-chip-hypothesis { color: var(--mute); border-color: var(--line); }
.wm-chip-interpretation { color: var(--paper); border-color: var(--line); }
.wm-uncertain {
  margin-top: 20px;
  border-left: 2px solid var(--line);
  padding: 2px 0 2px 16px;
}
.wm-uncertain-label {
  display: block;
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--mute);
  font-weight: 700;
  margin-bottom: 6px;
}
.wm-uncertain p { margin: 0; font-size: 14px; line-height: 1.6; color: var(--mute); }
.wm-block {
  border: 1px solid var(--line);
  background: var(--char);
  padding: 22px 24px;
  margin: 0 0 48px;
}
.wm-block h2 { font-family: var(--brand-display); font-size: 22px; font-weight: 400; margin: 0 0 12px; }
.wm-block p { margin: 0 0 10px; font-size: 14.5px; line-height: 1.62; color: var(--mute); }
.wm-block p:last-child { margin-bottom: 0; }
.wm-block strong { color: var(--paper); font-weight: 600; }
.wm-sources h2 { font-family: var(--brand-display); font-size: 22px; font-weight: 400; margin: 0 0 6px; }
.wm-asof { font-size: 12px; color: var(--mute); margin: 0 0 18px; }
.wm-sources ol { margin: 0; padding-left: 20px; display: grid; gap: 14px; }
.wm-sources li { font-size: 13.5px; line-height: 1.55; color: var(--mute); }
.wm-sources a { color: var(--amber); text-decoration: none; overflow-wrap: break-word; }
.wm-sources a:hover { text-decoration: underline; }
.wm-rule { border: 0; border-top: 1px solid var(--line); margin: 0 0 40px; }
`;

export default function Mission() {
  return (
    <div className="wm-page">
      <style>{CSS}</style>

      <header className="wm-top">
        <div className="wm-wrap">
          <Link to="/" className="wm-mark">WISELION</Link>
          <Link to="/" className="wm-back">&larr; Back to the home page</Link>
        </div>
      </header>

      <main className="wm-wrap">
        <h1 className="wm-h1">Our Mission</h1>

        <p className="wm-lead">
          Five commitments, and one standard applied to all of them: every factual claim on
          this page was read at its original source, and carries a label saying what kind of
          claim it is.
        </p>
        <p className="wm-note">
          Figures that could not be confirmed at source were left out rather than rounded or
          recalled from memory. Where a source declines to publish a number, this page says so
          instead of borrowing an older one.
        </p>

        <section className="wm-legend">
          <h2>How to read the labels</h2>
          <dl>
            <div>
              <dt><span className="wm-chip wm-chip-documented">Documented</span></dt>
              <dd>Recorded in a primary or peer-reviewed source, cited below.</dd>
            </div>
            <div>
              <dt><span className="wm-chip wm-chip-contested">Contested</span></dt>
              <dd>Specialists actively disagree. The page says so rather than picking a side.</dd>
            </div>
            <div>
              <dt><span className="wm-chip wm-chip-hypothesis">Hypothesis</span></dt>
              <dd>Advanced by some researchers, not established.</dd>
            </div>
            <div>
              <dt><span className="wm-chip wm-chip-interpretation">Interpretation</span></dt>
              <dd>A reading, a value or a moral position — Wiselion's own voice, not a factual assertion.</dd>
            </div>
          </dl>
        </section>

        <section className="wm-pillar">
          <span className="wm-pillar-n">Pillar one</span>
          <h2 className="wm-h2">Save the Lions</h2>
          <p className="wm-lead">
            The lion is in documented decline across most of its range — and the most recent
            assessment declines to say how many are left.
          </p>
          <Claim kind="documented">
            The IUCN Red List assessed <em>Panthera leo</em> as <strong>Vulnerable</strong> under
            criterion A2c on 6 May 2025. The assessment records the population trend as
            decreasing, the population as severely fragmented, and the decline in mature
            individuals as continuing.
          </Claim>
          <Claim kind="documented">
            The IUCN Green Status assessment, published in 2024, places the lion in the recovery
            category <strong>Largely Depleted</strong>, with a species recovery score of 30%
            (range 23–33%).
          </Claim>
          <Claim kind="documented">
            The 2025 assessment lists the lion as possibly extinct in Côte d'Ivoire, Ghana,
            Guinea, Guinea-Bissau and Nigeria.
          </Claim>
          <Uncertainty>
            This page gives no global lion population figure, because the 2025 assessment
            publishes none — its count of mature individuals is blank. An earlier assessment did
            publish a range of 23,000–39,000, but the Red List marks that assessment as
            superseded and annotates it “Needs updating”, so repeating it as a current figure
            would be wrong.
          </Uncertainty>
        </section>

        <section className="wm-pillar">
          <span className="wm-pillar-n">Pillar two</span>
          <h2 className="wm-h2">End Modern Slavery</h2>
          <p className="wm-lead">
            Forced labour and forced marriage persist at a scale counted in tens of millions, and
            the most recent estimate is higher than the one before it.
          </p>
          <Claim kind="documented">
            The joint ILO, Walk Free and IOM report <em>Global Estimates of Modern Slavery</em>,
            published 12 September 2022, estimates that <strong>50 million people were living in
            modern slavery in 2021</strong> — 28 million in forced labour and 22 million in forced
            marriage.
          </Claim>
          <Claim kind="documented">
            That is 10 million more people than the same partnership's 2016 estimate.
          </Claim>
          <Uncertainty>
            These are modelled estimates with published confidence bounds, not counts of
            identified individuals. The reference year — 2021 — is stated because the figure is
            not a live number, and a newer edition would supersede it.
          </Uncertainty>
        </section>

        <section className="wm-pillar">
          <span className="wm-pillar-n">Pillar three</span>
          <h2 className="wm-h2">Historical Memory</h2>
          <p className="wm-lead">
            The transatlantic slave trade is among the most thoroughly documented mass atrocities
            in history. The documentation is itself part of the point.
          </p>
          <Claim kind="documented">
            The Trans-Atlantic Slave Trade Database estimates that{' '}
            <strong>12,521,337 captives were embarked from Africa</strong> between 1501 and 1866,
            and that <strong>10,702,656 disembarked</strong> in the Americas.
          </Claim>
          <Claim kind="documented">
            The difference between those two figures — 1,818,681 people — is the mortality on the
            crossing implied by the database's own estimates.
          </Claim>
          <Claim kind="contested">
            Total mortality is not settled. Deaths during capture, the march to the coast and
            detention before embarkation are not counted in the figures above, and estimates of
            them differ substantially depending on method.
          </Claim>
          <Claim kind="interpretation">
            That the scale is documented does not settle what remembrance requires. This pillar
            treats the record as an obligation, not a statistic.
          </Claim>
        </section>

        <section className="wm-pillar">
          <span className="wm-pillar-n">Pillar four</span>
          <h2 className="wm-h2">African and American Histories</h2>
          <p className="wm-lead">
            These histories are continuous rather than separate — and parts of them remain under
            active scholarly argument.
          </p>
          <Claim kind="interpretation">
            This pillar exists so that disputed material can be handled openly, instead of either
            asserted as settled fact or quietly left out. Both of those failures are common, and
            both cost the same thing: the reader's ability to tell what is known.
          </Claim>
          <Claim kind="interpretation">
            The rule this page follows: <strong>no claim about lineage, origin or identity is
            presented here as established.</strong> Material of that kind appears labelled
            Contested or Hypothesis, naming who holds the position and what is disputed — or it
            does not appear at all.
          </Claim>
          <Uncertainty>
            No specific historical claims are published under this pillar yet. Each will be added
            only with a citation to a primary or peer-reviewed source and an explicit label. An
            empty pillar is better than a confident one.
          </Uncertainty>
        </section>

        <section className="wm-pillar">
          <span className="wm-pillar-n">Pillar five</span>
          <h2 className="wm-h2">Restoration and Freedom</h2>
          <p className="wm-lead">
            Restoration and freedom are the point of the other four.
          </p>
          <Claim kind="interpretation">
            This pillar makes no factual claim and carries no figures. It states what Wiselion is
            for, in Wiselion's own voice: that remembering, protecting and freeing are one
            commitment rather than three separate causes.
          </Claim>
        </section>

        <hr className="wm-rule" />

        <section className="wm-block">
          <h2>Campaign measurements: none published</h2>
          <p>
            A campaign measurement is a number Wiselion itself produces — funds raised, petitions
            signed, people reached. Each one requires a named source, a measurement date and a
            stated method.
          </p>
          <p>
            <strong>None currently meets that standard, so this page publishes none.</strong> No
            zeros, no placeholders, no illustrative figures.
          </p>
          <p>
            This page also makes no claim that any purchase, membership or show funds any cause.
            Where such an arrangement exists and can be evidenced, it will be stated plainly, with
            the mechanism named.
          </p>
        </section>

        <section className="wm-sources">
          <h2>Sources</h2>
          <p className="wm-asof">All four read at source on 23 November 2026.</p>
          <ol>
            <li>
              Nicholson, S., Bauer, H., Strampelli, P., Ikanda, D., Tumenta, P.F., Asfaw, T.,
              Venkataraman, M. &amp; Loveridge, A. 2025. <em>Panthera leo</em>. The IUCN Red List
              of Threatened Species 2025: e.T15951A280792135.{' '}
              <a href="https://www.iucnredlist.org/species/15951/280792135" target="_blank" rel="noreferrer">
                iucnredlist.org/species/15951/280792135
              </a>
            </li>
            <li>
              Nicholson, S. et al. 2024. <em>Panthera leo</em> (Green Status assessment). The IUCN
              Red List of Threatened Species 2024: e.T15951A1595120261.
            </li>
            <li>
              International Labour Organization, Walk Free and IOM.{' '}
              <em>Global Estimates of Modern Slavery: Forced Labour and Forced Marriage.</em>{' '}
              Published 12 September 2022.{' '}
              <a
                href="https://www.ilo.org/publications/major-publications/global-estimates-modern-slavery-forced-labour-and-forced-marriage"
                target="_blank"
                rel="noreferrer"
              >
                ilo.org
              </a>
            </li>
            <li>
              <em>Trans-Atlantic Slave Trade Database</em> — Estimates. Coverage 1501–1866.{' '}
              <a href="https://www.slavevoyages.org/assessment/estimates" target="_blank" rel="noreferrer">
                slavevoyages.org/assessment/estimates
              </a>
            </li>
          </ol>
        </section>
      </main>
    </div>
  );
}
