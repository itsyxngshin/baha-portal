import type { TeamMember } from '@/components/TeamRosterModal';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://baha.tgcsystems.ph'
).replace(/\/$/, '');

export const BRAND = {
  shortName: 'BAHA',
  fullName: 'Banta ng Agos Flood Height Assessment',
  organization: 'The Gastos Committee (TGC Systems Solutions)',
  email: 'tgcsystemssolutionsinc@gmail.com',
  location: 'Naga City, Camarines Sur, Philippines',
  founded: 'February 2026',
  defaultDailyWagePhp: 480, // Verify current regional daily wage basis before formal quotes
} as const;

export type DepthLevel = 'passable' | 'advisory' | 'restricted';

export interface DepthTier {
  id: string;
  label: string;
  range: string;
  guidance: string;
  tone: 'success' | 'warning' | 'error';
}

// Reconcile exact cm cutoffs with the mobile app & LGU/CDRRMO validation before go-live
export const DEPTH_TIERS: DepthTier[] = [
  {
    id: 'bukong',
    label: 'Abot Bukong-bukong',
    range: '< 15 cm',
    guidance: 'Passable to all vehicles & commuters',
    tone: 'success',
  },
  {
    id: 'binti',
    label: 'Abot Binti',
    range: '15–35 cm',
    guidance: 'Caution for trimobiles & low sedans',
    tone: 'warning',
  },
  {
    id: 'tuhod',
    label: 'Abot Tuhod',
    range: '36–55 cm',
    guidance: 'High-clearance vehicles only; reroute light PUVs',
    tone: 'warning',
  },
  {
    id: 'bewang',
    label: 'Abot Bewang+',
    range: '> 55 cm',
    guidance: 'Impassable · Reroute or emergency dispatch',
    tone: 'error',
  },
];

export interface CorridorReading {
  id: string;
  corridor: string;
  barangay: string;
  nodeId: string;
  depthCm: number;
  humanScale: string;
  forecast: string;
  level: DepthLevel;
  advisory: string;
  safeRoute: string;
  delaySaved: string;
  updatedAgo: string;
}

// Clearly labeled in UI as Simulated Sample Telemetry (not live weather feeds)
export const SAMPLE_CORRIDORS: CorridorReading[] = [
  {
    id: 'magsaysay',
    corridor: 'Magsaysay Ave · Junction',
    barangay: 'Brgy. Balatas / Peñafrancia',
    nodeId: 'NODE-NAGA-01',
    depthCm: 11,
    humanScale: 'Abot Bukong-bukong',
    forecast: 'Steady (11 cm)',
    level: 'passable',
    advisory: 'Passable for all vehicles and daily commuters.',
    safeRoute: 'Primary corridor clear — proceed on standard route.',
    delaySaved: '0 mins (Optimal)',
    updatedAgo: '2m ago (Sample)',
  },
  {
    id: 'calauag',
    corridor: 'Calauag – Centro Arterial',
    barangay: 'Brgy. Calauag',
    nodeId: 'NODE-NAGA-03',
    depthCm: 30,
    humanScale: 'Abot Binti',
    forecast: '+4 cm/hr (34 cm)',
    level: 'advisory',
    advisory: 'Slow-moving PUJ traffic near low-lying culverts; allow extra buffer.',
    safeRoute: 'Use San Felipe – Jacob St. connector for faster Centro access.',
    delaySaved: '~30 mins',
    updatedAgo: '4m ago (Sample)',
  },
  {
    id: 'panganiban',
    corridor: 'Panganiban Dr · Centro',
    barangay: 'Centro Corridor',
    nodeId: 'NODE-NAGA-04',
    depthCm: 44,
    humanScale: 'Abot Tuhod',
    forecast: '+6 cm/hr (50 cm)',
    level: 'advisory',
    advisory: 'High-clearance vehicles only; reroute sedans and trimobiles.',
    safeRoute: 'Divert via Magsaysay Ave → Peñafrancia Ave.',
    delaySaved: '~35–45 mins',
    updatedAgo: '3m ago (Sample)',
  },
  {
    id: 'roxas',
    corridor: 'Roxas Ave (North)',
    barangay: 'Triangulo / Diversion Corridor',
    nodeId: 'NODE-NAGA-05',
    depthCm: 50,
    humanScale: 'Abot Tuhod',
    forecast: '+5 cm/hr (55 cm)',
    level: 'restricted',
    advisory: 'High stall risk for trimobiles and sedans at the low chokepoint.',
    safeRoute: 'Divert via Magsaysay Ave → Peñafrancia Ave (Abot Bukong-bukong).',
    delaySaved: '~45 mins',
    updatedAgo: '2m ago (Sample)',
  },
  {
    id: 'rizal',
    corridor: 'Rizal St · Tabuco',
    barangay: 'Brgy. Tabuco',
    nodeId: 'NODE-NAGA-07',
    depthCm: 86,
    humanScale: 'Abot Bewang+',
    forecast: '+9 cm/hr (95 cm)',
    level: 'restricted',
    advisory: 'Impassable; coordinate CDRRMO response units.',
    safeRoute: 'Bypass Tabuco segment via Peñafrancia Ave North.',
    delaySaved: '~60 mins',
    updatedAgo: '1m ago (Sample)',
  },
  {
    id: 'cbd2',
    corridor: 'CBD II / Bicol Central Station',
    barangay: 'Brgy. Triangulo',
    nodeId: 'NODE-NAGA-10',
    depthCm: 8,
    humanScale: 'Abot Bukong-bukong',
    forecast: '-2 cm/hr (6 cm)',
    level: 'passable',
    advisory: 'PUJ and trimobile loading bays open on standard schedules.',
    safeRoute: 'Primary transit hub clear — normal boarding applies.',
    delaySaved: '0 mins (Optimal)',
    updatedAgo: '1m ago (Sample)',
  },
];

