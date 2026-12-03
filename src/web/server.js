require('dotenv').config();
const assets = require('../assets');
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const store = require('../db/store');
const { renderApp } = require('./app-shell');
const { getBotClient, getLiveGuildMeta } = require('../bot/bot');

const BANNED_TAGS = new Set([
  'nsfw', 'porn', 'hentai', 'nude', 'nudes', 'xxx', 'sex', 'gore', 'cp',
  'scam', 'scammer', 'hack', 'hacking', 'ddos', 'raid', 'nuke', 'nitro-free',
]);


// Member-count and activity filters for the directory.
function refineServers(servers, query) {
  const size = (query.size || 'all').toString();
  const activity = (query.active || 'all').toString();
  const now = Date.now();
  const sizeOk = s => size === 'small' ? (s.memberCount || 0) < 500 : size === 'medium' ? (s.memberCount || 0) >= 500 && (s.memberCount || 0) <= 2000 : size === 'large' ? (s.memberCount || 0) > 2000 : true;
  const activeOk = s => activity === 'day' ? now - (s.lastBumpedAt || 0) < 864e5 : activity === 'week' ? now - (s.lastBumpedAt || 0) < 7 * 864e5 : true;
  return { servers: servers.filter(s => sizeOk(s) && activeOk(s)), size, activity };
}

function sanitizeTags(rawTags) {
  return String(rawTags || '')
    .split(',')
    .map((t) =>
      t
        .trim()
        .toLowerCase()
        .replace(/^#/, '')
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
    )
    .filter((t) => t.length >= 2 && t.length <= 20 && !BANNED_TAGS.has(t))
    .filter((t, idx, arr) => arr.indexOf(t) === idx)
    .slice(0, 5);
}

function getBotInviteUrl(guildId = '') {
  const clientId = process.env.CLIENT_ID;
  if (!clientId) return 'https://discord.com/developers/applications';
  const base = `https://discord.com/api/oauth2/authorize?client_id=${encodeURIComponent(
    clientId
  )}&permissions=2147503105&scope=bot%20applications.commands`;
  return guildId ? `${base}&guild_id=${encodeURIComponent(guildId)}&disable_guild_select=true` : base;
}

function isSafeDiscordInvite(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    return host === 'discord.gg' || host === 'discord.com' || host === 'discordapp.com';
  } catch {
    return false;
  }
}

// Only same-site server pages are allowed as a post-login destination.
function isSafeReturnPath(value) {
  return typeof value === 'string' && /^\/server\/[A-Za-z0-9_%-]+$/.test(value);
}

function startWebServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const siteUrl = (process.env.SITE_URL || `http://localhost:${port}`).replace(/\/+$/, '');
  const oauthConfigured = Boolean(process.env.CLIENT_ID && process.env.CLIENT_SECRET);

  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(cookieParser(process.env.SESSION_SECRET || 'discoorp-dev-secret'));

  for (const asset of Object.values(assets)) {
    app.get(asset.url, (req, res) => res.sendFile(asset.path));
  }

  app.use('/sample-logos', express.static(path.join(__dirname, '..', '..', 'public', 'sample-logos')));
  app.use('/assets', express.static(path.join(__dirname, '..', '..', 'dist', 'client', 'assets'), { maxAge: '1y', immutable: true }));

  // Interface language: ?hl= sets a cookie; otherwise the cookie, then the browser's preference.
  app.use((req, res, next) => {
    const requested = (req.query.hl || '').toString();
    if (requested === 'tr' || requested === 'en') {
      res.cookie('discoorp_hl', requested, { maxAge: 365 * 24 * 60 * 60 * 1000, sameSite: 'lax', httpOnly: true });
      res.locals.locale = requested;
    } else if (req.cookies?.discoorp_hl === 'tr' || req.cookies?.discoorp_hl === 'en') {
      res.locals.locale = req.cookies.discoorp_hl;
    } else {
      res.locals.locale = /^tr\b/i.test(req.get('accept-language') || '') ? 'tr' : 'en';
    }
    next();
  });

  // Canonical address for link previews and search engines.
  app.use((req, res, next) => { res.locals.canonical = `${siteUrl}${req.path}`; next(); });

  // Attach logged-in user from session cookie
  app.use((req, res, next) => {
    const sid = req.signedCookies?.discoorp_sid;
    req.user = store.getSession(sid);
    next();
  });

  // Search engines: robots.txt and a sitemap of public pages.
  app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /auth/\nSitemap: ${siteUrl}/sitemap.xml\n`));
  app.get('/sitemap.xml', (req, res) => {
    const urls = ['/', '/?giveaways=1', '/leaderboard', '/privacy', '/terms', ...store.listServers({ sort: 'bumped' }).filter(s => !s.id.startsWith('demo-')).map(s => `/server/${encodeURIComponent(s.id)}`)];
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${siteUrl}${u.replace(/&/g, '&amp;')}</loc></url>`).join('')}</urlset>`);
  });

  // Homepage
  app.get('/', (req, res) => {
    const query = (req.query.q || '').toString().trim();
    const sort = (req.query.sort || 'bumped').toString();
    const language = (req.query.lang || 'all').toString().trim();
    const category = (req.query.category || 'all').toString().trim();
    const giveawaysOnly = req.query.giveaways === '1';

    const { servers, size, activity } = refineServers(store.listServers({ search: query, category, language, sort, giveawaysOnly }), req.query);
    const popularTags = store.getPopularTags(30);
    const stats = store.getPlatformStats();

    const view = { page: 'home', props: {
      servers,
      popularTags,
      stats,
      query,
      activeTag: '',
      category,
      language,
      sort,
      giveawaysOnly,
      size,
      activity,
    } };

    res.send(
      renderApp({ locale: res.locals.locale, canonical: res.locals.canonical, siteUrl,
        title: giveawaysOnly
          ? 'Live Giveaways — DISCOORP'
          : 'DISCOORP — Most Active Discord Servers',
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        view,
      })
    );
  });

  // Monthly vote leaderboard
  app.get('/leaderboard', (req, res) => {
    const servers = store.listServers({ sort: 'votes' });
    res.send(renderApp({ locale: res.locals.locale, canonical: res.locals.canonical, siteUrl,
      title: 'Leaderboard — DISCOORP',
      user: req.user,
      botInviteUrl: getBotInviteUrl(),
      view: { page: 'leaderboard', props: { servers } },
    }));
  });

  // Privacy Policy and Terms of Service (linked from the footer; needed for bot listings and verification)
  const legalTitles = { privacy: 'Privacy Policy — DISCOORP', terms: 'Terms of Service — DISCOORP' };
  for (const doc of ['privacy', 'terms']) {
    app.get(`/${doc}`, (req, res) => {
      res.send(renderApp({ locale: res.locals.locale, canonical: res.locals.canonical, siteUrl,
        title: legalTitles[doc],
        description: doc === 'privacy' ? 'What Discoorp collects, why, and how to ask for it to be deleted.' : 'The rules for listing servers, bumping, voting and reviewing on Discoorp.',
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        view: { page: 'legal', props: { doc, siteUrl } },
      }));
    });
  }

  // SEO Tag Pages (/tag/j4j, /tag/giveaways, etc.)
  app.get('/tag/:tag', (req, res) => {
    const activeTag = req.params.tag.toLowerCase().trim();
    const sort = (req.query.sort || 'bumped').toString();
    const query = (req.query.q || '').toString().trim();
    const language = (req.query.lang || 'all').toString().trim();
    const category = (req.query.category || 'all').toString().trim();
    const giveawaysOnly = req.query.giveaways === '1';

    const { servers, size, activity } = refineServers(store.listServers({ search: query, tag: activeTag, category, language, sort, giveawaysOnly }), req.query);
    const popularTags = store.getPopularTags(30);
    const stats = store.getPlatformStats();

    const view = { page: 'home', props: {
      servers,
      popularTags,
      stats,
      query,
      activeTag,
      category,
      language,
      sort,
      giveawaysOnly,
      size,
      activity,
    } };

    res.send(
      renderApp({ locale: res.locals.locale, canonical: res.locals.canonical, siteUrl,
        title: `Best #${activeTag} Discord Servers — DISCOORP`,
        description: `Discover and join the most active #${activeTag} Discord servers on Discoorp.`,
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        view,
      })
    );
  });

  // Individual Server Detail Page
  app.get('/server/:id', (req, res) => {
    const server = store.getServer(req.params.id);
    if (!server) {
      res.status(404).send(
        renderApp({ locale: res.locals.locale, canonical: res.locals.canonical, siteUrl,
          title: 'Server Not Found — DISCOORP',
          user: req.user,
          botInviteUrl: getBotInviteUrl(),
          view: { page: 'not-found', props: {} },
        })
      );
      return;
    }

    res.send(
      renderApp({ locale: res.locals.locale, canonical: res.locals.canonical, siteUrl,
        title: `${server.name} — DISCOORP`,
        description: server.shortDescription || server.description,
        image: /^https?:/.test(server.iconUrl || '') ? server.iconUrl : '/og-image.png',
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        view: { page: 'server', props: {
          server,
          shareUrl: `${siteUrl}/server/${encodeURIComponent(server.id)}`,
          message: (req.query.msg || '').toString(),
          vote: { remainingMs: req.user ? store.getVoteCooldown(server.id, req.user.id) : 0 },
        } },
      })
    );
  });

  // Vote for a server (Discord login required; once every 12 hours per user, counted per month)
  app.post('/server/:id/vote', (req, res) => {
    const target = `/server/${encodeURIComponent(req.params.id)}`;
    if (!req.user) {
      res.redirect(`/auth/login?next=${encodeURIComponent(target)}`);
      return;
    }
    const result = store.voteForServer(req.params.id, req.user.id);
    if (result.ok) {
      res.redirect(`${target}?msg=${encodeURIComponent('Thanks! Your vote has been counted.')}`);
    } else if (result.error === 'COOLDOWN') {
      res.redirect(`${target}?msg=${encodeURIComponent('You already voted for this server. You can vote again in 12 hours.')}`);
    } else if (result.error === 'NOT_LISTED') {
      res.redirect('/');
    } else {
      res.redirect(target);
    }
  });

  // Submit 5-Star Rating & Review (Requires Discord Login)
  app.post('/server/:id/review', (req, res) => {
    if (!req.user) {
      res.redirect('/auth/login');
      return;
    }
    const server = store.getServer(req.params.id);
    if (server?.id.startsWith('demo-')) {
      res.redirect(`/server/${encodeURIComponent(server.id)}`);
      return;
    }
    if (!server) {
      res.redirect('/');
      return;
    }

    const rating = Number(req.body.rating) || 5;
    const comment = (req.body.comment || '').toString();
    store.addReview(server.id, {
      userId: req.user.id,
      username: req.user.username,
      rating,
      comment,
    });

    res.redirect(`/server/${encodeURIComponent(server.id)}?msg=Thanks!+Your+rating+has+been+saved.`);
  });

  // Tracked Join Redirect (Real-Time Join Analytics!)
  app.get('/join/:id', (req, res) => {
    if (req.params.id.startsWith('demo-')) {
      res.redirect(`/server/${encodeURIComponent(req.params.id)}`);
      return;
    }
    const server = store.recordJoinClick(req.params.id);
    if (!server || !isSafeDiscordInvite(server.inviteUrl)) {
      res.redirect('/');
      return;
    }
    res.redirect(server.inviteUrl);
  });

  // Public JSON API
  app.get('/api/servers', (req, res) => {
    const servers = store.listServers({
      search: (req.query.q || '').toString(),
      tag: (req.query.tag || '').toString(),
      language: (req.query.lang || 'all').toString(),
      category: (req.query.category || 'all').toString(),
      sort: (req.query.sort || 'bumped').toString(),
      giveawaysOnly: req.query.giveaways === '1',
    });
    res.json({ count: servers.length, servers });
  });

  // Owner Dashboard (Lists all Discord servers the user manages — Disboard style!)
  app.get('/dashboard', async (req, res) => {
    const bot = getBotClient();
    const manageableGuilds = (req.user && req.user.guilds) || [];
    const selectedGuildId = (req.query.guild || '').toString().trim();

    const enrichedGuilds = manageableGuilds.map((g) => {
      const listed = store.getServer(g.id);
      const botInGuild = Boolean(bot && bot.guilds.cache.has(g.id));
      const iconUrl = g.icon
        ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=256`
        : null;
      return {
        ...g,
        iconUrl,
        botInGuild,
        listed,
        addBotUrl: getBotInviteUrl(g.id),
      };
    });

    const selectedGuild = enrichedGuilds.find((g) => g.id === selectedGuildId) || null;
    if (selectedGuild && selectedGuild.botInGuild) {
      const liveGuild = bot.guilds.cache.get(selectedGuild.id);
      const fetched = await liveGuild.fetch({ withCounts: true }).catch(() => liveGuild);
      selectedGuild.liveOnline =
        fetched.approximatePresenceCount ||
        Math.max(1, Math.round((fetched.approximateMemberCount || liveGuild.memberCount || 1) * 0.25));
      selectedGuild.liveMembers = fetched.approximateMemberCount || liveGuild.memberCount || 1;
    }

    const viewMode = (req.query.view || 'listed').toString();

    res.send(
      renderApp({ locale: res.locals.locale, canonical: res.locals.canonical, siteUrl,
        title: viewMode === 'add' ? 'Add New Server — DISCOORP' : 'My Servers — DISCOORP',
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        view: { page: 'dashboard', props: {
          oauthConfigured,
          guilds: enrichedGuilds,
          selectedGuild,
          viewMode,
          message: (req.query.msg || '').toString(),
        } },
      })
    );
  });

  app.post('/dashboard/delete', (req, res) => {
    if (!req.user) {
      res.redirect('/auth/login');
      return;
    }
    const id = (req.body.id || '').toString().trim();
    const allowedGuild = (req.user.guilds || []).find((g) => g.id === id);
    if (!allowedGuild) {
      res.redirect('/dashboard?msg=Permission+denied.');
      return;
    }
    store.deleteServer(id);
    res.redirect('/dashboard?msg=Server+removed+from+Discoorp.');
  });

  app.post('/dashboard/save', async (req, res) => {
    if (!req.user) {
      res.redirect('/auth/login');
      return;
    }

    const id = (req.body.id || '').toString().trim().replace(/[^a-zA-Z0-9_-]/g, '');
    const allowedGuild = (req.user.guilds || []).find((g) => g.id === id);
    if (!allowedGuild) {
      res.redirect('/dashboard?msg=You+do+not+have+permission+to+manage+that+server.');
      return;
    }

    const bot = getBotClient();
    if (!bot || !bot.guilds.cache.has(id)) {
      res.redirect(`/dashboard?guild=${encodeURIComponent(id)}&msg=Please+add+the+Discoorp+Bot+to+your+server+first!`);
      return;
    }

    const description = (req.body.description || '').toString().trim().slice(0, 1200);
    const category = (req.body.category || 'Community').toString().trim();
    const language = (req.body.language || 'English').toString().trim();
    const tags = sanitizeTags(req.body.tags);
    const giveawayText = (req.body.giveawayText || '').toString().trim().slice(0, 40);

    if (tags.length === 0) {
      res.redirect(`/dashboard?guild=${encodeURIComponent(id)}&msg=Please+add+at+least+1+valid+tag+(2-20+letters/numbers).`);
      return;
    }

    // Auto-pull live icon, member/online count & permanent invite from the Discoorp Bot
    let liveMeta = {
      name: allowedGuild.name,
      iconUrl: allowedGuild.icon
        ? `https://cdn.discordapp.com/icons/${allowedGuild.id}/${allowedGuild.icon}.png?size=256`
        : null,
      memberCount: 1,
      onlineCount: 1,
      inviteUrl: null,
    };

    const guild = bot.guilds.cache.get(id);
    if (guild) {
      const textCh = guild.channels.cache.find((c) => c.isTextBased() && c.permissionsFor(guild.members.me)?.has('CreateInstantInvite'));
      const fetchedMeta = await getLiveGuildMeta(guild, textCh).catch(() => null);
      if (fetchedMeta) liveMeta = { ...liveMeta, ...fetchedMeta };
    }

    // The bot always creates the invite; owners no longer paste their own link.
    const previous = store.getServer(id);
    const inviteUrl = liveMeta.inviteUrl || (previous && isSafeDiscordInvite(previous.inviteUrl) ? previous.inviteUrl : null);

    if (!inviteUrl || !isSafeDiscordInvite(inviteUrl)) {
      res.redirect(`/dashboard?guild=${encodeURIComponent(id)}&msg=The+Discoorp+Bot+could+not+create+an+invite.+Give+it+the+Create+Invite+permission+and+try+again.`);
      return;
    }

    const existing = store.getServer(id);
    store.upsertServer(id, {
      name: liveMeta.name,
      iconUrl: liveMeta.iconUrl,
      memberCount: liveMeta.memberCount,
      onlineCount: liveMeta.onlineCount,
      inviteUrl,
      description,
      shortDescription: description.slice(0, 140),
      category,
      language,
      tags,
      hasLiveGiveaway: Boolean(giveawayText),
      giveawayText,
      ownerId: req.user.id,
      lastBumpedAt: existing ? existing.lastBumpedAt : Date.now(),
    });

    res.redirect(`/dashboard/published/${encodeURIComponent(id)}`);
  });

  // Dedicated Published Success Showcase Page
  app.get('/dashboard/published/:id', (req, res) => {
    if (!req.user) {
      res.redirect('/auth/login');
      return;
    }
    const server = store.getServer(req.params.id);
    if (!server) {
      res.redirect('/dashboard');
      return;
    }
    const bot = getBotClient();
    const botInGuild = Boolean(bot && bot.guilds.cache.has(server.id));

    res.send(
      renderApp({ locale: res.locals.locale, canonical: res.locals.canonical, siteUrl,
        title: `${server.name} Published! — DISCOORP`,
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        view: { page: 'published', props: {
          server,
          siteUrl,
          botInGuild,
          addBotUrl: getBotInviteUrl(server.id),
        } },
      })
    );
  });

  // Discord OAuth2 Login (requests identify + guilds just like Disboard!)
  app.get('/auth/login', (req, res) => {
    if (!oauthConfigured) {
      res.redirect('/dashboard');
      return;
    }
    const next = (req.query.next || '').toString();
    if (isSafeReturnPath(next)) {
      res.cookie('discoorp_next', next, { httpOnly: true, sameSite: 'lax', maxAge: 10 * 60 * 1000 });
    }
    const redirectUri = `${siteUrl}/auth/callback`;
    const url =
      `https://discord.com/api/oauth2/authorize?client_id=${encodeURIComponent(process.env.CLIENT_ID)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=code&scope=identify%20guilds`;
    res.redirect(url);
  });

  app.get('/auth/callback', async (req, res) => {
    const code = (req.query.code || '').toString();
    if (!code || !oauthConfigured) {
      res.redirect('/dashboard');
      return;
    }

    try {
      const redirectUri = `${siteUrl}/auth/callback`;
      const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: process.env.CLIENT_ID,
          client_secret: process.env.CLIENT_SECRET,
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
        }),
      });

      const tokenData = await tokenRes.json();
      if (!tokenData.access_token) {
        res.redirect('/dashboard?msg=Discord+login+failed.+Check+CLIENT_SECRET+and+OAuth2+Redirect+URI.');
        return;
      }

      const authHeaders = { Authorization: `Bearer ${tokenData.access_token}` };
      const [userRes, guildsRes] = await Promise.all([
        fetch('https://discord.com/api/users/@me', { headers: authHeaders }),
        fetch('https://discord.com/api/users/@me/guilds', { headers: authHeaders }),
      ]);

      const userData = await userRes.json();
      const rawGuilds = await guildsRes.json();

      // Keep only servers where user is Owner or has Manage Server (0x20) / Administrator (0x8)
      const manageableGuilds = Array.isArray(rawGuilds)
        ? rawGuilds
            .filter((g) => {
              const perms = BigInt(g.permissions || '0');
              return g.owner || (perms & 0x20n) !== 0n || (perms & 0x8n) !== 0n;
            })
            .map((g) => ({ id: g.id, name: g.name, icon: g.icon }))
        : [];

      const sid = store.createSession({
        id: userData.id,
        username: userData.global_name || userData.username,
        avatar: userData.avatar,
        guilds: manageableGuilds,
      });

      res.cookie('discoorp_sid', sid, {
        httpOnly: true,
        signed: true,
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      const next = req.cookies?.discoorp_next;
      res.clearCookie('discoorp_next');
      res.redirect(isSafeReturnPath(next) ? next : '/dashboard');
    } catch (err) {
      console.error('OAuth2 callback error:', err);
      res.redirect('/dashboard?msg=Login+error.+Please+try+again.');
    }
  });

  app.get('/auth/logout', (req, res) => {
    const sid = req.signedCookies?.discoorp_sid;
    store.deleteSession(sid);
    res.clearCookie('discoorp_sid');
    res.redirect('/');
  });

  app.listen(port, () => {
    console.log(`🌐 Discoorp Web Server running at ${siteUrl} (port ${port})`);
  });

  return app;
}

if (require.main === module) {
  startWebServer();
}

module.exports = { startWebServer };
