const { escapeHtml, timeAgo } = require('./layout');
const { renderStars } = require('./home');
const { todayKey } = require('../../db/store');

function renderServerPage(server, { user = null, message = '' } = {}) {
  const initial = (server.name || 'D').trim().charAt(0).toUpperCase();
  const avatarHtml = server.iconUrl
    ? `<img src="${escapeHtml(server.iconUrl)}" alt="${escapeHtml(server.name)}" class="d-avatar" style="width:78px;height:78px;border-radius:18px;" />`
    : `<div class="d-avatar" style="width:78px;height:78px;border-radius:18px;font-size:30px;">${escapeHtml(initial)}</div>`;

  const todayJoins = (server.dailyJoins && server.dailyJoins[todayKey()]) || 0;
  const tagsHtml = (server.tags || [])
    .map((t) => `<a href="/tag/${encodeURIComponent(t)}" class="d-tag">${escapeHtml(t)}</a>`)
    .join('');

  const reviews = Array.isArray(server.reviews) ? server.reviews : [];
  const avgRating = Number(server.rating || 0);
  const reviewCount = Number(server.reviewCount || reviews.length);

  const reviewsHtml =
    reviews.length > 0
      ? reviews
          .map(
            (r) => `
          <div class="review-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
              <strong style="font-size:14px;">${escapeHtml(r.username)}</strong>
              <span class="stars-gold" style="font-size:13px;">${renderStars(r.rating)} <span style="color:var(--muted);font-size:11.5px;margin-left:5px;">${timeAgo(r.createdAt)}</span></span>
            </div>
            ${r.comment ? `<p style="color:#cfe3f0;font-size:13.5px;line-height:1.5;">${escapeHtml(r.comment)}</p>` : ''}
          </div>`
          )
          .join('')
      : `<p style="color:var(--muted);font-size:13.5px;">No reviews yet.</p>`;

  const reviewFormHtml = user
    ? `
      <form action="/server/${encodeURIComponent(server.id)}/review" method="POST" style="margin-bottom:22px;">
        <input type="hidden" name="rating" id="rating-val" value="5" />
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
          <span style="font-size:12.5px;font-weight:700;color:var(--muted);">Your Rating</span>
          <span id="rating-label" style="font-size:12px;font-weight:700;color:var(--gold);">5 / 5</span>
        </div>
        <div class="star-picker" id="star-picker">
          ${[1, 2, 3, 4, 5]
            .map(
              (n) =>
                `<button type="button" class="star-btn lit" data-n="${n}" onclick="setStar(${n})" onmouseenter="hoverStar(${n})" onmouseleave="hoverStar(0)">★</button>`
            )
            .join('')}
        </div>
        <div class="field" style="margin-bottom:12px;">
          <textarea name="comment" rows="2" maxlength="400" placeholder="Write a review..."></textarea>
        </div>
        <button type="submit" class="nav-cta-btn" style="border:none;cursor:pointer;padding:9px 20px;">Submit Review</button>
      </form>
      <script>
        let chosenStar = 5;
        function paintStars(limit) {
          document.querySelectorAll('#star-picker .star-btn').forEach(btn => {
            btn.classList.toggle('lit', Number(btn.dataset.n) <= limit);
          });
        }
        function setStar(n) {
          chosenStar = n;
          document.getElementById('rating-val').value = n;
          document.getElementById('rating-label').textContent = n + ' / 5';
          paintStars(n);
        }
        function hoverStar(n) {
          paintStars(n || chosenStar);
        }
      </script>`
    : `<div class="alert"><a href="/auth/login" style="text-decoration:underline;font-weight:700;">Login with Discord</a> to rate and review this server.</div>`;

  return `
  <section class="container">
    ${message ? `<div class="alert alert-success" style="margin-top:20px;">${escapeHtml(message)}</div>` : ''}

    <div class="srv-hero">
      <div style="display:flex;align-items:center;gap:16px;">
        ${avatarHtml}
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <h1 style="font-size:25px;font-weight:900;color:#fff;">${escapeHtml(server.name)}</h1>
            ${server.hasLiveGiveaway ? `<span class="d-tag gw">${escapeHtml(server.giveawayText || 'Live Giveaway')}</span>` : ''}
          </div>
          <div style="color:var(--muted);font-size:13.5px;margin-top:5px;display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
            <span><span class="dot-online"></span> <strong style="color:#fff;">${Number(server.onlineCount || 0).toLocaleString()}</strong> online</span>
            <span>• ${escapeHtml(server.language || 'English')}</span>
            <span>• Pushed ${timeAgo(server.lastBumpedAt)}</span>
          </div>
        </div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="/join/${encodeURIComponent(server.id)}" target="_blank" rel="noopener" class="nav-cta-btn" style="padding:11px 24px;font-size:14px;">JOIN SERVER ➔</a>
        <a href="/" class="btn btn-ghost">← Back</a>
      </div>
    </div>

    <div class="srv-grid">
      <div>
        <div class="panel" style="margin-top:0;">
          <h2 style="font-size:16px;font-weight:800;margin-bottom:10px;color:#fff;">About This Server</h2>
          <p style="color:#cfe3f0;white-space:pre-line;margin-bottom:20px;font-size:14px;line-height:1.65;">${escapeHtml(server.description || 'No description provided.')}</p>
          <div class="d-tags" style="margin-bottom:0;">
            ${tagsHtml}
          </div>
        </div>

        <div class="panel">
          <h2 style="font-size:17px;font-weight:800;margin-bottom:14px;color:#fff;">Ratings &amp; Reviews (${reviewCount})</h2>
          ${reviewFormHtml}
          ${reviewsHtml}
        </div>
      </div>

      <aside class="preview-sticky">
        <div class="panel" style="margin-top:0;">
          <h3 style="font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;color:var(--muted);margin-bottom:14px;">Server Overview</h3>
          <div class="stat-cards" style="grid-template-columns:1fr 1fr;margin:0 0 16px;">
            <div class="stat-box">
              <div class="label">Online Now</div>
              <div class="val" style="color:var(--green);">${Number(server.onlineCount || 0).toLocaleString()}</div>
            </div>
            <div class="stat-box">
              <div class="label">Members</div>
              <div class="val">${Number(server.memberCount || 0).toLocaleString()}</div>
            </div>
            <div class="stat-box">
              <div class="label">Total Joins</div>
              <div class="val" style="color:#8ee8dc;">${Number(server.totalJoins || 0).toLocaleString()}</div>
            </div>
            <div class="stat-box">
              <div class="label">Joins Today</div>
              <div class="val">+${Number(todayJoins).toLocaleString()}</div>
            </div>
          </div>

          ${
            reviewCount > 0
              ? `<div class="stat-box" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;">
                  <span class="label">Average Rating</span>
                  <span class="stars-gold" style="font-size:15px;">${renderStars(avgRating)} <strong style="color:#fff;margin-left:4px;">${avgRating}</strong></span>
                </div>`
              : ''
          }

          <button type="button" class="btn btn-ghost" style="width:100%;" onclick="navigator.clipboard.writeText(window.location.href); this.textContent='Link Copied!'; setTimeout(()=>this.textContent='Copy Server Link', 2000);">Copy Server Link</button>
        </div>
      </aside>
    </div>
  </section>`;
}

module.exports = { renderServerPage };
