/**
 * God's Eye View — data contract and evidence model.
 *
 * NOTHING in this file is a fabricated location, event, membership figure or
 * partnership. The live marker set is EMPTY and stays empty until records come
 * from an authorised source. A separate, clearly-labelled demonstration set
 * exists so the interface can be exercised; it is OFF by default, every one of
 * its markers carries provenance 'demonstration', and the UI badges it as such
 * wherever it appears.
 */

export type LayerId = 'pride' | 'showcases' | 'events' | 'presence' | 'intelligence';

export interface Layer {
  id: LayerId;
  label: string;
  colour: string;
  blurb: string;
}

/** How a displayed item came to be on the globe. Rendered on every panel. */
export type Provenance =
  | 'live'            // read from the Wiselion API just now
  | 'verified'        // published and checked at an original source
  | 'manual'          // entered by an authorised administrator
  | 'demonstration'   // sample content to exercise the interface — not real
  | 'planned';        // intended or illustrative, not established

export const PROVENANCE_LABEL: Record<Provenance, string> = {
  live: 'Live data',
  verified: 'Verified published',
  manual: 'Entered by admin',
  demonstration: 'Demonstration — not real',
  planned: 'Planned / illustrative',
};

export type Status = 'active' | 'upcoming' | 'historical';

export const STATUS_LABEL: Record<Status, string> = {
  active: 'Active now',
  upcoming: 'Upcoming',
  historical: 'Past',
};

export interface GlobeMarker {
  id: string;
  layer: LayerId;
  /** Degrees. Positive lat = north, positive lon = east. */
  lat: number;
  lon: number;
  place: string;
  title: string;
  description?: string;
  /** ISO date, or a human string for an imprecise one. */
  date?: string;
  status: Status;
  provenance: Provenance;
  /** Optional relation to a video in the media library (kind VIDEO). */
  mediaId?: string;
  /** Optional link to a page, event or showcase. */
  href?: string;
  imageUrl?: string;
}

export const LAYERS: Layer[] = [
  {
    id: 'pride',
    label: 'The Tribe',
    colour: 'var(--gold)',
    blurb:
      'Countries with verified, active Tribe members, from the same records as the Road to 2,000 count. Country level only, shown once a country reaches the privacy threshold. No member identity, city or address is ever shown.',
  },
  {
    id: 'showcases',
    label: 'Showcases',
    colour: 'var(--bronze)',
    blurb: 'Performances, releases, premieres and exhibitions.',
  },
  {
    id: 'events',
    label: 'Events',
    colour: '#D9B66D',
    blurb: 'Live events, broadcasts and public appearances.',
  },
  {
    id: 'presence',
    label: 'Global presence',
    colour: '#396BC9',
    blurb:
      'Publicly confirmed activity. Regions marked as planned are labelled as planned, never as established.',
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    colour: '#9AE4B8',
    blurb:
      'Reserved for future approved layers. Deliberately empty — it will not be populated with unverified information.',
  },
];

/**
 * LIVE MARKERS — intentionally empty.
 *
 * There is no geographic model in the Prisma schema and no marker endpoint on
 * the server, so there is no authorised source to read from yet. An empty
 * globe that says it is empty is correct; a populated one would be fiction.
 */
export const MARKERS: GlobeMarker[] = [];

/**
 * Map a published row from GET /api/public/markers onto the display model.
 * The server speaks in upper-case enums; the component speaks in lower-case.
 * Nothing is defaulted optimistically: a row with no provenance is treated as
 * 'manual' (an administrator typed it), never as 'verified'.
 */
export function fromApi(row: {
  id: string; layer: string; lat: number; lon: number; place: string; title: string;
  description?: string; date?: string; status: string; provenance: string;
  mediaId?: string; href?: string; imageUrl?: string;
}): GlobeMarker {
  const layer = row.layer.toLowerCase() as LayerId;
  const status = row.status.toLowerCase() as Status;
  const provenance = row.provenance.toLowerCase() as Provenance;
  return {
    id: row.id,
    layer: LAYERS.some((l) => l.id === layer) ? layer : 'presence',
    lat: row.lat,
    lon: row.lon,
    place: row.place,
    title: row.title,
    description: row.description,
    date: row.date ? new Date(row.date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : undefined,
    status: (['active', 'upcoming', 'historical'] as Status[]).includes(status) ? status : 'upcoming',
    provenance: (['live', 'verified', 'manual', 'demonstration', 'planned'] as Provenance[]).includes(provenance) ? provenance : 'manual',
    mediaId: row.mediaId,
    href: row.href,
    imageUrl: row.imageUrl,
  };
}

/**
 * DEMONSTRATION MARKERS — sample content, off by default.
 *
 * These exist ONLY to exercise rotation, selection, layers and panels. They
 * describe no real event, booking, membership or partnership. Each is tied to
 * a well-known city purely as a coordinate, and every one is badged
 * "Demonstration — not real" in the interface.
 */
export const DEMONSTRATION_MARKERS: GlobeMarker[] = [
  { id: 'd1', layer: 'showcases', lat: 51.51, lon: -0.13, place: 'London', title: 'Sample showcase marker', description: 'Placeholder used to test the showcase layer and its panel. Not a scheduled showcase.', status: 'upcoming', provenance: 'demonstration' },
  { id: 'd2', layer: 'events', lat: 40.71, lon: -74.01, place: 'New York', title: 'Sample event marker', description: 'Placeholder used to test the event layer. No event is booked.', status: 'upcoming', provenance: 'demonstration' },
  { id: 'd3', layer: 'pride', lat: -1.29, lon: 36.82, place: 'Nairobi region', title: 'Sample community marker', description: 'Placeholder at region level only, used to test the community layer. Represents no actual member.', status: 'active', provenance: 'demonstration' },
  { id: 'd4', layer: 'presence', lat: 6.52, lon: 3.38, place: 'Lagos', title: 'Sample presence marker', description: 'Placeholder used to test the presence layer. No presence is claimed.', status: 'historical', provenance: 'demonstration' },
  { id: 'd5', layer: 'showcases', lat: 34.05, lon: -118.24, place: 'Los Angeles', title: 'Sample showcase marker', description: 'Placeholder used to test marker selection on the far side of the globe.', status: 'historical', provenance: 'demonstration' },
];
