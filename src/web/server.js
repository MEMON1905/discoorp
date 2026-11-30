require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const store = require('../db/store');
const { getBotClient, getLiveGuildMeta } = require('../bot/bot');
const { renderLayout } = require('./views/layout');
const { renderHomePage } = require('./views/home');
const { renderServerPage } = require('./views/serverPage');
const { renderDashboardPage } = require('./views/dashboard');
const { renderPublishedPage } = require('./views/publishedPage');

const BANNED_TAGS = new Set([
  'nsfw', 'porn', 'hentai', 'nude', 'nudes', 'xxx', 'sex', 'gore', 'cp',
  'scam', 'scammer', 'hack', 'hacking', 'ddos', 'raid', 'nuke', 'nitro-free',
]);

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

function startWebServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const siteUrl = (process.env.SITE_URL || `http://localhost:${port}`).replace(/\/+$/, '');
  const oauthConfigured = Boolean(process.env.CLIENT_ID && process.env.CLIENT_SECRET);

  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(cookieParser(process.env.SESSION_SECRET || 'discoorp-dev-secret'));

  // Serve Discoorp mascot logo (from public/logo.jpg when deployed, or local generated asset)
  app.get('/logo.jpg', (req, res) => {
    const publicLogo = path.join(__dirname, '..', '..', 'public', 'logo.jpg');
    const localAsset =
      'C:\\Users\\USER\\.gemini\\antigravity\\brain\\50a97396-3a0d-4295-beb6-a55d209beae7\\discoorp_avatar_fullbleed_1795831148410.jpg';
    if (fs.existsSync(publicLogo)) {
      return res.sendFile(publicLogo);
    }
    if (fs.existsSync(localAsset)) {
      return res.sendFile(localAsset);
    }
    return res.status(404).end();
  });

  // Serve Homepage Scenic Banner (public/banner.jpg when deployed, or local uploaded banner)
  app.get('/banner.jpg', (req, res) => {
    const publicBanner = path.join(__dirname, '..', '..', 'public', 'banner.jpg');
    const localBanner =
      'C:\\Users\\USER\\.gemini\\antigravity\\brain\\50a97396-3a0d-4295-beb6-a55d209beae7\\.user_uploaded\\media_1795832066664_c1906417.jpg';
    if (fs.existsSync(publicBanner)) {
      return res.sendFile(publicBanner);
    }
    if (fs.existsSync(localBanner)) {
      return res.sendFile(localBanner);
    }
    return res.status(404).end();
  });

  // Serve Sad Discoorp mascot (shown when bot hasn't been added to a server yet)
  app.get('/sad-logo.jpg', (req, res) => {
    const publicSad = path.join(__dirname, '..', '..', 'public', 'sad-logo.jpg');
    const localSad =
      'C:\\Users\\USER\\.gemini\\antigravity\\brain\\50a97396-3a0d-4295-beb6-a55d209beae7\\discoorp_sad_owl_mascot_v2_1795830556481.jpg';
    if (fs.existsSync(publicSad)) {
      return res.sendFile(publicSad);
    }
    if (fs.existsSync(localSad)) {
      return res.sendFile(localSad);
    }
    return res.status(404).end();
  });

  // Attach logged-in user from session cookie
  app.use((req, res, next) => {
    const sid = req.signedCookies?.discoorp_sid;
    req.user = store.getSession(sid);
    next();
  });

  // Homepage
  app.get('/', (req, res) => {
    const query = (req.query.q || '').toString().trim();
    const sort = (req.query.sort || 'bumped').toString();
    const language = (req.query.lang || 'all').toString().trim();
    const category = (req.query.category || 'all').toString().trim();
    const giveawaysOnly = req.query.giveaways === '1';

    const servers = store.listServers({ search: query, category, language, sort, giveawaysOnly });
    const popularTags = store.getPopularTags(30);
    const stats = store.getPlatformStats();

    const body = renderHomePage({
      servers,
      popularTags,
      stats,
      query,
      activeTag: '',
      category,
      language,
      sort,
      giveawaysOnly,
    });

    res.send(
      renderLayout({
        title: giveawaysOnly
          ? 'Live Giveaways — DISCOORP'
          : 'DISCOORP — Most Active Discord Servers',
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        query,
        language,
        body,
      })
    );
  });

  // SEO Tag Pages (/tag/j4j, /tag/giveaways, etc.)
  app.get('/tag/:tag', (req, res) => {
    const activeTag = req.params.tag.toLowerCase().trim();
    const sort = (req.query.sort || 'bumped').toString();
    const query = (req.query.q || '').toString().trim();
    const language = (req.query.lang || 'all').toString().trim();
    const category = (req.query.category || 'all').toString().trim();

    const servers = store.listServers({ search: query, tag: activeTag, category, language, sort });
    const popularTags = store.getPopularTags(30);
    const stats = store.getPlatformStats();

    const body = renderHomePage({
      servers,
      popularTags,
      stats,
      query,
      activeTag,
      category,
      language,
      sort,
      giveawaysOnly: false,
    });

    res.send(
      renderLayout({
        title: `Best #${activeTag} Discord Servers — DISCOORP`,
        description: `Discover and join the most active #${activeTag} Discord servers on Discoorp.`,
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        query,
        language,
        body,
      })
    );
  });

  // Individual Server Detail Page
  app.get('/server/:id', (req, res) => {
    const server = store.getServer(req.params.id);
    if (!server) {
      res.status(404).send(
        renderLayout({
          title: 'Server Not Found — DISCOORP',
          user: req.user,
          botInviteUrl: getBotInviteUrl(),
          body: '<div class="container"><div class="panel" style="text-align:center;"><h2>Server not found</h2><p style="color:var(--muted);margin:10px 0 18px;">This server may not be listed yet.</p><a href="/" class="btn btn-primary">Explore Servers</a></div></div>',
        })
      );
      return;
    }

    res.send(
      renderLayout({
        title: `${server.name} — DISCOORP`,
        description: server.shortDescription || server.description,
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        body: renderServerPage(server, {
          user: req.user,
          message: (req.query.msg || '').toString(),
        }),
      })
    );
  });

  // Submit 5-Star Rating & Review (Requires Discord Login)
  app.post('/server/:id/review', (req, res) => {
    if (!req.user) {
      res.redirect('/auth/login');
      return;
    }
    const server = store.getServer(req.params.id);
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
      renderLayout({
        title: viewMode === 'add' ? 'Add New Server — DISCOORP' : 'My Servers — DISCOORP',
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        body: renderDashboardPage({
          user: req.user,
          oauthConfigured,
          guilds: enrichedGuilds,
          selectedGuild,
          viewMode,
          message: (req.query.msg || '').toString(),
        }),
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
    let inviteUrl = (req.body.inviteUrl || '').toString().trim();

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

    if (!inviteUrl && liveMeta.inviteUrl) {
      inviteUrl = liveMeta.inviteUrl;
    }

    if (!inviteUrl || !isSafeDiscordInvite(inviteUrl)) {
      res.redirect(`/dashboard?guild=${encodeURIComponent(id)}&msg=Please+add+the+Discoorp+Bot+or+enter+a+valid+Discord+invite+link.`);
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
      renderLayout({
        title: `${server.name} Published! — DISCOORP`,
        user: req.user,
        botInviteUrl: getBotInviteUrl(),
        body: renderPublishedPage({
          server,
          siteUrl,
          botInGuild,
          addBotUrl: getBotInviteUrl(server.id),
        }),
      })
    );
  });

  // Discord OAuth2 Login (requests identify + guilds just like Disboard!)
  app.get('/auth/login', (req, res) => {
    if (!oauthConfigured) {
      res.redirect('/dashboard');
      return;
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
      res.redirect('/dashboard');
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