export interface DeploymentPackage {
  value: string;
  name: string;
  stationsLabel: string;
  y1PriceLabel: string;
  renewalLabel: string;
  summary: string;
  ctaLabel: string;
  recommended?: boolean;
  features: string[];
}

// v2.0 bundled IoT + SaaS pricing (ex-VAT)
export const PACKAGES: DeploymentPackage[] = [
  {
    value: 'pilot-poc',
    name: 'Pilot / Corridor PoC',
    stationsLabel: '1 Loaned IoT Node · 30–60 days',
    y1PriceLabel: '₱75,000',
    renewalLabel: 'Creditable on upgrade (ex-VAT)',
    summary:
      'Validate a single flood hotspot before committing to a multi-station annual contract.',
    ctaLabel: 'Request Pilot Slot',
    features: [
      'Site survey, mounting & baseline calibration',
      'Corridor dashboard & human-scale preview tags',
      '30–60 day telemetry & latency validation report',
    ],
  },
  {
    value: 'starter-1',
    name: 'Starter Package',
    stationsLabel: '1 IoT Station + Platform',
    y1PriceLabel: '₱350,000',
    renewalLabel: '₱240,000/yr Year 2+ (ex-VAT)',
    summary:
      'Turnkey hardware, setup, and monitoring for a campus gate, barangay, or single chokepoint.',
    ctaLabel: 'Select Starter Package',
    features: [
      '1 BAHA-S1 station + cellular SIM & mounting',
      'LGU / operator web dashboard & alert thresholds',
      'Staff onboarding & preventive calibration SLA',
    ],
  },
  {
    value: 'standard-3',
    name: 'Standard City Package',
    stationsLabel: '3 IoT Stations + Platform',
    y1PriceLabel: '₱690,000',
    renewalLabel: '₱450,000/yr Year 2+ (ex-VAT)',
    summary:
      'Flagship multi-corridor coverage designed for Naga-scale district monitoring and CDRRMO dispatch.',
    ctaLabel: 'Reserve Standard City',
    recommended: true,
    features: [
      '3 BAHA-S1 stations with local visual/audible alert',
      'Fixed-route PUV detour engine & CDRRMO integration',
      'SMS/push alerts, training & locked 12-month rate',
    ],
  },
  {
    value: 'citywide-5',
    name: 'City-Wide / Resilient',
    stationsLabel: '5 IoT Stations + Platform',
    y1PriceLabel: '₱980,000',
    renewalLabel: '₱600,000/yr Year 2+ (ex-VAT)',
    summary:
      'Expanded urban corridor network with multi-district monitoring and priority field support.',
    ctaLabel: 'Request City-Wide Quote',
    features: [
      '5 BAHA-S1 stations across primary flood corridors',
      'Multi-agency access (CDRRMO, City Engineering)',
      'Priority maintenance, spare reserve & analytics exports',
    ],
  },
];

