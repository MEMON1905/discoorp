const { escapeHtml, timeAgo } = require('./layout');

function renderStars(avgRating = 0) {
  const full = Math.round(Math.max(0, Math.min(5, Number(avgRating) || 0)));
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function renderServerCard(server) {
  const initial = (server.name || 'D').trim().charAt(0).toUpperCase();
  const avatarHtml = server.iconUrl
    ? `<img src="${escapeHtml(server.iconUrl)}" alt="${escapeHtml(server.name)}" class="d-avatar" />`
    : `<div class="d-avatar">${escapeHtml(initial)}</div>`;

  const miniIconHtml = server.iconUrl
    ? `<img src="${escapeHtml(server.iconUrl)}" alt="" class="d-join-mini-icon" />`
    : `<span class="d-join-mini-icon">${escapeHtml(initial)}</span>`;

  const ratingCount = Number(server.reviewCount || 0);
  const avgRating = Number(server.rating || 0);
  const starsHtml =
    ratingCount > 0
      ? `<span class="stars-gold" title="${avgRating}/5">${renderStars(avgRating)}</span><span class="stars-count">${ratingCount}</span>`
      : '';

  const tagsHtml = (server.tags || [])
    .slice(0, 5)
    .map((t) => `<a href="/tag/${encodeURIComponent(t)}" class="d-tag">${escapeHtml(t)}</a>`)
    .join('');

  const serverHref = `/server/${encodeURIComponent(server.id)}`;

  return `
  <div class="card-wrap">
    <div class="card-stars-row">${starsHtml}</div>
    <article class="d-card" onclick="if(!event.target.closest('a')) window.location.href='${serverHref}'">
      <div class="d-card-top">
        ${avatarHtml}
        <div class="d-head-meta">
          <div class="d-status-line">
            <span class="dot-online"></span>
            <span class="online-num">${Number(server.onlineCount || 0).toLocaleString()}</span>
            <span>${escapeHtml(server.language || 'English')} • ${timeAgo(server.lastBumpedAt)}</span>
          </div>
          <a href="/server/${encodeURIComponent(server.id)}" class="d-name">${escapeHtml(server.name)}</a>
        </div>
      </div>

      <div class="d-card-body">
        <div class="d-tags">
          ${server.hasLiveGiveaway ? `<span class="d-tag gw">🎉 ${escapeHtml(server.giveawayText || 'GIVEAWAY')}</span>` : ''}
          ${tagsHtml}
        </div>

        <a href="/server/${encodeURIComponent(server.id)}" class="d-desc-wrap">
          <p class="d-desc">${escapeHtml(server.description || server.shortDescription || 'No description provided.')}</p>
          <div class="d-desc-fade">⌄</div>
        </a>

        <div class="d-join-wrap">
          <a href="/join/${encodeURIComponent(server.id)}" target="_blank" rel="noopener" class="d-join-pill">
            <span>JOIN ➔</span>
            ${miniIconHtml}
          </a>
        </div>
      </div>
    </article>
  </div>`;
}

function renderHomePage({ servers, popularTags, stats, query, activeTag, category, language, sort, giveawaysOnly }) {
  // Rich 40-tag global directory cloud
  const allCloudTags = [
    'j4j', 'join4join', 'giveaways', 'nitro', 'boost', 'advertising', 'partner', 'community',
    'gaming', 'chat', 'social', 'chill', 'anime', 'manga', 'owo', 'roblox',
    'minecraft', 'valorant', 'lol', 'cs2', 'fivem', 'fortnite', 'gta', 'music',
    'roleplay', 'memes', 'art', 'coding', 'crypto', 'trading', 'study', 'movies',
    'friends', 'voice', 'events', 'emotes', 'turkish', 'english', 'german', 'spanish',
  ];

  const countMap = new Map(popularTags.map((t) => [t.tag.toLowerCase(), t.count]));
  const langQuery = language && language !== 'all' ? `?lang=${encodeURIComponent(language)}` : '';

  const cloudHtml = allCloudTags
    .map((tag) => {
      const count = countMap.get(tag);
      return `<a href="/tag/${encodeURIComponent(tag)}${langQuery}" class="cloud-tag ${
        activeTag === tag ? 'active' : ''
      }">${escapeHtml(tag)}${count ? `<span>${count}</span>` : ''}</a>`;
    })
    .join('');

  const cardsHtml =
    servers.length > 0
      ? `<div class="grid">${servers.map(renderServerCard).join('')}</div>`
      : `<div class="panel" style="text-align:center;">
          <h3 style="margin-bottom:8px;">No servers found</h3>
          <p style="color:var(--muted);margin-bottom:16px;font-size:13.5px;">Be the first to list your server for this filter with instant approval!</p>
          <a href="/dashboard" class="btn btn-primary">+ Add Server</a>
        </div>`;

  const headingText = activeTag
    ? `#${activeTag.toUpperCase()} DISCORD SERVERS`
    : giveawaysOnly
      ? '🎉 LIVE GIVEAWAY DISCORD SERVERS'
      : 'MOST ACTIVE DISCORD SERVERS';

  const buildUrl = (overrides = {}) => {
    const params = new URLSearchParams();
    const nextQ = overrides.q !== undefined ? overrides.q : query;
    const nextLang = overrides.lang !== undefined ? overrides.lang : language;
    const nextSort = overrides.sort !== undefined ? overrides.sort : sort;
    const nextGw = overrides.giveaways !== undefined ? overrides.giveaways : giveawaysOnly;

    if (nextQ) params.set('q', nextQ);
    if (nextLang && nextLang !== 'all') params.set('lang', nextLang);
    if (nextSort && nextSort !== 'bumped') params.set('sort', nextSort);
    if (nextGw) params.set('giveaways', '1');

    const base = activeTag ? `/tag/${encodeURIComponent(activeTag)}` : '/';
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  };

  return `
  <section class="spotlight-band">
    <div class="container">
      <div class="hero-banner">
        <div class="hero-banner-text">
          <h2>Discover &amp; Grow Discord Servers</h2>
          <p>Instant server approval • Auto 2h /up reminders • Live giveaways &amp; real-time join analytics.</p>
        </div>
        <div class="spotlight-actions">
          <a href="/dashboard?view=add" class="nav-cta-btn" style="padding:10px 24px;font-size:14px;">+ List Your Server</a>
        </div>
      </div>

      <div class="tag-cloud" style="max-width:100%;">
        <a href="/?giveaways=1${language && language !== 'all' ? `&lang=${encodeURIComponent(language)}` : ''}" class="cloud-tag gw-tag ${
          giveawaysOnly ? 'active' : ''
        }">LIVE GIVEAWAYS<span>${stats.liveGiveaways}</span></a>
        ${cloudHtml}
      </div>
    </div>
  </section>

  <section class="container">
    <div class="section-head">
      <h1>${escapeHtml(headingText)}</h1>
      <div class="section-actions">
        <div class="user-menu" id="lang-filter-menu">
          <button type="button" class="outline-pill-btn ${language && language !== 'all' ? 'active' : ''}" style="cursor:pointer;" onclick="document.getElementById('lang-filter-menu').classList.toggle('open')">
            ${language && language !== 'all' ? escapeHtml(language) : 'Language'} ▾
          </button>
          <div class="user-dropdown" style="min-width:170px;max-height:260px;overflow-y:auto;">
            ${[
              { val: 'all', label: 'All Languages' },
              { val: 'English', label: 'English' },
              { val: 'Turkish', label: 'Turkish' },
              { val: 'Global / Multi-Language', label: 'Global / Multi' },
              { val: 'German', label: 'German' },
              { val: 'Spanish', label: 'Spanish' },
              { val: 'French', label: 'French' },
              { val: 'Russian', label: 'Russian' },
              { val: 'Portuguese', label: 'Portuguese' },
              { val: 'Arabic', label: 'Arabic' },
              { val: 'Other', label: 'Other' },
            ]
              .map(
                (l) =>
                  `<a href="${buildUrl({ lang: l.val })}" style="${
                    (language || 'all').toLowerCase() === l.val.toLowerCase() ? 'color:#2dd4bf;font-weight:800;' : ''
                  }">${l.label}</a>`
              )
              .join('')}
          </div>
        </div>
        <a href="${buildUrl({ sort: 'bumped' })}" class="outline-pill-btn ${sort === 'bumped' ? 'active' : ''}">Recent /up</a>
        <a href="${buildUrl({ sort: 'joins' })}" class="outline-pill-btn ${sort === 'joins' ? 'active' : ''}">Most Joined</a>
        <a href="${buildUrl({ sort: 'rated' })}" class="outline-pill-btn ${sort === 'rated' ? 'active' : ''}">★ Top Rated</a>
        <a href="${buildUrl({ sort: 'members' })}" class="outline-pill-btn ${sort === 'members' ? 'active' : ''}">Largest</a>
        <a href="/" class="outline-pill-btn">All Servers</a>
      </div>
    </div>
    <script>
      document.addEventListener('click', (e) => {
        const lf = document.getElementById('lang-filter-menu');
        if (lf && !e.target.closest('#lang-filter-menu')) lf.classList.remove('open');
      });
    </script>

    ${cardsHtml}

    <div class="grow-panel">
      <div class="grow-head">
        <div>
          <div class="grow-eyebrow">BUILT FOR SERVER GROWTH</div>
          <h2>Get Your Community Listed in 30 Seconds</h2>
        </div>
        <a href="/dashboard?view=add" class="nav-cta-btn" style="padding:10px 20px;">List Your Server Free ➔</a>
      </div>

      <div class="grow-cols">
        <div class="grow-item">
          <div class="grow-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
          </div>
          <div>
            <h3>Instant Publishing</h3>
            <p>Connect the Discoorp bot, customize your tags &amp; description, and go live immediately — no waiting weeks.</p>
          </div>
        </div>

        <div class="grow-item">
          <div class="grow-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
          </div>
          <div>
            <h3>Smart /up System</h3>
            <p>Run <code>/up</code> every 2 hours to jump back to #1 — with built-in automatic channel reminders.</p>
          </div>
        </div>

        <div class="grow-item">
          <div class="grow-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
          </div>
          <div>
            <h3>Real-Time Join Analytics</h3>
            <p>See exactly how many members clicked Join today and all-time right on your dashboard or via <code>/stats</code>.</p>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

module.exports = { renderHomePage, renderServerCard, renderStars };
