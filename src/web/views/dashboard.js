const { escapeHtml } = require('./layout');
const { todayKey } = require('../../db/store');

const ALL_CATEGORIES = [
  'J4J',
  'Giveaways',
  'Community',
  'Gaming',
  'Anime & Manga',
  'Advertising',
  'Social & Chat',
  'Music',
  'Roleplay',
  'Technology & Coding',
  'Crypto & Trading',
  'Art & Design',
  'Movies & TV',
  'Education & Study',
  'Memes & Fun',
  'Minecraft',
  'Roblox',
  'Valorant & FPS',
  'FiveM & GTA',
  'Support & Bots',
  'Other',
];

const ALL_LANGUAGES = [
  'English',
  'Turkish',
  'Global / Multi-Language',
  'German',
  'Spanish',
  'French',
  'Russian',
  'Portuguese',
  'Arabic',
  'Italian',
  'Polish',
  'Dutch',
  'Japanese',
  'Korean',
  'Chinese',
  'Indonesian',
  'Hindi',
  'Other',
];

function renderCustomSelect({ id, name, options, selected, onSelectJs = '' }) {
  const optsHtml = options
    .map(
      (opt) =>
        `<div class="cselect-opt ${opt === selected ? 'selected' : ''}" data-val="${escapeHtml(opt)}" onclick="pickCustomSelect('${id}', this, ${
          onSelectJs ? `function(v){${onSelectJs}}` : 'null'
        })">${escapeHtml(opt)}</div>`
    )
    .join('');

  return `
  <div class="cselect" id="cs-${id}">
    <input type="hidden" name="${name}" id="inp-${id}" value="${escapeHtml(selected)}" />
    <button type="button" class="cselect-btn" onclick="toggleCustomSelect('${id}')">
      <span id="lbl-${id}">${escapeHtml(selected)}</span>
      <span style="color:var(--muted);font-size:11px;">▼</span>
    </button>
    <div class="cselect-menu">
      <input type="text" class="cselect-search" placeholder="Search..." oninput="filterCustomSelect('${id}', this.value)" />
      <div class="cselect-list">${optsHtml}</div>
    </div>
  </div>`;
}

