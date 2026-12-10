// Content harvested from the original Manus site (Manus platform refs removed).
//
// =============================================================================
// PHASE 1.1 — PUBLIC CONTENT INTEGRITY
// -----------------------------------------------------------------------------
// This file is the website's PUBLIC FALLBACK data. It is what every visitor
// sees whenever VITE_API_URL is unset, which is the case today — so anything
// exported from here and rendered is read by the public as fact.
//
// Phase 1.1 SUPPRESSED, and did not delete, every item that could not be
// verified at a source. Each one is preserved below under a constant whose name
// ends in _UNVERIFIED_ARCHIVE. Nothing imports those constants and nothing
// renders them; they are kept so the owner can restore any item by moving it
// back into the live export once it has a source.
//
// RULE for anyone editing this file: an item only enters a live export when a
// source exists for it. Placeholder content is never shipped as fact.
// =============================================================================

export const MUSIC = [
  { title: 'GOLDEN ROAR', kind: 'Single', year: '2026' },
  { title: 'NEON PRIDE', kind: 'EP', year: '2025' },
  { title: 'KING OF THE PRIDE', kind: 'Single', year: '2025' },
];

// ---------------------------------------------------------------------------
// Streaming destinations
// ---------------------------------------------------------------------------
// SUPPRESSED (Phase 1.1): the three links below pointed at the SERVICE
// HOMEPAGES (open.spotify.com, music.apple.com), not at Wiselion's own artist
// pages. A button labelled "Spotify" that lands on Spotify's front page tells
// the visitor the artist is there when the link proves nothing of the kind.
// The YouTube handle @wiselion is also unconfirmed as an owned channel.
// Restore an entry here only with the real artist-page URL for it.
export const STREAM_LINKS_UNVERIFIED_ARCHIVE = [
  { label: 'Spotify', url: 'https://open.spotify.com' },
  { label: 'Apple Music', url: 'https://music.apple.com' },
  { label: 'YouTube', url: 'https://youtube.com/@wiselion' },
];

export interface StreamLink {
  label: string;
  url: string;
}

// Live, rendered streaming links. Empty until real artist-page URLs are
// supplied by the owner. The Music section renders an honest note when empty.
export const STREAM_LINKS: StreamLink[] = [];

// ---------------------------------------------------------------------------
// Tour dates
// ---------------------------------------------------------------------------
// SUPPRESSED (Phase 1.1): these four dates were placeholder content, not
// booked shows. They were rendered with live-looking ticket badges — including
// "SOLD OUT" on the Los Angeles entry and "LOW STOCK" on Brooklyn — which a
// visitor reads as a real, selling-out event. No replacement dates have been
// invented. Restore an entry only when the show is actually booked.
export const TOURS_UNVERIFIED_ARCHIVE = [
  { date: 'JUL 18', city: 'Atlanta, GA', venue: 'The Masquerade', status: 'TICKETS' },
  { date: 'AUG 02', city: 'Austin, TX', venue: 'Stubb’s', status: 'TICKETS' },
  { date: 'AUG 23', city: 'Brooklyn, NY', venue: 'Elsewhere', status: 'LOW STOCK' },
  { date: 'SEP 06', city: 'Los Angeles, CA', venue: 'The Roxy', status: 'SOLD OUT' },
];

export interface TourDate {
  date: string;
  city: string;
  venue: string;
  status: string;
}

// Live, rendered tour dates. Empty until real shows are booked. The Tours
// section renders an honest "no dates announced" state when empty.
export const TOURS: TourDate[] = [];

// Order contact until a self-checkout storefront (Big Cartel / Etsy / Shopify)
// is connected to Printful. "COP NOW" opens a pre-filled order email.
export const ORDER_EMAIL = 'wlikeking@gmail.com';

// Social — the official channels (@Wiselionlikeking).
export const INSTAGRAM_HANDLE = 'Wiselionlikeking';
export const INSTAGRAM_URL = `https://instagram.com/${INSTAGRAM_HANDLE}`;
export const TIKTOK_HANDLE = 'Wiselionlikeking';
export const TIKTOK_URL = `https://tiktok.com/@${TIKTOK_HANDLE}`;

