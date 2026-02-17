# Aiwa App IA (MVP)

## Product Positioning
- Focus: local living quality for families with kids, not price speculation.
- Primary target: 3040 parenting households in local neighborhoods.

## Route Map
- /(tabs)
- /(tabs)/index: Home recommendation feed
- /(tabs)/map: Local life map and POI list
- /(tabs)/community: Hyperlocal lived-experience posts
- /(tabs)/saved: Saved neighborhoods
- /(tabs)/profile: Household preference settings
- /neighborhood/[id]: Neighborhood detail

## Screen Responsibilities
- Home: pick neighborhood, show family-focused score and quick entry.
- Map: show academy/hospital/park/mart/kids spots by selected neighborhood.
- Community: show practical notes (traffic, stroller path, congestion).
- Saved: shortlist for revisit and compare.
- Profile: owner/non-owner preference and alert topics.
- Detail: local metrics, tags, save toggle, spot list.

## Data Domains
- Schema namespace: `aiwa`
- profiles: household profile and targeting attributes
- neighborhoods: local area metadata and family score
- neighborhood_metrics: computed family living metrics
- local_spots: POI by category and distance
- community_posts: hyperlocal lived data
- saved_neighborhoods: user shortlist
- push_devices: Expo push tokens
