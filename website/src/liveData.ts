// liveData — pulls real data from the Wiselion server's public API (read-only,
// no auth) and falls back to the static placeholder data in data.ts when the
// API is unreachable, empty, or VITE_API_URL isn't set. The website NEVER
// writes to the app's backend — gameplay/checkout/auth all stay in the app.
//
// Once the server is deployed, set VITE_API_URL in website/.env to its public
// URL (e.g. https://api.wiselion.app/api) and these calls switch on
// automatically. Until then, every function below returns the fallback.

const API_URL = import.meta.env.VITE_API_URL as string | undefined;

async function safeFetch<T>(path: string, fallback: T): Promise<T> {
  if (!API_URL) return fallback;
  try {
    const res = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return fallback;
    const data = await res.json();
    return Array.isArray(data) && data.length === 0 ? fallback : (data as T);
  } catch {
    return fallback; // API down / CORS / timeout — never break the site
  }
}

export interface LiveProduct {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  priceCents: number;
  stock: number;
}

export interface LiveMedia {
  id: string;
  kind: string;
  title: string;
  artist?: string;
  description?: string;
  url?: string;
  artworkUrl?: string;
  durationSec?: number;
  platformLinks?: Record<string, string>;
  /** Optional WebVTT caption track, when one has been supplied. */
  captionsUrl?: string;
}

export interface LiveStream {
  id: string;
  title: string;
  description?: string;
  status: 'UPCOMING' | 'LIVE' | 'ENDED';
  scheduledAt: string;
  premiumOnly: boolean;
}

export const getLiveProducts = (fallback: LiveProduct[]) =>
  safeFetch<LiveProduct[]>('/public/products', fallback);

export const getLiveSongs = (fallback: LiveMedia[]) =>
  safeFetch<LiveMedia[]>('/public/media?kind=SONG', fallback);

/**
 * Phase 3 — featured communication videos. Uses the SAME existing public
 * endpoint as songs, filtered to kind=VIDEO. No new backend route was added.
 * The fallback is an empty list: with no API configured the player shows its
 * honest "nothing published yet" state rather than inventing a film.
 */
export const getLiveVideos = () =>
  safeFetch<LiveMedia[]>('/public/media?kind=VIDEO', [] as LiveMedia[]);

/** Raw marker row from GET /api/public/markers (published markers only). */
export interface LiveMarker {
  id: string;
  layer: 'PRIDE' | 'SHOWCASES' | 'EVENTS' | 'PRESENCE' | 'INTELLIGENCE';
  lat: number;
  lon: number;
  place: string;
  title: string;
  description?: string;
  date?: string;
  status: 'ACTIVE' | 'UPCOMING' | 'HISTORICAL';
  provenance: 'LIVE' | 'VERIFIED' | 'MANUAL' | 'DEMONSTRATION' | 'PLANNED';
  mediaId?: string;
  href?: string;
  imageUrl?: string;
}

/**
 * Published globe markers. The fallback is an empty list on purpose: with no
 * API configured the globe shows its honest empty state rather than inventing
 * a location. safeFetch also treats an empty array as "use the fallback",
 * which here is the same empty array — so an empty database and an unreachable
 * API both land on "nothing published", which is what the globe says.
 */
export const getLiveMarkers = () =>
  safeFetch<LiveMarker[]>('/public/markers', [] as LiveMarker[]);

export const getLiveStreams = (fallback: LiveStream[]) =>
  safeFetch<LiveStream[]>('/public/streams', fallback);

/**
 * The Road to 2,000 — verified membership aggregates from
 * GET /api/public/membership-stats. Returns null when the API is not
 * configured or unreachable, so the page shows "awaiting verification"
 * rather than a guessed or zero number.
 */
export interface MembershipStats {
  verifiedMembers: number;
  target: number;
  remaining: number;
  percent: number;
  countries: { code: string; members: number }[];
  otherRegionsMembers: number;
  unknownLocationMembers: number;
  countryThreshold: number;
  generatedAt: string;
}
export const getMembershipStats = () =>
  safeFetch<MembershipStats | null>('/public/membership-stats', null);
