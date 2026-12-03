const { test } = require('node:test');
const assert = require('node:assert/strict');
const { renderApp } = require('../src/web/app-shell');
const { fixture, server } = require('../scripts/ui-fixtures.cjs');

test('every authenticated screen renders without Discord or database access', () => {
  for (const name of ['editor', 'managed', 'picker', 'connect', 'review', 'published']) {
    const html = renderApp(fixture(name));
    assert.match(html, /id="root"/);
    assert.match(html, /id="app-data"/);
    assert.match(html, /<h1/);
  }
});

test('editor and review preserve backend form contracts', () => {
  const editor = renderApp(fixture('editor'));
  assert.match(editor, /action="\/dashboard\/save"/);
  for (const name of ['id', 'tags', 'description', 'giveawayText', 'language', 'category']) {
    assert(editor.includes(`name="${name}"`), `Missing field: ${name}`);
  }
  assert(!editor.includes('name="inviteUrl"'), 'The bot creates the invite, so the form has no invite field');
  const review = renderApp(fixture('review'));
  assert.match(review, /name="rating"/);
  assert.match(review, /name="comment"/);
  assert(review.includes(`/server/${server.id}/review`));
});

test('HTML and bootstrap data cannot break out of their containers', () => {
  const page = fixture('review');
  page.view.props.server = { ...server, name: '</script><script>alert(1)</script>' };
  page.user = { ...page.user, guilds: [{ id: 'private-guild' }], access_token: 'private-access-token' };
  const html = renderApp(page);
  assert(!html.includes('<script>alert(1)</script>'));
  assert(html.includes('\\u003c/script>'));
  assert(!html.includes('private-guild'));
  assert(!html.includes('private-access-token'));
});

function discoveryPage(overrides = {}) {
  return {
    title: 'Directory regression checks',
    view: { page: 'home', props: {
      servers: [server], popularTags: [],
      stats: { totalServers: 1, totalMembers: 120, totalJoins: 0, liveGiveaways: 0 },
      query: 'late night', activeTag: 'gaming', language: 'English', category: 'Community',
      sort: 'rated', giveawaysOnly: true, ...overrides,
    } },
  };
}

test('search and tag navigation retain the complete browse state', () => {
  const html = renderApp(discoveryPage());
  assert.match(html, /action="\/tag\/gaming#directory"/);
  assert.match(html, /name="sort" value="rated"/);
  const musicLinks = [...html.matchAll(/href="([^\"]*\/tag\/music[^\"]*)"/g)];
  assert(musicLinks.length > 0);
  for (const [, href] of musicLinks) {
    const url = new URL(href.replaceAll('&amp;', '&'), 'http://localhost');
    assert.equal(url.searchParams.get('q'), 'late night');
    assert.equal(url.searchParams.get('sort'), 'rated');
    assert.equal(url.searchParams.get('lang'), 'English');
    assert.equal(url.searchParams.get('category'), 'Community');
    assert.equal(url.searchParams.get('giveaways'), '1');
    assert.equal(url.hash, '#directory');
  }
});

test('sample communities are identified before their claims and cannot invite or review', () => {
  const sample = { ...server, id: 'demo-regression', hasLiveGiveaway: true, giveawayText: 'Example prize' };
  const home = renderApp(discoveryPage({ servers: [sample] }));
  assert(home.indexOf('Sample community') < home.indexOf('Sample giveaway:'));
  assert.match(home, /Preview listing/);
  assert(!home.includes('href="/join/demo-regression"'));
  const page = fixture('review');
  page.view.props.server = sample;
  const profile = renderApp(page);
  assert.match(profile, /Joining and reviewing are unavailable/);
  assert(!profile.includes('href="/join/demo-regression"'));
  assert(!profile.includes('name="rating"'));
});

test('standalone previews use an H2 after the page H1', () => {
  for (const name of ['editor', 'published']) {
    const html = renderApp(fixture(name));
    assert.match(html, /<h2[^>]*>(?:<a[^>]*>)?The After Hours Club/);
  }
});

test('real server cards open their detail page, and a bare listing still renders it', () => {
  const real = { id: '1234567890', name: 'Real Guild', tags: [], memberCount: 42 };
  const home = renderApp(discoveryPage({ servers: [real] }));
  assert.match(home, /class="server-card-overlay" href="\/server\/1234567890"/);
  assert.match(home, /href="\/join\/1234567890"/);
  const detail = renderApp({ title: 'Real Guild', view: { page: 'server', props: { server: real, message: '' } } });
  assert.match(detail, /<h1[^>]*>Real Guild/);
  assert.match(detail, /href="\/join\/1234567890"/);
});

test('the vote button posts for signed-in users, asks guests to sign in and shows the wait on cooldown', () => {
  const real = { ...server, id: '123456789012345678', monthlyVotes: 7 };
  const page = fixture('review');
  page.view.props.server = real;
  page.view.props.vote = { remainingMs: 0 };
  const open = renderApp(page);
  assert(open.includes(`action="/server/${real.id}/vote"`));

  page.view.props.vote = { remainingMs: 3 * 60 * 60 * 1000 + 5 * 60 * 1000 };
  const waiting = renderApp({ ...page, locale: 'tr' });
  assert(!waiting.includes(`/server/${real.id}/vote`));
  assert.match(waiting, /3 sa 5 dk sonra tekrar/);

  const guest = renderApp({ ...page, user: null });
  assert(guest.includes(`/auth/login?next=${encodeURIComponent(`/server/${real.id}`)}`));

  page.view.props.server = { ...server, id: 'demo-vote' };
  const sample = renderApp({ ...page, user: page.user });
  assert(!sample.includes('/server/demo-vote/vote'));
});

test('server page share menu links to the server page, not a blank target', () => {
  const html = renderApp(fixture('review'));
  const url = `http://localhost:3000/server/${server.id}`;
  assert.match(html, /<details class="share-menu">/);
  assert(html.includes(`value="${url}"`), 'Share panel shows the absolute server link');
  assert(html.includes(`https://x.com/intent/post?text=`) && html.includes(encodeURIComponent(url)), 'X link carries the server link');
  assert(html.includes('https://wa.me/?text='), 'WhatsApp link present');
  assert(!/href=""|href="#"|href="about:blank"/.test(html.split('share-menu')[1] || ''), 'No empty share links');
});

test('privacy and terms pages render in both languages and are linked from the footer', () => {
  for (const doc of ['privacy', 'terms']) {
    const page = { title: 'Legal', view: { page: 'legal', props: { doc, siteUrl: 'https://example.test' } } };
    const en = renderApp({ ...page, locale: 'en', siteUrl: 'https://example.test' });
    const tr = renderApp({ ...page, locale: 'tr', siteUrl: 'https://example.test' });
    assert.match(en, doc === 'privacy' ? /<h1>Privacy Policy<\/h1>/ : /<h1>Terms of Service<\/h1>/);
    assert.match(tr, doc === 'privacy' ? /<h1>Gizlilik Politikası<\/h1>/ : /<h1>Kullanım Şartları<\/h1>/);
    assert(en.includes('example.test'), 'Uses the configured site address');
    for (const html of [en, tr]) {
      assert(html.includes('href="/privacy"'));
      assert(html.includes('href="/terms"'));
      assert(html.includes('https://discord.gg/nFFWzwCe55'));
    }
  }
  const home = renderApp(fixture('review'));
  assert(home.includes('href="/privacy"') && home.includes('href="/terms"'));
  assert(home.includes('https://discord.gg/nFFWzwCe55'), 'Footer links the support server');
});
