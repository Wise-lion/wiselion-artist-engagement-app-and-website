/**
 * Membership intelligence on the website — ONE shared read of the server's
 * GET /api/public/membership-stats, used by BOTH the Road to 2,000 counter and
 * God's Eye View, so the two can never disagree. The browser only reads; the
 * number is computed on the server from verified membership records.
 */
import { useEffect, useState } from 'react';
import { getMembershipStats, type MembershipStats } from '../liveData';
import { COUNTRY_CENTROIDS } from '../globe/countryCentroids';
import type { GlobeMarker } from '../globe/globeData';

let shared: Promise<MembershipStats | null> | null = null;
const valid = (x: any): x is MembershipStats =>
  !!x && Number.isInteger(x.verifiedMembers) && x.verifiedMembers >= 0 &&
  Number.isInteger(x.target) && x.target > 0 && Array.isArray(x.countries);
export const loadMembershipStats = () =>
  (shared ??= getMembershipStats().then((x) => (valid(x) ? x : null)));

export type StatsState =
  | { state: 'loading' }
  | { state: 'unavailable' }
  | { state: 'ready'; stats: MembershipStats };

export function useMembershipStats(): StatsState {
  const [s, setS] = useState<StatsState>({ state: 'loading' });
  useEffect(() => {
    let alive = true;
    loadMembershipStats().then((stats) => {
      if (alive) setS(stats ? { state: 'ready', stats } : { state: 'unavailable' });
    });
    return () => { alive = false; };
  }, []);
  return s;
}

/** Country aggregates → community-layer markers. Country level only. */
export function communityMarkers(stats: MembershipStats | null): GlobeMarker[] {
  if (!stats) return [];
  return stats.countries.flatMap(({ code, members }) => {
    const c = COUNTRY_CENTROIDS[code];
    if (!c) return [];
    return [{
      id: `tribe-${code}`,
      layer: 'pride' as const,
      lat: c.lat,
      lon: c.lon,
      place: c.name,
      title: `${members.toLocaleString('en-US')} Tribe member${members === 1 ? '' : 's'}`,
      description:
        `Verified, active, paying Tribe members whose billing country is ${c.name}. ` +
        `Country level only — no member, city or address is shown, and a country appears only once ` +
        `it has at least ${stats.countryThreshold} members.`,
      status: 'active' as const,
      provenance: 'live' as const,
    }];
  });
}
