// Fictional communities for the directory preview. The demo- prefix keeps
// invitations, reviews and live platform totals disabled for these listings.
function createSampleServers(now = Date.now()) {
  const examples = [
    { id: 'demo-orbit-gaming', name: 'Orbit Gaming', logo: 'orbit', category: 'Gaming', language: 'English', memberCount: 2840,
      description: 'Find a squad for your next match. Co-op evenings, ranked teammates and a relaxed place to talk games.', tags: ['gaming', 'valorant', 'minecraft', 'friends'] },
    { id: 'demo-sakura-anime', name: 'Sakura Anime Club', logo: 'sakura', category: 'Anime & Manga', language: 'English', memberCount: 1620,
      description: 'Seasonal watch parties, manga recommendations and a place to share your latest fan art.', tags: ['anime', 'manga', 'art', 'community'] },
    { id: 'demo-midnight-fm', name: 'Midnight FM', logo: 'midnight', category: 'Music', language: 'Global / Multi-Language', memberCount: 930,
      description: 'Late-night listening sessions, shared playlists and new music from every corner of the world.', tags: ['music', 'chill', 'lofi', 'voice'] },
    { id: 'demo-dev-atelier', name: 'Dev Atelier', logo: 'atelier', category: 'Technology & Coding', language: 'English', memberCount: 740,
      description: 'Bring a side project, ask a coding question or swap design feedback. Learn by building together.', tags: ['coding', 'design', 'webdev', 'community'] },
    { id: 'demo-istanbul-lounge', name: 'İstanbul Lounge', logo: 'istanbul', category: 'Social & Chat', language: 'Turkish', memberCount: 1280,
      description: 'Günün sonunda sohbet, birlikte oyun ve film geceleri. Ortak ilgi alanlarından yeni arkadaşlıklara.', tags: ['turkish', 'sohbet', 'gaming', 'movies'] },
  ];
  return Object.fromEntries(examples.map(({ logo, ...example }, index) => [example.id, {
    ...example, iconUrl: `/sample-logos/${logo}.svg`, ownerId: 'sample-owner',
    featured: false, rating: 0, reviewCount: 0, reviews: [], hasLiveGiveaway: false,
    bumpCount: 0, totalJoins: 0, dailyJoins: {}, createdAt: now,
    lastBumpedAt: now - (index + 1) * 60 * 60 * 1000,
  }]));
}

module.exports = { createSampleServers };
