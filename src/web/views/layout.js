const styles = require('./styles');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function timeAgo(ts) {
  if (!ts) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min} min ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function renderLayout({
  title = 'DISCOORP — Most Active Discord Servers',
  description = 'Discover the most active Discord servers, live giveaways, and grow your community instantly on Discoorp.',
  user = null,
  botInviteUrl = '#',
  query = '',
  language = 'all',
  body = '',
}) {
  const userHtml = user
    ? `
      <a href="/dashboard" class="nav-link-clean">Dashboard</a>
      <div class="user-menu" id="user-menu">
        <button type="button" class="nav-cta-btn" style="border:none;cursor:pointer;" onclick="document.getElementById('user-menu').classList.toggle('open')">
          ${escapeHtml(user.username)} ▾
        </button>
        <div class="user-dropdown">
          <a href="/dashboard">My Servers</a>
          <a href="/auth/logout" class="logout-item">Logout</a>
        </div>
      </div>
    `
    : `
      <a href="/dashboard?view=add" class="nav-link-clean">Add Server</a>
      <a href="/auth/login" class="nav-cta-btn">Login</a>
    `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta name="theme-color" content="#0b1623" />
  <link rel="icon" type="image/jpeg" href="/logo.jpg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap" rel="stylesheet" />
  <style>${styles}</style>
</head>
<body>
  <header class="navbar">
    <div class="container nav-inner">
      <a href="/" class="brand-wordmark" title="Discoorp Home">
        <span class="word-white">DIS</span><span class="word-accent">COORP</span>
      </a>

      <form action="/" method="GET" class="nav-search">
        ${language && language !== 'all' ? `<input type="hidden" name="lang" value="${escapeHtml(language)}" />` : ''}
        <input type="text" name="q" value="${escapeHtml(query)}" placeholder="Search servers or tags..." />
        <button type="submit" aria-label="Search">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </button>
      </form>

      <div class="nav-right">
        <a href="${escapeHtml(botInviteUrl)}" target="_blank" rel="noopener" class="nav-link-clean">Add Bot</a>
        ${userHtml}
      </div>
    </div>
  </header>

  <main style="flex:1;">
    ${body}
  </main>

  <footer>
    <div class="container footer-inner">
      <div><strong>DISCOORP</strong> — Instant Discord Server List • Live Giveaways • Real-Time Join Analytics</div>
      <div>Not affiliated with Discord Inc.</div>
    </div>
  </footer>
  <script>
    document.addEventListener('click', (e) => {
      const m = document.getElementById('user-menu');
      if (m && !e.target.closest('#user-menu')) m.classList.remove('open');
    });
  </script>
</body>
</html>`;
}

module.exports = { escapeHtml, timeAgo, renderLayout };