function renderDashboardPage({ user, oauthConfigured, guilds = [], selectedGuild = null, viewMode = 'listed', message = '' }) {
  if (!user) {
    return `
    <section class="container">
      <div class="panel" style="max-width:560px;margin:48px auto;text-align:center;">
        <h1 style="font-size:26px;margin-bottom:10px;">Add Your Discord Server</h1>
        <p style="color:var(--muted);margin-bottom:22px;font-size:14px;">
          Sign in with Discord to select your server, add the Discoorp Bot, and publish instantly — zero review waiting!
        </p>
        ${
          oauthConfigured
            ? `<a href="/auth/login" class="nav-cta-btn" style="padding:12px 26px;font-size:14.5px;display:inline-block;">Login with Discord</a>`
            : `<div class="alert" style="text-align:left;">
                <strong>Almost ready!</strong> Add your <code>CLIENT_SECRET</code> into <code>.env</code> and add <code>http://localhost:3000/auth/callback</code> under OAuth2 Redirects.
              </div>`
        }
      </div>
    </section>`;
  }

  // Modern Studio Editor with Custom Searchable Dropdowns + Interactive Tag Input + Live Preview!
  if (selectedGuild) {
    const s = selectedGuild.listed || {};
    const todayJoins = (s.dailyJoins && s.dailyJoins[todayKey()]) || 0;
    const avatarHtml = selectedGuild.iconUrl
      ? `<img src="${escapeHtml(selectedGuild.iconUrl)}" class="d-avatar" />`
      : `<div class="d-avatar">${escapeHtml(selectedGuild.name.charAt(0).toUpperCase())}</div>`;

    const miniIconHtml = selectedGuild.iconUrl
      ? `<img src="${escapeHtml(selectedGuild.iconUrl)}" alt="" class="d-join-mini-icon" />`
      : `<span class="d-join-mini-icon">${escapeHtml(selectedGuild.name.charAt(0).toUpperCase())}</span>`;

    const selectedCat = ALL_CATEGORIES.includes(s.category) ? s.category : 'J4J';
    const selectedLang = ALL_LANGUAGES.includes(s.language) ? s.language : 'English';
    const initialTags = JSON.stringify((s.tags || []).slice(0, 5));

    // Require Discoorp Bot in the server first
    if (!selectedGuild.botInGuild) {
      return `
      <section class="container" style="padding:36px 20px 56px;">
        <div class="panel" style="max-width:580px;margin:0 auto;text-align:center;padding:34px 28px;">
          ${message ? `<div class="alert" style="text-align:left;">${escapeHtml(message)}</div>` : ''}
          <div style="display:flex;justify-content:center;margin-bottom:16px;">
            <img src="/sad-logo.jpg" alt="Discoorp Bot Waiting" style="width:152px;height:152px;border-radius:26px;object-fit:cover;box-shadow:0 12px 30px rgba(0,0,0,0.35);" />
          </div>
          <h1 style="font-size:23px;font-weight:800;margin-bottom:8px;">Discoorp Bot Isn’t in ${escapeHtml(selectedGuild.name)} Yet!</h1>
          <p style="color:var(--muted);font-size:14px;margin-bottom:24px;line-height:1.6;">
            Add the <strong>Discoorp Bot</strong> to your server to automatically sync your <strong>live online count</strong>, generate a <strong>permanent invite link</strong>, and unlock <code>/up</code> every 2 hours.
          </p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
            <a href="${escapeHtml(selectedGuild.addBotUrl)}" target="_blank" rel="noopener" class="nav-cta-btn" style="padding:11px 22px;font-size:14px;">+ Add Discoorp Bot</a>
            <a href="/dashboard?guild=${encodeURIComponent(selectedGuild.id)}" class="btn btn-ghost" style="padding:11px 18px;">I Added the Bot — Continue ➔</a>
          </div>
          <div style="margin-top:18px;">
            <a href="/dashboard" style="font-size:12.5px;color:var(--muted);">← Back to My Servers</a>
          </div>
        </div>
      </section>`;
    }

    return `
    <section class="container" style="padding-top:16px;padding-bottom:44px;">
      <div class="panel" style="margin-bottom:18px;">
        ${message ? `<div class="alert alert-success">${escapeHtml(message)}</div>` : ''}

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
          <div style="display:flex;align-items:center;gap:14px;">
            ${avatarHtml}
            <div>
              <h1 style="font-size:21px;font-weight:800;">${escapeHtml(selectedGuild.name)}</h1>
              <div style="font-size:13px;color:var(--muted);margin-top:2px;">
                ${
                  selectedGuild.botInGuild
                    ? '<span style="color:var(--green);font-weight:700;">● Discoorp Bot Connected</span> — Auto-syncs icon, online count & invite'
                    : '<span style="color:var(--gold);font-weight:700;">● Bot not in server yet</span> — Add the bot for automatic /bump & live stats'
                }
              </div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${
              !selectedGuild.botInGuild
                ? `<a href="${escapeHtml(selectedGuild.addBotUrl)}" target="_blank" rel="noopener" class="nav-cta-btn">Add Bot to Server</a>`
                : ''
            }
            ${s.id ? `<a href="/server/${encodeURIComponent(s.id)}" class="btn btn-ghost">Public Page</a>` : ''}
            <a href="/dashboard" class="btn btn-ghost">← My Servers</a>
          </div>
        </div>

        ${
          s.id
            ? `<div class="stat-cards" style="margin-bottom:0;">
                <div class="stat-box"><div class="label">Total Joins</div><div class="val" style="color:var(--green);">${s.totalJoins || 0}</div></div>
                <div class="stat-box"><div class="label">Joins Today</div><div class="val">+${todayJoins}</div></div>
                <div class="stat-box"><div class="label">Total /ups</div><div class="val">${s.bumpCount || 0}</div></div>
              </div>`
            : ''
        }
      </div>

      <div class="editor-layout">
        <div class="panel" style="margin:0;">
          <form action="/dashboard/save" method="POST" id="server-form">
            <input type="hidden" name="id" value="${escapeHtml(selectedGuild.id)}" />

            <div class="field">
              <label>Language</label>
              ${renderCustomSelect({
                id: 'lang',
                name: 'language',
                options: ALL_LANGUAGES,
                selected: selectedLang,
                onSelectJs: "document.getElementById('pv-lang').textContent = v;",
              })}
            </div>

            <div class="field">
              <label>Tags (type any tag &amp; press Enter — max 5, letters &amp; numbers only)</label>
              <input type="hidden" name="tags" id="inp-tags-hidden" value="${escapeHtml((s.tags || []).join(', '))}" />
              <div class="tag-input-box" id="tag-box" onclick="document.getElementById('tag-typer').focus()">
                <input type="text" id="tag-typer" placeholder="Type a tag and press Enter (e.g. j4j, nitro)..." />
              </div>
              <div id="tag-error" style="display:none;color:#ff8aa6;font-size:12px;font-weight:600;margin-top:4px;"></div>
            </div>

            <div class="field">
              <label>Live Giveaway Badge (optional)</label>
              <input id="inp-gw" type="text" name="giveawayText" value="${escapeHtml(s.giveawayText || '')}" placeholder="e.g., 14x Server Boost + Nitro" oninput="updatePreview()" />
            </div>

            <div class="field">
              <label>Permanent Invite Link ${selectedGuild.botInGuild ? '(optional — bot creates one automatically)' : '(required until bot is added)'}</label>
              <input type="url" name="inviteUrl" value="${escapeHtml(s.inviteUrl || '')}" placeholder="https://discord.gg/yourcode" ${selectedGuild.botInGuild ? '' : 'required'} />
            </div>

            <div class="field">
              <label>Server Description</label>
              <textarea id="inp-desc" name="description" rows="4" maxlength="1200" placeholder="Tell global members why they should join your server..." required oninput="updatePreview()">${escapeHtml(s.description || '')}</textarea>
            </div>

            <button type="submit" class="nav-cta-btn" style="padding:12px 26px;border:none;cursor:pointer;font-size:14px;width:100%;">
              ${s.id ? 'Save Changes' : 'Publish Server Instantly'}
            </button>
          </form>
        </div>

        <div class="preview-sticky">
          <div class="preview-label">Live Homepage Card Preview</div>
          <article class="d-card" style="cursor:default;">
            <div class="d-card-top">
              ${avatarHtml}
              <div class="d-head-meta">
                <div class="d-status-line">
                  <span class="dot-online"></span>
                  <span class="online-num">${Number(selectedGuild.liveOnline || s.onlineCount || 1)}</span>
                  <span><span id="pv-lang">${escapeHtml(selectedLang)}</span> • Just now</span>
                </div>
                <div class="d-name">${escapeHtml(selectedGuild.name)}</div>
              </div>
            </div>
            <div class="d-card-body">
              <div class="d-tags" id="pv-tags"></div>
              <div class="d-desc-wrap">
                <p class="d-desc" id="pv-desc">${escapeHtml(s.description || 'Your server description will appear right here as you type...')}</p>
                <div class="d-desc-fade">⌄</div>
              </div>
              <div class="d-join-wrap">
                <span class="d-join-pill">
                  <span>JOIN ➔</span>
                  ${miniIconHtml}
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>

      <script>
        // Custom searchable dark dropdown logic
        function toggleCustomSelect(id) {
          document.querySelectorAll('.cselect.open').forEach(el => {
            if (el.id !== 'cs-' + id) el.classList.remove('open');
          });
          const box = document.getElementById('cs-' + id);
          box.classList.toggle('open');
          if (box.classList.contains('open')) {
            const s = box.querySelector('.cselect-search');
            s.value = '';
            filterCustomSelect(id, '');
            s.focus();
          }
        }
        function filterCustomSelect(id, q) {
          const term = q.toLowerCase().trim();
          document.querySelectorAll('#cs-' + id + ' .cselect-opt').forEach(opt => {
            opt.style.display = opt.dataset.val.toLowerCase().includes(term) ? 'block' : 'none';
          });
        }
        function pickCustomSelect(id, el, cb) {
          const val = el.dataset.val;
          document.getElementById('inp-' + id).value = val;
          document.getElementById('lbl-' + id).textContent = val;
          document.querySelectorAll('#cs-' + id + ' .cselect-opt').forEach(o => o.classList.remove('selected'));
          el.classList.add('selected');
          document.getElementById('cs-' + id).classList.remove('open');
          if (cb) cb(val);
        }
        document.addEventListener('click', (e) => {
          if (!e.target.closest('.cselect')) {
            document.querySelectorAll('.cselect.open').forEach(el => el.classList.remove('open'));
          }
        });

        // Interactive tag chips (Enter / Comma to add, × to remove)
        let tags = ${initialTags};
        const tagBox = document.getElementById('tag-box');
        const tagTyper = document.getElementById('tag-typer');
        const tagHidden = document.getElementById('inp-tags-hidden');

        function renderTags() {
          tagBox.querySelectorAll('.tag-chip-edit').forEach(el => el.remove());
          tags.forEach((t, idx) => {
            const chip = document.createElement('span');
            chip.className = 'tag-chip-edit';
            chip.textContent = t + ' ';
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = '×';
            btn.onclick = () => { tags.splice(idx, 1); renderTags(); };
            chip.appendChild(btn);
            tagBox.insertBefore(chip, tagTyper);
          });
          tagHidden.value = tags.join(', ');
          updatePreview();
        }

        const BANNED_TAGS = ['nsfw','porn','hentai','nude','nudes','xxx','sex','gore','cp','scam','scammer','hack','hacking','ddos','raid','nuke'];
        const tagError = document.getElementById('tag-error');

        function showTagError(msg) {
          tagError.textContent = msg;
          tagError.style.display = msg ? 'block' : 'none';
        }

        function commitTag() {
          showTagError('');
          const parts = tagTyper.value.split(',').map(s => s.trim()).filter(Boolean);
          parts.forEach(rawPart => {
            const clean = rawPart
              .toLowerCase()
              .replace(/^#/, '')
              .replace(/\s+/g, '-')
              .replace(/[^a-z0-9-]/g, '')
              .replace(/-+/g, '-')
              .replace(/^-|-$/g, '');

            if (clean.length < 2 || clean.length > 20) {
              showTagError('Tags must be 2–20 English letters or numbers (no symbols).');
              return;
            }
            if (BANNED_TAGS.includes(clean)) {
              showTagError('That tag is not allowed on Discoorp.');
              return;
            }
            if (tags.length >= 5) {
              showTagError('Maximum 5 tags allowed.');
              return;
            }
            if (!tags.includes(clean)) tags.push(clean);
          });
          tagTyper.value = '';
          renderTags();
        }

        tagTyper.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            commitTag();
          } else if (e.key === 'Backspace' && !tagTyper.value && tags.length > 0) {
            tags.pop();
            renderTags();
          }
        });
        tagTyper.addEventListener('blur', commitTag);
        document.getElementById('server-form').addEventListener('submit', commitTag);

        function updatePreview() {
          const gwVal = document.getElementById('inp-gw').value.trim();
          const descVal = document.getElementById('inp-desc').value.trim();

          const tagsBox = document.getElementById('pv-tags');
          tagsBox.innerHTML = '';
          if (gwVal) {
            const gwEl = document.createElement('span');
            gwEl.className = 'd-tag gw';
            gwEl.textContent = gwVal;
            tagsBox.appendChild(gwEl);
          }
          tags.forEach(t => {
            const el = document.createElement('span');
            el.className = 'd-tag';
            el.textContent = t;
            tagsBox.appendChild(el);
          });

          document.getElementById('pv-desc').textContent = descVal || 'Your server description will appear right here as you type...';
        }
        renderTags();
      </script>
    </section>`;
  }

  // Split manageable guilds into: Listed on Discoorp vs. Not Listed Yet
  const listedGuilds = guilds.filter((g) => Boolean(g.listed));
  const unlistedGuilds = guilds.filter((g) => !g.listed);

  // View 1: "+ Add New Server" Picker (only unlisted Discord servers!)
  if (viewMode === 'add') {
    const unlistedCards = unlistedGuilds
      .map((g) => {
        const avatarHtml = g.iconUrl
          ? `<img src="${escapeHtml(g.iconUrl)}" class="d-avatar" />`
          : `<div class="d-avatar">${escapeHtml(g.name.charAt(0).toUpperCase())}</div>`;

        return `
        <div class="d-card" style="padding:16px;cursor:default;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
            ${avatarHtml}
            <div style="min-width:0;flex:1;">
              <div class="d-name">${escapeHtml(g.name)}</div>
              <div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap;">
                ${
                  g.botInGuild
                    ? '<span class="d-tag" style="background:rgba(45,212,191,0.16);color:#2dd4bf;">BOT READY</span>'
                    : '<span class="d-tag">BOT NOT ADDED</span>'
                }
              </div>
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:auto;">
            <a href="/dashboard?guild=${encodeURIComponent(g.id)}" class="nav-cta-btn" style="flex:1;text-align:center;">+ Select Server</a>
          </div>
        </div>`;
      })
      .join('');

    return `
    <section class="container" style="padding-top:20px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;">
        <div>
          <h1 style="font-size:24px;">Add a New Server</h1>
          <p style="color:var(--muted);font-size:13.5px;">Choose one of your Discord servers below to list it on Discoorp.</p>
        </div>
        <a href="/dashboard" class="btn btn-ghost">← Back to My Servers</a>
      </div>

      ${
        unlistedGuilds.length > 0
          ? `<div class="grid">${unlistedCards}</div>`
          : `<div class="panel" style="text-align:center;">
              <h3>All of your manageable servers are already listed!</h3>
              <p style="color:var(--muted);margin:6px 0 16px;font-size:13.5px;">Need to add another server? Make sure you have Owner or Manage Server permission on it.</p>
              <a href="/dashboard" class="nav-cta-btn">Go to My Servers</a>
            </div>`
      }
    </section>`;
  }

  // View 2: Main "My Servers" Dashboard (ONLY servers actually listed on Discoorp!)
  const listedCards = listedGuilds
    .map((g) => {
      const s = g.listed;
      const todayJoins = (s.dailyJoins && s.dailyJoins[todayKey()]) || 0;
      const avatarHtml = g.iconUrl
        ? `<img src="${escapeHtml(g.iconUrl)}" class="d-avatar" />`
        : `<div class="d-avatar">${escapeHtml(g.name.charAt(0).toUpperCase())}</div>`;

      return `
      <div class="d-card" style="padding:18px;cursor:default;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
          ${avatarHtml}
          <div style="min-width:0;flex:1;">
            <a href="/server/${encodeURIComponent(g.id)}" class="d-name">${escapeHtml(s.name || g.name)}</a>
            <div style="font-size:12px;color:var(--muted);margin-top:3px;">
              <span style="color:var(--green);font-weight:700;">${s.totalJoins || 0} joins</span> (+${todayJoins} today) • ${s.bumpCount || 0} /ups
            </div>
          </div>
        </div>
        <div style="display:flex;gap:8px;margin-top:auto;">
          <a href="/dashboard?guild=${encodeURIComponent(g.id)}" class="nav-cta-btn" style="flex:1;text-align:center;">Edit</a>
          <a href="/server/${encodeURIComponent(g.id)}" class="btn btn-ghost">View</a>
          <form action="/dashboard/delete" method="POST" onsubmit="return confirm('Remove this server from Discoorp?');" style="margin:0;">
            <input type="hidden" name="id" value="${escapeHtml(g.id)}" />
            <button type="submit" class="btn btn-ghost" style="color:#ff8aa6;">Remove</button>
          </form>
        </div>
      </div>`;
    })
    .join('');

  return `
  <section class="container" style="padding-top:20px;">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;">
      <div>
        <h1 style="font-size:24px;">My Servers</h1>
        <p style="color:var(--muted);font-size:13.5px;">Servers you have published on Discoorp.</p>
      </div>
      <a href="/dashboard?view=add" class="nav-cta-btn" style="padding:9px 18px;">+ Add New Server</a>
    </div>

    ${message ? `<div class="alert alert-success">${escapeHtml(message)}</div>` : ''}

    ${
      listedGuilds.length > 0
        ? `<div class="grid">${listedCards}</div>`
        : `<div class="panel" style="text-align:center;padding:38px 24px;">
            <h3 style="margin-bottom:8px;">You haven’t listed any servers yet</h3>
            <p style="color:var(--muted);margin-bottom:18px;font-size:14px;">Click below to pick one of your Discord servers and publish it in seconds!</p>
            <a href="/dashboard?view=add" class="nav-cta-btn" style="padding:10px 22px;">+ Add New Server</a>
          </div>`
    }
  </section>`;
}

module.exports = { renderDashboardPage };
