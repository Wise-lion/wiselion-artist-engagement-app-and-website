/**
 * The Road to 2,000 — campaign configuration.
 *
 * EVERY PAYMENT PATH STARTS INACTIVE. This file is the single place where the
 * owner's verified details are entered. Nothing on the campaign page invents a
 * value that belongs here: an empty field renders an honest "not yet
 * available" state, never a placeholder that looks real.
 *
 * Terminology (owner-approved):
 *   The Tribe        — the membership community. $5/month.
 *   The Den          — the creative home, live experience and gathering place.
 *   The Road to 2,000 — the campaign to found a Tribe of 2,000 members.
 */

/** The campaign target. Owner-approved. */
export const TRIBE_TARGET = 2000;

/*
 * The verified member count is no longer configured here. It is computed on the
 * server from membership records (server/src/services/membership.ts) and read by
 * the page through campaign/membershipStats.ts. There is intentionally no way to
 * set it by hand. Until at least one verified member exists, the page shows
 * "Member count awaiting verification" — never 0 and no progress bar.
 */

/** The approved membership offer. Price only — no new tiers. */
export const MEMBERSHIP = {
  price: '$5',
  period: 'month',
  /** Off until membership checkout is built and approved as its own milestone. */
  checkoutActive: false,
  checkoutUrl: '',
  /**
   * Benefits listed on the existing $5 tier. None has been verified as built,
   * so every one is shown as PLANNED. Move a benefit to `available` only once
   * it genuinely works for a paying member.
   */
  available: [] as string[],
  planned: ['Early ticket access', 'City stamps and rewards', 'Exclusive content'],
};

/**
 * Cash App quick donation.
 *
 * NOT SUPPLIED. No $Cashtag, link or QR code exists anywhere in the project,
 * and none may be invented. To activate, the owner supplies all three:
 *   cashtag — e.g. '$Example' (the real one, exactly as Cash App shows it)
 *   url     — https://cash.app/$Example
 *   qrSrc   — path to a QR image generated from that exact URL, or the
 *             official QR exported from the Cash App app, in /public
 * `active` stays false until the owner has approved the details.
 */
export const CASH_APP = {
  // Supplied by the owner on 2026-12-10. QR decoded and confirmed to point
  // at https://cash.app/$wiselion75 before activation.
  active: true,
  cashtag: '$wiselion75',
  url: 'https://cash.app/$wiselion75',
  qrSrc: '/cashapp-qr.png',
};

/** True only when every donation field is present AND approved. */
export const donationReady = () =>
  CASH_APP.active && !!CASH_APP.cashtag && !!CASH_APP.url && !!CASH_APP.qrSrc;

/**
 * Campaign journal. Empty on purpose — no campaign history exists yet, and
 * none is invented. Each entry must be a real, dated, published update.
 */
export type JournalKind =
  | 'Announcement' | 'Promotional video' | 'Short-form' | 'Music release'
  | 'Merchandise reveal' | 'Livestream' | 'Weekly update' | 'Milestone';

export interface JournalEntry {
  date: string;      // ISO date, e.g. '2027-01-04'
  kind: JournalKind;
  title: string;
  body?: string;
  href?: string;     // a real destination only
}

export const JOURNAL: JournalEntry[] = [];

/** Campaign calendar. Empty on purpose — no dates are confirmed. */
export interface CalendarItem { date: string; title: string; place?: string; href?: string }
export const CALENDAR: CalendarItem[] = [];
