const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', '..', 'dist');
let compiled;
function getBuild() {
  if (!compiled) {
    const manifest = JSON.parse(fs.readFileSync(path.join(distDir, 'client', '.vite', 'manifest.json'), 'utf8'));
    compiled = { entry: manifest['frontend/src/entry-client.tsx'], render: require(path.join(distDir, 'server', 'app.cjs')).render };
  }
  return compiled;
}
function escape(value = '') { return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function renderApp({ locale = 'en', title, description = 'Find Discord communities for your interests. Browse servers, discover giveaways, and make yourself at home.', user = null, botInviteUrl = '#', view }) {
  const { render, entry } = getBuild();
  // Only send the public profile to the browser. Manageable guilds stay on the server
  // except for the dashboard view, where they are needed for the listing form.
  const publicUser = user ? { id: user.id, username: user.username, avatar: user.avatar } : null;
  if (view.props && Object.hasOwn(view.props, 'user')) {
    view = { ...view, props: { ...view.props } };
    delete view.props.user;
  }
  const data = { locale, title, description, user: publicUser, botInviteUrl, view, now: Date.now() };
  const html = render(data);
  const serialized = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return `<!doctype html><html lang="${locale === 'tr' ? 'tr' : 'en'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta name="theme-color" content="#14130f"><link rel="icon" type="image/png" href="/logo.png">${(entry.css || []).map(file => `<link rel="stylesheet" href="/${escape(file)}">`).join('')}</head><body><div id="root">${html}</div><script type="application/json" id="app-data">${serialized}</script><script type="module" src="/${escape(entry.file)}"></script></body></html>`;
}

module.exports = { renderApp };