// Build a mailto: link pre-filled with the product, so orders arrive ready to
// fulfil. Swap to real per-product checkout URLs later (set buyUrl on MERCH).
export const orderMailto = (product: string, price: string) =>
  `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent(`Order: ${product} (${price})`)}` +
  `&body=${encodeURIComponent(
    `I'd like to order the ${product} — ${price}.\n\nSize: \nColor: \nQuantity: \n\nShipping name:\nAddress:\n\n(Wiselion will reply with payment + confirmation.)`
  )}`;

// Campus / booking enquiries go to the same owner-operated address already used
// for merch orders. This is an EXISTING verified destination in this repo — no
// booking service, agency or form backend has been invented for it.
export const bookingMailto = () =>
  `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent('Booking enquiry: campus show')}` +
  `&body=${encodeURIComponent(
    `I'd like to enquire about booking Wiselion for a show.\n\nOrganisation / campus:\nCity:\nPreferred date(s):\nExpected audience size:\nBudget range:\n\nYour name:\nYour email:\nYour phone:\n\n(Wiselion will reply to discuss availability.)`
  )}`;

// Joining the free community tier has no backend yet (no sign-up endpoint is
// deployed), so the free CTA opens an honest email enquiry rather than a button
// that silently does nothing. No payment destination is created here.
export const joinFreeMailto = () =>
  `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent('Join the Tribe: CUB (free)')}` +
  `&body=${encodeURIComponent(
    `I'd like to join the Tribe on the free CUB tier.\n\nYour name:\nYour email:\nCity:\n\n(Wiselion will add you to show announcements and public drops.)`
  )}`;

// The real storefront (Big Cartel). COP NOW buttons open this until each tee
// gets its own product URL (fill buyUrl per item once products are published).
export const SHOP_URL = 'https://wiselion.bigcartel.com';

// Real tee artwork (shared with the app via /public/drop-reel/).
// buyUrl: paste each product's Printful / Teespring / Stripe link here. When
// empty, the button falls back to SHOP_URL.
export const MERCH = [
  { name: '“Like-King” Tee', price: '$48', tag: 'THE DROP', img: '/drop-reel/anime_tshirt_design.webp', buyUrl: '' },
  { name: 'Synthwave Tee', price: '$48', tag: 'NEON DROP', img: '/drop-reel/synthwave_tshirt.webp', buyUrl: '' },
  { name: 'Graffiti Tee', price: '$48', tag: 'WALL KING', img: '/drop-reel/graffiti_tshirt.webp', buyUrl: '' },
  { name: 'Ukiyo-e Tee', price: '$52', tag: 'FLOATING WORLD', img: '/drop-reel/ukiyoe_tshirt.webp', buyUrl: '' },
  { name: 'Stencil Tee', price: '$44', tag: 'SPRAY ICON', img: '/drop-reel/spray_paint_stencil.webp', buyUrl: '' },
  { name: 'Vector Tee', price: '$44', tag: 'CLEAN CUT', img: '/drop-reel/minimalist_vector_v2.webp', buyUrl: '' },
];

// ---------------------------------------------------------------------------
// Mission pillars
// ---------------------------------------------------------------------------
// SUPPRESSED (Phase 1.1): each line below describes conservation work as
// something already being carried out and funded. No arrangement has been
// verified, so on the public page they read as unsupported claims. They were
// suppressed together with the partnership statement they belonged to — leaving
// them while removing the partnership would have left the claim orphaned rather
// than corrected.
//
// NOTE FOR THE OWNER: suppressing these was a judgment call beyond the six
// items named in the Phase 1.1 brief. It is reversible — move any line back
// into a live export once an evidenced arrangement exists for it.
export const PILLARS_UNVERIFIED_ARCHIVE = [
  'Supporting dedicated rangers protecting lions 24/7',
  'Funding patrols and equipment to combat poaching',
  'Education and livelihood programs for local communities',
  'Scientific tracking and habitat protection initiatives',
];

// ---------------------------------------------------------------------------
// Impact figures
// ---------------------------------------------------------------------------
// SUPPRESSED (Phase 1.1): these three counters were rendered as large glowing
// statistics with no source anywhere in this repository — previously logged as
// blocked proposal W2b. Under the au8us-protocol standard a public figure must
// be verifiable at its original source, with a measurement date and a stated
// method; none of these has any. No replacement figures were invented, and the
// counters are not shown at all rather than shown rounded or approximated.
export const IMPACT_UNVERIFIED_ARCHIVE = [
  { value: '37', label: 'RANGERS SUPPORTED' },
  { value: '12,400', label: 'ACRES PROTECTED' },
  { value: '$84K', label: 'RAISED FOR LIONS' },
];

export interface ImpactStat {
  value: string;
  label: string;
}

// Live, rendered impact figures. Empty until each figure has a source, a
// measurement date and a method.
export const IMPACT: ImpactStat[] = [];

// ---------------------------------------------------------------------------
// Membership tiers
// ---------------------------------------------------------------------------
// SUPPRESSED (Phase 1.1): the $15 THRONE ROOM tier was on public sale although
// only the free and $5 offers are active. Advertising a tier that cannot be
// bought is an offer the business cannot honour. Restore it here when the tier
// is actually activated.
export const TIERS_INACTIVE_ARCHIVE = [
  { name: 'THRONE ROOM', price: '$15', sub: 'per month', perks: ['Everything in Passport', 'Backstage streams', 'Limited merch first dibs', 'Name in the credits'] },
];

export interface Tier {
  name: string;
  price: string;
  sub: string;
  perks: string[];
  featured?: boolean;
}

// Live, rendered tiers — the free community offer and the $5 membership, kept
// deliberately distinct. These are the only two active offers.
export const TIERS: Tier[] = [
  { name: 'CUB', price: '$0', sub: 'Free', perks: ['Join the Tribe community', 'Show announcements', 'Public drops'] },
  { name: 'KINGDOM PASSPORT', price: '$5', sub: 'per month', perks: ['Everything in Cub', 'Early ticket access', 'City stamps & rewards', 'Exclusive content'], featured: true },
];
