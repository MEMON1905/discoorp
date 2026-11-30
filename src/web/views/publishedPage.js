const { escapeHtml } = require('./layout');
const { renderServerCard } = require('./home');

function renderPublishedPage({ server, siteUrl, botInGuild, addBotUrl }) {
  const publicUrl = `${siteUrl}/server/${encodeURIComponent(server.id)}`;

  return `
  <section class="container" style="padding:36px 20px 56px;">
    <div class="panel" style="max-width:760px;margin:0 auto;text-align:center;padding:34px 28px;">
      <div style="width:58px;height:58px;border-radius:50%;background:rgba(45,212,191,0.16);border:2px solid #2dd4bf;color:#2dd4bf;display:grid;place-items:center;font-size:26px;font-weight:900;margin:0 auto 14px;">
        ✓
      </div>
      <h1 style="font-size:26px;font-weight:800;margin-bottom:6px;">Your Server is Live on Discoorp!</h1>
      <p style="color:var(--muted);font-size:14px;max-width:500px;margin:0 auto 26px;">
        <strong>${escapeHtml(server.name)}</strong> has been published instantly. Share your page or run <code>/up</code> in Discord every 2 hours to stay #1!
      </p>

      <div style="max-width:360px;margin:0 auto 26px;text-align:left;">
        ${renderServerCard(server)}
      </div>

      <div style="max-width:500px;margin:0 auto 22px;display:flex;gap:8px;background:#0b1623;border:1px solid var(--border);border-radius:10px;padding:6px 8px;align-items:center;">
        <input id="share-url" type="text" readonly value="${escapeHtml(publicUrl)}" style="flex:1;background:transparent;border:none;outline:none;color:#cfe6f2;font-size:13px;padding:4px 6px;" />
        <button type="button" class="nav-cta-btn" style="border:none;cursor:pointer;padding:7px 14px;font-size:12.5px;" onclick="navigator.clipboard.writeText(document.getElementById('share-url').value); this.textContent='Copied!'; setTimeout(()=>this.textContent='Copy Link', 2000);">Copy Link</button>
      </div>

      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
        <a href="/server/${encodeURIComponent(server.id)}" class="nav-cta-btn" style="padding:10px 20px;">View Public Page</a>
        <a href="/" class="btn btn-ghost">Go to Homepage</a>
        <a href="/dashboard?guild=${encodeURIComponent(server.id)}" class="btn btn-ghost">Edit Listing</a>
        ${
          !botInGuild
            ? `<a href="${escapeHtml(addBotUrl)}" target="_blank" rel="noopener" class="btn btn-ghost" style="border-color:rgba(45,212,191,0.45);color:#2dd4bf;">+ Add Bump Bot</a>`
            : ''
        }
      </div>
    </div>
  </section>`;
}

module.exports = { renderPublishedPage };