export const ADDON_STATION = {
  name: 'Additional IoT Station Add-On',
  y1Price: '₱75,000 one-time installed',
  renewal: '₱15,000/yr monitoring & SIM (ex-VAT)',
};

export const VALUE_PILLARS = [
  {
    id: 'lgu',
    icon: 'landmark' as const,
    title: 'LGUs & CDRRMOs',
    description:
      'Street-level monitoring and short-horizon flood trends help response teams pre-position rescue assets and road advisories earlier.',
  },
  {
    id: 'private',
    icon: 'truck' as const,
    title: 'Private Sector & Fleet',
    description:
      'Protect delivery corridors, BPO shifts, campuses, and logistics operations with localized flood alerts and historical risk logs.',
  },
  {
    id: 'commuters',
    icon: 'bus' as const,
    title: 'Daily Commuters',
    description:
      'Human-scale passability tags and fixed-route PUV detour options help riders choose safer trips before getting stranded.',
  },
];

export const PIPELINE_STAGES = [
  {
    step: '01 · FIELD NODE',
    icon: 'radio' as const,
    title: 'Street IoT Sensing',
    description:
      'Pole-mounted ultrasonic sensors measure rising street water in centimeters without obstructing traffic lanes.',
  },
  {
    step: '02 · CALIBRATION',
    icon: 'cloud' as const,
    title: 'Smoothed Cloud Ingestion',
    description:
      'Encrypted MQTT readings queue locally during outages and are smoothed server-side against splash noise and baseline gauges.',
  },
  {
    step: '03 · FORECASTING',
    icon: 'trending' as const,
    title: 'Short-Horizon Trends',
    description:
      'Projected rise or recession curves support earlier CDRRMO pre-positioning alongside optional Phase 2 rain gauges.',
  },
  {
    step: '04 · DISPATCH',
    icon: 'route' as const,
    title: 'Dual-Channel Alerts',
    description:
      'Routes updates to LGU dashboards, SMS/push alerts, and human-scale commuter guidance (Abot Bukong-bukong to Abot Bewang+).',
  },
];

// Aligned to prototype BOM; confirm battery chemistry, BMS match & autonomy prior to formal quotes
export const HARDWARE_SPECS = [
  {
    label: 'Primary Sensor',
    value: 'A02YYUW Waterproof Ultrasonic',
    note: 'IP67, stated range 3–450 cm (verify mounting & field accuracy)',
  },
  {
    label: 'Compute Controller',
    value: 'Raspberry Pi 4 Model B (4GB)',
    note: 'Prototype unit; outdoor power draw & thermal sizing under review',
  },
  {
    label: 'Power & Autonomy',
    value: 'Solar + 12V 7Ah Battery Backup',
    note: 'Confirm battery chemistry & BMS compatibility before procurement',
  },
  {
    label: 'Uplink & Failover',
    value: '4G LTE / Cellular + SQLite Buffer',
    note: 'SIM800L checked per site; local queue preserves offline records',
  },
];

export const ONBOARDING_TIMELINE = [
  {
    phase: 'WEEK 01 · SITE SURVEY',
    title: 'Corridor & Pole Assessment',
    description:
      'Inspect solar exposure, cellular signal, drainage choke points, and flood-gauge elevation benchmarks.',
  },
  {
    phase: 'WEEK 02 · INSTALLATION',
    title: 'Sensor Mounting & Calibration',
    description:
      'Mount weatherproof BAHA-S1 units and calibrate zero-depth street baselines with field engineers.',
  },
  {
    phase: 'WEEK 03 · INTEGRATION',
    title: 'CDRRMO & Fleet Onboarding',
    description:
      'Configure alert thresholds, webhook/SMS channels, and train dispatchers on human-scale depth tiers.',
  },
  {
    phase: 'WEEK 04 · GO-LIVE',
    title: 'Monitored Telemetry & Support',
    description:
      'Begin continuous corridor polling with offline-fallback status flags and preventive maintenance scheduling.',
  },
];

