const server = {
  id: 'preview-community', name: 'The After Hours Club', iconUrl: null,
  description: 'A small community for games, music and conversations that carry on a little too late.',
  tags: ['gaming', 'music'], language: 'English', category: 'Community', memberCount: 120,
  hasLiveGiveaway: false, totalJoins: 12, bumpCount: 3, lastBumpedAt: Date.now(),
  dailyJoins: {}, reviews: [], reviewCount: 0, rating: 0,
};
const user = { id: 'preview-user', username: 'Alex' };
const guild = { id: server.id, name: server.name, iconUrl: null, botInGuild: true, listed: server, addBotUrl: 'https://discord.com/developers/applications' };
const dashboard = { oauthConfigured: true, guilds: [guild], selectedGuild: null, viewMode: 'listed', message: '' };
function fixture(name) {
  const base = { title: 'Discoorp component preview', user, botInviteUrl: guild.addBotUrl };
  const views = {
    discovery: { page: 'home', props: {
      servers: [
        ['After Hours Club', 'Games, music and conversations that carry on a little too late.', ['gaming', 'music'], 'Community'],
        ['Ranked & Scrims', 'Find teammates, plan a match and talk through your next game together.', ['valorant', 'gaming'], 'Gaming'],
        ['Sakura Reading Room', 'Share your current manga, find a new series and join a weekly watch party.', ['anime', 'manga'], 'Anime & Manga'],
        ['Community Workshop', 'A place to share small projects, compare ideas and help each other build.', ['coding', 'art'], 'Technology & Coding'],
        ['Midnight Listening Club', 'Swap playlists, share new discoveries and spend an evening in voice chat.', ['chill', 'music'], 'Music'],
        ['İstanbul Sohbet & Oyun — a community with a longer name', 'Oyun, sohbet ve ortak ilgi alanları etrafında buluşan küçük bir topluluk.', ['turkish', 'community'], 'Social & Chat'],
      ].map(([name, description, tags, category], index) => ({ ...server, id: `demo-layout-${index}`, name, description, tags, category, language: index === 5 ? 'Turkish' : 'English' })),
      popularTags: [], stats: { totalServers: 0, totalMembers: 0, totalJoins: 0, liveGiveaways: 0 },
      query: '', activeTag: '', category: 'all', language: 'all', sort: 'bumped', giveawaysOnly: false,
    } },
    editor: { page: 'dashboard', props: { ...dashboard, selectedGuild: guild } },
    managed: { page: 'dashboard', props: dashboard },
    picker: { page: 'dashboard', props: { ...dashboard, guilds: [{ ...guild, listed: null }], viewMode: 'add' } },
    connect: { page: 'dashboard', props: { ...dashboard, selectedGuild: { ...guild, botInGuild: false } } },
    review: { page: 'server', props: { server, message: '', shareUrl: `http://localhost:3000/server/${server.id}` } },
    published: { page: 'published', props: { server, siteUrl: 'http://localhost:3001', botInGuild: true, addBotUrl: guild.addBotUrl } },
  };
  return { ...base, view: views[name] || views.editor };
}
module.exports = { server, user, guild, dashboard, fixture };
