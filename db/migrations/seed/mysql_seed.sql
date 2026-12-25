INSERT IGNORE INTO team_members (
  id, slug, name, role_title, affiliation, initials, summary, bio,
  focus_areas, sort_order, is_published, published_at
) VALUES
(
  '11111111-1111-4111-8111-111111111101',
  'lorie-andelene-sariba',
  'Lorie Andelene Sariba',
  'Team Leader & Product Strategy Lead',
  'Bicol University · TGC Systems Solutions',
  'LS',
  'Leads product discovery, human-scale FloodTech framing, stakeholder alignment, and B2G institutional partnerships.',
  'Leads product discovery, human-scale FloodTech framing, stakeholder alignment, and B2G institutional partnerships for BAHA under The Gastos Committee (TGC Systems Solutions).',
  '["Product discovery & validation","Human-scale FloodTech framing","Stakeholder alignment","B2G institutional partnerships"]',
  1, TRUE, UTC_TIMESTAMP(3)
),
(
  '11111111-1111-4111-8111-111111111102',
  'adornado-cabalbag',
  'Adornado Cabalbag',
  'Full-Stack & Geospatial Systems Architect',
  'Bicol University · TGC Systems Solutions',
  'AC',
  'Architects the Next.js web platform, OpenStreetMap/Nominatim geocoding pipelines, and high-availability cloud scaling.',
  'Architects the BAHA client-facing Next.js web platform, OpenStreetMap/Nominatim geocoding pipelines, and high-availability cloud scaling architecture.',
  '["Full-stack web architecture","OpenStreetMap & Nominatim pipelines","High-availability cloud scaling","IoT ingestion & routing integration"]',
  2, TRUE, UTC_TIMESTAMP(3)
),
(
  '11111111-1111-4111-8111-111111111103',
  'clyde-justine-nate',
  'Clyde Justine Nate',
  'Operations, Field Validation & UX Lead',
  'Bicol University · TGC Systems Solutions',
  'CN',
  'Directs corridor ground-truthing protocols, commuter cohort validation, and accessible mobile-first passability interfaces.',
  'Directs corridor ground-truthing protocols, commuter cohort validation, and accessible mobile-first passability interfaces across Naga City test routes.',
  '["Corridor ground-truthing protocols","Commuter cohort validation","Mobile-first passability UX","Pilot onboarding & field ops"]',
  3, TRUE, UTC_TIMESTAMP(3)
);

INSERT IGNORE INTO changelogs (
  id, version, slug, title, summary, body_md, release_type, status, released_at, published_at
) VALUES (
  '22222222-2222-4222-8222-222222222201',
  'v0.1.0',
  'v0-1-0-initial-portal-preview',
  'Initial BAHA Client Portal Staging Launch',
  'Responsive Next.js portal covering overview, project details, team roster, and presale package preview.',
  '## Highlights\n- Launched responsive desktop and mobile public routes on Vercel.\n- Added simulated Naga City corridor passability previews and v2.0 package tiers.\n- Added dual-dialect PostgreSQL/MySQL schema migrations for gradual live-data cutover.',
  'web', 'published', '2026-12-25 00:00:00.000', UTC_TIMESTAMP(3)
);