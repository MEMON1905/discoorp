// Discord embeds for the Discoorp bot, styled after the site's
// "Late-night Clubhouse" theme (see DESIGN.md): warm signal orange as the
// main accent, sage for success, gold for waiting states, a soft ember red
// for problems, and monospace "metadata" for numbers.
const { EmbedBuilder } = require('discord.js');

const THEME = {
  signal: 0xff6b3d, // primary
  peach: 0xffa37f, // link
  sage: 0x8fd9a8, // success
  gold: 0xf2c14e, // rating
  ember: 0xff8b7a, // danger
  rose: 0xffb8c6, // giveaway ink
  ash: 0x9a9384, // muted foreground
};

const SPARK_BLOCKS = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
const numberFormat = new Intl.NumberFormat('en-US');

function fmt(n) {
  return numberFormat.format(Math.max(0, Math.round(Number(n) || 0)));
}

// Numbers sit in inline code, echoing the site's JetBrains Mono metadata.
function stat(value) {
  return `\`${value}\``;
}

function unix(ms) {
  return Math.floor(ms / 1000);
}

// Inline code can't contain backticks, so drop them from user text shown there.
function codeSafe(text) {
  return String(text || '').replace(/`/g, 'ˋ');
}

function footer(note) {
  return { text: note ? `Discoorp  ·  ${note}` : 'Discoorp' };
}

function guildAuthor(label, guild) {
  const iconURL = guild && typeof guild.iconURL === 'function'
    ? guild.iconURL({ extension: 'png', size: 128 }) || undefined
    : undefined;
  return { name: label, iconURL };
}

/** A 10-step bar such as ▰▰▰▰▱▱▱▱▱▱ for a 0..1 ratio. */
function progressBar(ratio, steps = 10) {
  const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
  const filled = Math.round(clamped * steps);
  return '▰'.repeat(filled) + '▱'.repeat(steps - filled);
}

/** Last `days` UTC days of joins, oldest first, matching store.todayKey(). */
function recentDailyJoins(dailyJoins, days = 7, now = Date.now()) {
  const out = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const key = new Date(now - i * 86400000).toISOString().slice(0, 10);
    out.push(Number((dailyJoins || {})[key]) || 0);
  }
  return out;
}

function sparkline(values) {
  const max = Math.max(0, ...values);
  if (max === 0) return SPARK_BLOCKS[0].repeat(values.length);
  return values
    .map((v) => SPARK_BLOCKS[Math.min(SPARK_BLOCKS.length - 1, Math.round((v / max) * (SPARK_BLOCKS.length - 1)))])
    .join('');
}

function ratingText(server) {
  if (!server.reviewCount) return 'No ratings yet';
  const label = server.reviewCount === 1 ? 'review' : 'reviews';
  return `★ ${stat(`${server.rating} / 5`)}  ·  ${fmt(server.reviewCount)} ${label}`;
}

// ── Shared ────────────────────────────────────────────────────────────────

function notListedEmbed({ title, body }) {
  return new EmbedBuilder()
    .setColor(THEME.ember)
    .setAuthor({ name: 'NOT LISTED YET' })
    .setTitle(title)
    .setDescription(body)
    .setFooter(footer('List it in about 10 seconds'))
    .setTimestamp();
}

// ── /up ───────────────────────────────────────────────────────────────────

function upNotListedEmbed(guild) {
  return notListedEmbed({
    title: 'This server isn’t on Discoorp yet',
    body: [
      `Add **${guild.name}** from your Discoorp dashboard first. Approval is instant.`,
      '',
      '> Then run `/up` to put it first in the directory.',
    ].join('\n'),
  });
}

function upCooldownEmbed(guild, { remainingMs, cooldownMs, now = Date.now() }) {
  const nextUp = unix(now + remainingMs);
  const elapsedRatio = cooldownMs > 0 ? 1 - remainingMs / cooldownMs : 1;
  return new EmbedBuilder()
    .setColor(THEME.gold)
    .setAuthor({ name: 'COOLING DOWN' })
    .setTitle('Almost time for another push')
    .setDescription(
      [
        `**${guild.name}** was pushed recently. The next \`/up\` opens <t:${nextUp}:R>, at <t:${nextUp}:t>.`,
        '',
        `${progressBar(elapsedRatio)}  ${stat(`${Math.round(Math.max(0, Math.min(1, elapsedRatio)) * 100)}%`)}`,
        '',
        '> I’ll post a reminder in this channel when it’s ready.',
      ].join('\n')
    )
    .setFooter(footer('One push every 2 hours'))
    .setTimestamp();
}