// Headshots live in public/images/team/
export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'lorie',
    photo: '/images/team/sariba.jpg',
    name: 'Lorie Andelene Sariba',
    role: 'Team Leader & Product Strategy Lead',
    affiliation: 'Bicol University · TGC Systems Solutions',
    initials: 'LS',
    summary:
      'Leads product discovery, human-scale FloodTech framing, stakeholder alignment, and B2G institutional partnerships.',
    bio: 'Leads product discovery, human-scale FloodTech framing, stakeholder alignment, and B2G institutional partnerships for BAHA under The Gastos Committee (TGC Systems Solutions).',
    focus: [
      'Product discovery & validation',
      'Human-scale FloodTech framing',
      'Stakeholder alignment',
      'B2G institutional partnerships',
    ],
  },
  {
    id: 'adornado',
    photo: '/images/team/cabalbag.jpg',
    name: 'Adornado Cabalbag',
    role: 'Full-Stack & Geospatial Systems Architect',
    affiliation: 'Bicol University · TGC Systems Solutions',
    initials: 'AC',
    summary:
      'Architects the Next.js web platform, OpenStreetMap/Nominatim geocoding pipelines, and high-availability cloud scaling.',
    bio: 'Architects the BAHA client-facing Next.js web platform, OpenStreetMap/Nominatim geocoding pipelines, and high-availability cloud scaling architecture.',
    focus: [
      'Full-stack web architecture',
      'OpenStreetMap & Nominatim pipelines',
      'High-availability cloud scaling',
      'IoT ingestion & routing integration',
    ],
  },
  {
    id: 'clyde',
    photo: '/images/team/nate.jpg',
    name: 'Clyde Justine Nate',
    role: 'Operations, Field Validation & UX Lead',
    affiliation: 'Bicol University · TGC Systems Solutions',
    initials: 'CN',
    summary:
      'Directs corridor ground-truthing protocols, commuter cohort validation, and accessible mobile-first passability interfaces.',
    bio: 'Directs corridor ground-truthing protocols, commuter cohort validation, and accessible mobile-first passability interfaces across Naga City test routes.',
    focus: [
      'Corridor ground-truthing protocols',
      'Commuter cohort validation',
      'Mobile-first passability UX',
      'Pilot onboarding & field ops',
    ],
  },
  {
    id: 'abdula',
    photo: '/images/team/abdula.jpg',
    name: 'Maria Francia Abdula',
    role: 'Finance Lead',
    affiliation: 'Bicol University · TGC Systems Solutions',
    initials: 'MA',
    summary:
      'Leads financial planning, unit economics, and resource allocation for BAHA.',
    bio: 'Leads financial planning, unit economics, and resource allocation for BAHA under The Gastos Committee (TGC Systems Solutions). Manages IoT hardware BOM costing, LGU package pricing, cash-flow runway, and procurement-aligned budgeting for LDRRMF-funded pilot and city-wide rollouts.',
    focus: [
      'Startup budgeting & cash-flow runway',
      'IoT hardware BOM & unit costing',
      'LGU package pricing & ROI modeling',
      'Procurement & financial compliance',
    ],
  },
];

export const PARTNERS = [
  {
    title: 'DOST-PAGASA & DOST',
    description:
      'Rainfall, weather, geohazard maps, and water-level observation benchmarks used to calibrate local alert models.',
  },
  {
    title: 'DPWH, CDRRMO Naga & CENRO',
    description:
      'Road networks, drainage layouts, incident validation, and operational coordination along Naga City flood corridors.',
  },
  {
    title: 'Bicol Research Institutions',
    description:
      'Bicol University, CSPC, and UST-Legazpi supporting research guidance, data cleaning, and sensor validation.',
  },
];

export const PROCUREMENT_FAQS = [
  {
    question: 'Does submitting the pre-sell reservation require upfront payment?',
    answer:
      'No. Submitting reserves a technical site assessment and preliminary proposal with our Naga City team without financial obligation.',
  },
  {
    question: 'Which LGU funds can typically cover BAHA deployments?',
    answer:
      'LGUs generally evaluate early-warning and flood-monitoring platforms under the Local Disaster Risk Reduction and Management Fund (LDRRMF) per RA 10121. Confirm exact procurement mode and applicable thresholds with your Bids and Awards Committee (BAC) prior to notice.',
  },
  {
    question: 'Are prices inclusive of VAT and withholding taxes?',
    answer:
      'Quoted package rates (Pilot ₱75,000 through City-Wide ₱980,000) are listed ex-VAT for planning. Formal Terms of Reference (TOR) proposals specify applicable taxes, payment milestones, and hardware warranty schedules.',
  },
  {
    question: 'What happens if a street sensor loses cellular signal or power?',
    answer:
      'Nodes buffer readings locally in SQLite during outages, and the dashboard flags lost heartbeats as "Sensor Offline — Fallback to CDRRMO/Field Report" instead of displaying stale passable status.',
  },
];
