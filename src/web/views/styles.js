module.exports = `
:root {
  --top-bg: #0b1623;
  --body-bg: #132235;
  --card-top: #0d1a29;
  --card-body: #182a40;
  --card-pill: #0a1420;
  --border: rgba(148, 210, 225, 0.11);
  --text: #eef6fa;
  --muted: #8ea9be;
  --green: #2dd4bf;
  --gold: #f5c542;
  --blurple: #14b8a6;
  --pink: #f472b6;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--body-bg);
  color: var(--text);
  line-height: 1.45;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; text-decoration: none; }

.container {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Top Dark-Navy Navbar */
.navbar {
  background: var(--top-bg);
  position: sticky;
  top: 0;
  z-index: 50;
}
.nav-inner {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.brand-wordmark {
  display: inline-flex;
  align-items: center;
  font-size: 22px;
  font-weight: 900;
  letter-spacing: 1px;
  line-height: 1;
}
.brand-wordmark .word-white { color: #ffffff; }
.brand-wordmark .word-accent { color: #2dd4bf; }

.nav-link-clean {
  font-size: 13.5px;
  font-weight: 600;
  color: #b7cede;
  padding: 6px 10px;
  border-radius: 8px;
  transition: color 0.15s ease, background 0.15s ease;
}
.nav-link-clean:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.06);
}
.nav-cta-btn {
  font-size: 13px;
  font-weight: 700;
  color: #07131d;
  background: #2dd4bf;
  padding: 7px 15px;
  border-radius: 999px;
  transition: background 0.15s ease, transform 0.15s ease;
}
.nav-cta-btn:hover {
  background: #5eead4;
  transform: translateY(-1px);
}
.user-menu { position: relative; }
.user-dropdown {
  display: none;
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  min-width: 150px;
  background: #0b1623;
  border: 1px solid rgba(45, 212, 191, 0.3);
  border-radius: 10px;
  padding: 5px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.5);
  z-index: 80;
}
.user-menu.open .user-dropdown { display: flex; flex-direction: column; }
.user-dropdown a {
  padding: 8px 12px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 600;
  color: #d6eaf5;
}
.user-dropdown a:hover { background: rgba(45, 212, 191, 0.14); color: #fff; }
.user-dropdown a.logout-item { color: #ff8aa6; }
.user-dropdown a.logout-item:hover { background: rgba(255, 138, 166, 0.14); color: #ffb3c6; }

/* Centered Pill Search Bar */
.nav-search {
  flex: 1;
  max-width: 380px;
  display: flex;
  align-items: center;
  background: #172a40;
  border-radius: 999px;
  padding: 4px 14px;
  border: 1px solid rgba(45, 212, 191, 0.14);
}
.nav-search:focus-within { border-color: rgba(255, 255, 255, 0.22); }
.nav-search input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-size: 13.5px;
  padding: 5px 6px;
}
.nav-search input::placeholder { color: #9ea6bc; }
.nav-search button {
  background: transparent;
  border: none;
  color: #cfd5e6;
  cursor: pointer;
  font-size: 15px;
  padding: 4px;
}
.nav-search button:hover { color: #fff; }

.nav-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.nav-icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: #cfd5e6;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  transition: 0.15s ease;
}
.nav-icon-btn:hover { background: rgba(255, 255, 255, 0.14); color: #fff; }
.nav-avatar-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #3b4256;
  display: grid;
  place-items: center;
  font-size: 15px;
  color: #fff;
}
.nav-avatar-btn:hover { background: var(--blurple); }

.lang-select {
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #e2e6f0;
  font-size: 12.5px;
  font-weight: 700;
  padding: 6px 10px;
  border-radius: 999px;
  outline: none;
  cursor: pointer;
}
.lang-select option {
  background: #1c202c;
  color: #fff;
}
.filter-select {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #e2e6f0;
  font-size: 12px;
  font-weight: 700;
  padding: 7px 12px;
  border-radius: 999px;
  outline: none;
  cursor: pointer;
}
.filter-select option {
  background: #1c202c;
  color: #fff;
}
.review-item {
  background: #0d1a29;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 15px 16px;
  margin-bottom: 10px;
}

/* Modern Server Detail Page */
.srv-hero {
  background: linear-gradient(135deg, rgba(20, 184, 166, 0.16), rgba(11, 22, 35, 0.95) 60%);
  border: 1px solid rgba(45, 212, 191, 0.22);
  border-radius: 18px;
  padding: 26px 28px;
  margin: 24px 0 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}
.srv-grid {
  display: grid;
  grid-template-columns: 1.65fr 1fr;
  gap: 20px;
  align-items: start;
  margin-bottom: 52px;
}
@media (max-width: 880px) { .srv-grid { grid-template-columns: 1fr; } }

/* Interactive Clickable Star Picker */
.star-picker {
  display: inline-flex;
  gap: 6px;
  margin-bottom: 12px;
}
.star-btn {
  background: transparent;
  border: none;
  font-size: 26px;
  line-height: 1;
  color: #3a4f66;
  cursor: pointer;
  padding: 2px;
  transition: transform 0.12s ease, color 0.12s ease;
}
.star-btn:hover { transform: scale(1.15); }
.star-btn.lit { color: var(--gold); }

/* Studio Dashboard Editor: Pill Selectors + Live Preview */
.editor-layout {
  display: grid;
  grid-template-columns: 1.45fr 1fr;
  gap: 22px;
  align-items: start;
}
@media (max-width: 920px) { .editor-layout { grid-template-columns: 1fr; } }

/* Custom Searchable Dark Dropdown (No Ugly OS Select!) */
.cselect {
  position: relative;
}
.cselect-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #0d1a29;
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 10px 13px;
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.15s ease;
}
.cselect-btn:hover, .cselect.open .cselect-btn {
  border-color: #2dd4bf;
}
.cselect-menu {
  display: none;
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: #0b1623;
  border: 1px solid rgba(45, 212, 191, 0.35);
  border-radius: 10px;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.55);
  z-index: 60;
  overflow: hidden;
}
.cselect.open .cselect-menu { display: block; }
.cselect-search {
  width: 100%;
  background: #102033;
  border: none;
  border-bottom: 1px solid var(--border);
  padding: 9px 12px;
  color: #fff;
  font-size: 13px;
  outline: none;
}
.cselect-list {
  max-height: 210px;
  overflow-y: auto;
  padding: 4px;
}
.cselect-opt {
  padding: 8px 11px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #cfe3f0;
  cursor: pointer;
}
.cselect-opt:hover {
  background: rgba(45, 212, 191, 0.14);
  color: #fff;
}
.cselect-opt.selected {
  background: #2dd4bf;
  color: #07131d;
}

/* Interactive Tag Chip Input */
.tag-input-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  background: #0d1a29;
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 7px 10px;
  min-height: 44px;
}
.tag-input-box:focus-within { border-color: #2dd4bf; }
.tag-input-box input {
  flex: 1;
  min-width: 120px;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-size: 13.5px;
  padding: 3px 4px;
}
.tag-chip-edit {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(45, 212, 191, 0.16);
  color: #8ef0e3;
  border: 1px solid rgba(45, 212, 191, 0.35);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  padding: 3px 9px;
  border-radius: 6px;
}
.tag-chip-edit button {
  background: transparent;
  border: none;
  color: #fff;
  cursor: pointer;
  font-size: 13px;
  line-height: 1;
}

.editor-section-title {
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.7px;
  color: #2dd4bf;
  margin: 18px 0 10px;
}
.editor-section-title:first-child { margin-top: 0; }

.preview-sticky {
  position: sticky;
  top: 82px;
}
.preview-label {
  font-size: 11.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--muted);
  margin-bottom: 10px;
}

/* Scenic Homepage Hero Banner */
.spotlight-band {
  background: var(--top-bg);
  padding: 18px 0 22px;
}
.hero-banner {
  position: relative;
  border-radius: 18px;
  overflow: hidden;
  min-height: 230px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  text-align: center;
  gap: 14px;
  padding: 28px 24px;
  margin-bottom: 22px;
  background-image: linear-gradient(to top, rgba(11, 22, 35, 0.86) 0%, rgba(11, 22, 35, 0.22) 55%, rgba(11, 22, 35, 0.04) 100%),
                    url('/banner.jpg');
  background-size: cover;
  background-position: center 42%;
  border: 1px solid rgba(148, 210, 225, 0.2);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.38);
}
.hero-banner-text h2 {
  font-size: clamp(22px, 3vw, 28px);
  font-weight: 900;
  color: #fff;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.55);
  margin-bottom: 4px;
}
.hero-banner-text p {
  font-size: 14px;
  font-weight: 600;
  color: #e4f2f9;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.65);
}
.spotlight-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

/* Sleek Unified Growth Showcase Panel */
.grow-panel {
  background: linear-gradient(135deg, rgba(13, 26, 41, 0.95), rgba(20, 38, 58, 0.92));
  border: 1px solid rgba(45, 212, 191, 0.18);
  border-radius: 18px;
  padding: 32px 34px;
  margin: 14px 0 56px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
}
.grow-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-bottom: 24px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--border);
}
.grow-eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: #2dd4bf;
  margin-bottom: 4px;
}
.grow-head h2 {
  font-size: 21px;
  font-weight: 800;
  color: #fff;
}
.grow-cols {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
}
@media (max-width: 820px) { .grow-cols { grid-template-columns: 1fr; gap: 20px; } }
.grow-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}
.grow-icon {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: rgba(45, 212, 191, 0.12);
  border: 1px solid rgba(45, 212, 191, 0.25);
  color: #2dd4bf;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.grow-item h3 {
  font-size: 14.5px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 4px;
}
.grow-item p {
  font-size: 13px;
  color: var(--muted);
  line-height: 1.5;
}
.grow-item code {
  color: #2dd4bf;
  background: rgba(45, 212, 191, 0.1);
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 12px;
}

/* Dense Uppercase Tag Cloud Band (Exact Screenshot Style) */
.tag-cloud-band {
  background: var(--top-bg);
  padding: 6px 0 26px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}
.tag-cloud {
  max-width: 780px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 9px 14px;
}
.cloud-tag {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.3px;
  text-transform: uppercase;
  color: #eef1f8;
  transition: color 0.14s ease;
}
.cloud-tag span {
  font-weight: 600;
  color: #7c859e;
  margin-left: 3px;
  font-size: 11px;
}
.cloud-tag:hover, .cloud-tag.active { color: #2dd4bf; }
.cloud-tag.gw-tag { color: #ff85c0; }

/* Section Header */
.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 30px 0 22px;
}
.section-head h1 {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  color: #fff;
}
.section-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.outline-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
  text-transform: uppercase;
  color: #e2e6f0;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.16);
  transition: 0.15s ease;
}
.outline-pill-btn:hover, .outline-pill-btn.active {
  background: var(--blurple);
  border-color: var(--blurple);
  color: #fff;
}

/* 3-Column Exact Card Grid */
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 26px 20px;
  margin-bottom: 52px;
}
@media (max-width: 1000px) { .grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 650px) { .grid { grid-template-columns: 1fr; } }

.card-wrap {
  display: flex;
  flex-direction: column;
}
/* Floating 5-Star Rating Above Top-Right of Card */
.card-stars-row {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding-right: 10px;
  margin-bottom: 4px;
  font-size: 13px;
}
.stars-gold { color: var(--gold); letter-spacing: 1px; }
.stars-count { font-size: 11.5px; color: var(--muted); font-weight: 600; }

.d-card {
  background: var(--card-body);
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  flex: 1;
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(10, 12, 18, 0.25);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}
.d-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 30px rgba(10, 12, 18, 0.36);
}

/* Card Dark Top Header */
.d-card-top {
  background: var(--card-top);
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.d-avatar {
  width: 58px;
  height: 58px;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--blurple), #8a5cf6);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 22px;
  object-fit: cover;
  flex-shrink: 0;
}
.d-head-meta { min-width: 0; flex: 1; }
.d-status-line {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 3px;
}
.dot-online {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--green);
  display: inline-block;
}
.online-num { color: #fff; font-weight: 700; }
.d-name {
  display: block;
  font-size: 15.5px;
  font-weight: 800;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.d-name:hover { color: #8da4ff; }

/* Card Body: Uppercase Tag Pills + Faded Description + Centered JOIN Pill */
.d-card-body {
  padding: 12px 14px 16px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.d-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}
.d-tag {
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  color: #cfe6f2;
  background: #0f1e30;
  padding: 4px 8px;
  border-radius: 5px;
}
.d-tag:hover { background: var(--blurple); color: #07131d; }
.d-tag.gw { background: rgba(235, 69, 158, 0.22); color: #ff8cc8; }

.d-desc-wrap {
  position: relative;
  margin-bottom: 14px;
  flex: 1;
}
.d-desc {
  font-size: 12.8px;
  color: #b7bfd4;
  line-height: 1.5;
  max-height: 76px;
  overflow: hidden;
  white-space: pre-line;
}
.d-desc-fade {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 30px;
  background: linear-gradient(transparent, var(--card-body));
  display: flex;
  align-items: flex-end;
  justify-content: center;
  color: #cfd5e6;
  font-size: 12px;
  pointer-events: none;
}

/* Centered Dark Pill JOIN Button (Exact Screenshot Match) */
.d-join-wrap {
  display: flex;
  justify-content: center;
  margin-top: auto;
}
.d-join-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--card-pill);
  color: #fff;
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  padding: 8px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: 0.16s ease;
}
.d-join-pill:hover {
  background: var(--blurple);
  border-color: var(--blurple);
  transform: scale(1.03);
}
.d-join-mini-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  display: grid;
  place-items: center;
  font-size: 10px;
  font-weight: 800;
  object-fit: cover;
}

/* Buttons & Panels (Detail + Dashboard) */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 16px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 13.5px;
  border: 1px solid transparent;
  cursor: pointer;
}
.btn-primary, .btn-green { background: var(--blurple); color: #fff; }
.btn-primary:hover, .btn-green:hover { background: #4752c4; }
.btn-blurple { background: var(--blurple); color: #fff; }
.btn-ghost { background: #1c202c; color: #e2e6f0; border-color: var(--border); }
.btn-ghost:hover { background: #232837; }

.panel {
  background: var(--card-body);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 24px;
  margin: 24px 0;
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 12px;
}
.field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
.field label { font-size: 12.5px; font-weight: 600; color: var(--muted); }
.field input, .field textarea, .field select {
  background: #1a1e28;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 12px;
  color: #fff;
  font-size: 13.5px;
  font-family: inherit;
  outline: none;
}
.field input:focus, .field textarea:focus, .field select:focus { border-color: var(--blurple); }

.stat-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
  margin: 16px 0 20px;
}
.stat-box {
  background: #1a1e28;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px;
}
.stat-box .label { font-size: 11.5px; color: var(--muted); }
.stat-box .val { font-size: 21px; font-weight: 800; margin-top: 2px; color: #fff; }

.alert {
  padding: 12px 14px;
  border-radius: 8px;
  font-size: 13px;
  margin-bottom: 14px;
  background: rgba(88, 101, 242, 0.16);
  border: 1px solid rgba(88, 101, 242, 0.4);
  color: #dce0ff;
}
.alert-success {
  background: rgba(61, 214, 140, 0.14);
  border-color: rgba(61, 214, 140, 0.4);
  color: #b7f5d5;
}

footer {
  margin-top: auto;
  background: var(--top-bg);
  border-top: 1px solid var(--border);
  padding: 20px 0;
  color: var(--muted);
  font-size: 12.5px;
}
.footer-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
}
`;