function upSuccessEmbed(guild, { user, server, cooldownMs, now = Date.now() }) {
  const nextUp = unix(now + cooldownMs);
  return new EmbedBuilder()
    .setColor(THEME.signal)
    .setAuthor(guildAuthor('JUST PUSHED  ·  #1 ON DISCOORP', guild))
    .setTitle(guild.name)
    .setDescription(
      [
        `<@${user.id}> ran \`/up\`. **${guild.name}** is now first in the directory.`,
        '',
        '> New faces are on their way. Make them feel at home.',
      ].join('\n')
    )
    .addFields(
      { name: 'Invite clicks', value: stat(fmt(server.totalJoins)), inline: true },
      { name: 'Total pushes', value: stat(fmt(server.bumpCount)), inline: true },
      { name: 'Next push', value: `<t:${nextUp}:R>`, inline: true }
    )
    .setFooter(footer('Reminder set for 2 hours from now'))
    .setTimestamp(now);
}

function upReminderEmbed(guild) {
  return new EmbedBuilder()
    .setColor(THEME.signal)
    .setAuthor({ name: 'READY TO PUSH' })
    .setTitle('Your next `/up` is open')
    .setDescription(
      `Two hours are up. Run \`/up\` to bring **${guild.name}** back to the top of Discoorp.`
    )
    .setFooter(footer('Auto-reminder'))
    .setTimestamp();
}

// ── /giveaway-badge ───────────────────────────────────────────────────────

function giveawayNotListedEmbed() {
  return notListedEmbed({
    title: 'List your server first',
    body: [
      'Giveaway badges show on Discoorp listings.',
      '',
      '> Add this server from your dashboard, then run `/giveaway-badge` again.',
    ].join('\n'),
  });
}

function giveawayEmbed(guild, prize) {
  if (!prize) {
    return new EmbedBuilder()
      .setColor(THEME.ash)
      .setAuthor({ name: 'GIVEAWAY BADGE  ·  OFF' })
      .setTitle('Giveaway badge removed')
      .setDescription(`**${guild.name}** no longer shows a giveaway on Discoorp.`)
      .setFooter(footer('Run /giveaway-badge with a prize to turn it back on'))
      .setTimestamp();
  }

  return new EmbedBuilder()
    .setColor(THEME.rose)
    .setAuthor({ name: 'GIVEAWAY BADGE  ·  LIVE' })
    .setTitle('Your giveaway is on the board')
    .setDescription(`**${guild.name}** now appears in the **Giveaways** tab on Discoorp.`)
    .addFields(
      { name: 'Prize', value: stat(codeSafe(prize)), inline: true },
      { name: 'Shown in', value: 'Giveaways tab', inline: true }
    )
    .setFooter(footer('Run /giveaway-badge with no prize to turn it off'))
    .setTimestamp();
}

// ── /stats ────────────────────────────────────────────────────────────────

function statsNotListedEmbed() {
  return notListedEmbed({
    title: 'No numbers to show yet',
    body: [
      'Discoorp starts counting invite clicks once this server is listed.',
      '',
      '> Add it from your dashboard to see your growth here.',
    ].join('\n'),
  });
}

function statsEmbed(guild, server, { todayKey, now = Date.now() }) {
  const todayJoins = (server.dailyJoins && server.dailyJoins[todayKey]) || 0;
  const week = recentDailyJoins(server.dailyJoins, 7, now);
  const weekTotal = week.reduce((a, b) => a + b, 0);

  const fields = [
    { name: 'Invite clicks', value: stat(fmt(server.totalJoins)), inline: true },
    { name: 'Clicks today', value: stat(`+${fmt(todayJoins)}`), inline: true },
    { name: 'Total pushes', value: stat(fmt(server.bumpCount)), inline: true },
    { name: 'Members', value: stat(fmt(server.memberCount)), inline: true },
    { name: 'Rating', value: ratingText(server), inline: true },
    {
      name: 'Last push',
      value: server.bumpCount && server.lastBumpedAt ? `<t:${unix(server.lastBumpedAt)}:R>` : 'Not yet',
      inline: true,
    },
    {
      name: 'Last 7 days',
      value: `${stat(sparkline(week))}  ${stat(`${fmt(weekTotal)} clicks`)}`,
      inline: false,
    },
  ];

  return new EmbedBuilder()
    .setColor(THEME.signal)
    .setAuthor(guildAuthor('GROWTH  ·  DISCOORP', guild))
    .setTitle(server.name || guild.name)
    .setDescription('*Invite clicks count visits to your invite link, not confirmed joins.*')
    .addFields(fields)
    .setFooter(footer('Live server stats'))
    .setTimestamp(now);
}

module.exports = {
  THEME,
  progressBar,
  sparkline,
  recentDailyJoins,
  upNotListedEmbed,
  upCooldownEmbed,
  upSuccessEmbed,
  upReminderEmbed,
  giveawayNotListedEmbed,
  giveawayEmbed,
  statsNotListedEmbed,
  statsEmbed,
};
