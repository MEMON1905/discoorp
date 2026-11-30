require('dotenv').config();
const fs = require('fs');
const path = require('path');
const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  AttachmentBuilder,
  ActivityType,
} = require('discord.js');
const store = require('../db/store');

const MINT = 0x2dd4bf;
const AMBER = 0xf5b942;
const CORAL = 0xff5c7c;

const bumpReminderTimers = new Map();

function resolveAsset(publicName, fallbackLocalPath) {
  const pub = path.join(__dirname, '..', '..', 'public', publicName);
  if (fs.existsSync(pub)) return pub;
  if (fs.existsSync(fallbackLocalPath)) return fallbackLocalPath;
  return null;
}

function getAssets() {
  return {
    happy: resolveAsset(
      'logo.jpg',
      'C:\\Users\\USER\\.gemini\\antigravity\\brain\\50a97396-3a0d-4295-beb6-a55d209beae7\\discoorp_avatar_fullbleed_1795831148410.jpg'
    ),
    sad: resolveAsset(
      'sad-logo.jpg',
      'C:\\Users\\USER\\.gemini\\antigravity\\brain\\50a97396-3a0d-4295-beb6-a55d209beae7\\discoorp_sad_owl_mascot_v2_1795830556481.jpg'
    ),
    banner: resolveAsset(
      'banner.jpg',
      'C:\\Users\\USER\\.gemini\\antigravity\\brain\\50a97396-3a0d-4295-beb6-a55d209beae7\\.user_uploaded\\media_1795832066664_c1906417.jpg'
    ),
  };
}

function linkButtonRow(label, url) {
  // Discord link buttons require http/https URLs
  if (!/^https?:\/\//i.test(url)) return [];
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel(label).setURL(url).setStyle(ButtonStyle.Link)
    ),
  ];
}

async function getLiveGuildMeta(guild, channel) {
  let inviteUrl = null;
  if (guild.vanityURLCode) {
    inviteUrl = `https://discord.gg/${guild.vanityURLCode}`;
  } else if (channel) {
    const inv = await channel
      .createInvite({ maxAge: 0, maxUses: 0, unique: false, reason: 'Discoorp Server Listing' })
      .catch(() => null);
    if (inv) inviteUrl = inv.url;
  }

  const fetched = await guild.fetch({ withCounts: true }).catch(() => guild);
  const onlineCount =
    fetched.approximatePresenceCount ||
    guild.members.cache.filter((m) => m.presence && m.presence.status !== 'offline').size ||
    Math.max(1, Math.round((guild.memberCount || 1) * 0.25));

  return {
    name: guild.name,
    iconUrl: guild.iconURL({ extension: 'png', size: 256 }) || null,
    memberCount: fetched.approximateMemberCount || guild.memberCount || 1,
    onlineCount,
    inviteUrl,
  };
}

const commandDefs = [
  new SlashCommandBuilder()
    .setName('up')
    .setDescription('Push this server to #1 on Discoorp! (2-hour cooldown + auto reminder)'),

  new SlashCommandBuilder()
    .setName('giveaway-badge')
    .setDescription('Show or hide the glowing Live Giveaway badge on Discoorp.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption((opt) =>
      opt
        .setName('prize')
        .setDescription('Giveaway prize text (e.g., "14x Server Boost") — leave empty to turn OFF')
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName('stats')
    .setDescription('View your server’s real-time Discoorp Join & /up Analytics!'),
];

let botClient = null;
function getBotClient() {
  return botClient;
}

function startBot() {
  const token = process.env.DISCORD_TOKEN;
  if (!token) {
    console.log('ℹ️ DISCORD_TOKEN not set yet — running Web Server only.');
    return null;
  }

  const siteUrl = (process.env.SITE_URL || `http://localhost:${process.env.PORT || 3000}`).replace(/\/+$/, '');

  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
  });
  botClient = client;

  client.once('ready', async () => {
    console.log(`🤖 Discoorp Bot online as ${client.user.tag} | In ${client.guilds.cache.size} server(s)`);
    client.user.setActivity('/up • Discoorp.com 🚀', { type: ActivityType.Watching });

    try {
      await client.application.commands.set(commandDefs.map((c) => c.toJSON()));
      console.log(`🌍 Registered ${commandDefs.length} Discoorp slash commands globally.`);
    } catch (err) {
      console.error('⚠️ Failed to register Discoorp slash commands:', err);
    }
  });

  client.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand() || !interaction.guild) return;

    const guild = interaction.guild;
    const assets = getAssets();
    const serverUrl = `${siteUrl}/server/${guild.id}`;
    const dashboardUrl = `${siteUrl}/dashboard?guild=${guild.id}`;

    try {
      // 1. /up — Discoorp signature boost-to-top command
      if (interaction.commandName === 'up') {
        const existing = store.getServer(guild.id);

        // Case A: Server not listed on Discoorp yet -> Sad Owl Embed + Dashboard button
        if (!existing) {
          const files = [];
          const embed = new EmbedBuilder()
            .setColor(CORAL)
            .setTitle('This Server Isn’t Listed on Discoorp Yet!')
            .setDescription(
              [
                `Add **${guild.name}** on your Discoorp Dashboard first (takes 10 seconds, instant approval) — then run \`/up\` to jump to **#1**!`,
              ].join('\n')
            )
            .setFooter({ text: 'Discoorp • Instant Discord Server Discovery' })
            .setTimestamp();

          if (assets.sad) {
            files.push(new AttachmentBuilder(assets.sad, { name: 'sad-owl.jpg' }));
            embed.setThumbnail('attachment://sad-owl.jpg');
          }

          await interaction.reply({
            embeds: [embed],
            files,
            components: linkButtonRow('List Server on Discoorp', dashboardUrl),
            ephemeral: true,
          });
          return;
        }

        const meta = await getLiveGuildMeta(guild, interaction.channel);
        const result = store.bumpServer(guild.id, meta);

        // Case B: Cooldown not finished yet -> Sad Owl Embed + Live Countdown!
        if (!result.ok && result.error === 'COOLDOWN') {
          const nextUpUnix = Math.floor((Date.now() + result.remainingMs) / 1000);
          const files = [];
          const embed = new EmbedBuilder()
            .setColor(AMBER)
            .setTitle('Too Soon! /up is on Cooldown')
            .setDescription(
              [
                `**${guild.name}** was pushed recently!`,
                '',
                `⏳ **Next \`/up\` available:** <t:${nextUpUnix}:R> (<t:${nextUpUnix}:t>)`,
                '',
                '*Hang tight — I’ll remind this channel as soon as it’s ready!*',
              ].join('\n')
            )
            .setFooter({ text: 'Discoorp • 2-Hour Cooldown' })
            .setTimestamp();

          if (assets.sad) {
            files.push(new AttachmentBuilder(assets.sad, { name: 'sad-owl.jpg' }));
            embed.setThumbnail('attachment://sad-owl.jpg');
          }

          await interaction.reply({
            embeds: [embed],
            files,
            components: linkButtonRow('View on Discoorp', serverUrl),
            ephemeral: true,
          });
          return;
        }

        // Case C: SUCCESS! -> Happy Owl + Scenic Meadow Banner + Live Stats + View Button!
        const nextUpUnix = Math.floor((Date.now() + store.BUMP_COOLDOWN_MS) / 1000);
        const files = [];
        const embed = new EmbedBuilder()
          .setColor(MINT)
          .setAuthor({
            name: 'DISCOORP • SERVER PUSHED TO #1',
            iconURL: guild.iconURL({ extension: 'png', size: 128 }) || undefined,
          })
          .setTitle(`🚀 ${guild.name} is now at the top!`)
          .setDescription(
            `<@${interaction.user.id}> used **\`/up\`** and pushed **${guild.name}** to **#1** on Discoorp!`
          )
          .addFields(
            { name: '🔥 Total Joins', value: `**${result.server.totalJoins || 0}**`, inline: true },
            { name: '🚀 Total /ups', value: `**${result.server.bumpCount}**`, inline: true },
            { name: '⏰ Next /up', value: `<t:${nextUpUnix}:R>`, inline: true }
          )
          .setFooter({ text: 'Discoorp • Auto-reminder scheduled in 2 hours' })
          .setTimestamp();

        if (assets.happy) {
          files.push(new AttachmentBuilder(assets.happy, { name: 'happy-owl.jpg' }));
          embed.setThumbnail('attachment://happy-owl.jpg');
        }
        if (assets.banner) {
          files.push(new AttachmentBuilder(assets.banner, { name: 'banner.jpg' }));
          embed.setImage('attachment://banner.jpg');
        }

        await interaction.reply({
          embeds: [embed],
          files,
          components: linkButtonRow('View on Discoorp', serverUrl),
        });

        // Schedule automatic 2-hour /up reminder in this channel
        if (bumpReminderTimers.has(guild.id)) {
          clearTimeout(bumpReminderTimers.get(guild.id));
        }
        const timer = setTimeout(async () => {
          bumpReminderTimers.delete(guild.id);
          const remFiles = [];
          const reminderEmbed = new EmbedBuilder()
            .setColor(MINT)
            .setTitle('⏰ Ready to /up Again!')
            .setDescription(
              `It’s been 2 hours! Run **\`/up\`** now to push **${guild.name}** right back to **#1** on Discoorp!`
            )
            .setFooter({ text: 'Discoorp Auto-Reminder' })
            .setTimestamp();

          if (assets.happy) {
            remFiles.push(new AttachmentBuilder(assets.happy, { name: 'happy-owl.jpg' }));
            reminderEmbed.setThumbnail('attachment://happy-owl.jpg');
          }

          await interaction.channel.send({ embeds: [reminderEmbed], files: remFiles }).catch(() => {});
        }, store.BUMP_COOLDOWN_MS);
        bumpReminderTimers.set(guild.id, timer);
        return;
      }

      // 2. /giveaway-badge
      if (interaction.commandName === 'giveaway-badge') {
        const existing = store.getServer(guild.id);
        if (!existing) {
          const files = [];
          const embed = new EmbedBuilder()
            .setColor(CORAL)
            .setTitle('Server Not Listed Yet')
            .setDescription('List your server on the Discoorp Dashboard first, then enable your Live Giveaway badge!');
          if (assets.sad) {
            files.push(new AttachmentBuilder(assets.sad, { name: 'sad-owl.jpg' }));
            embed.setThumbnail('attachment://sad-owl.jpg');
          }
          await interaction.reply({
            embeds: [embed],
            files,
            components: linkButtonRow('Open Dashboard', dashboardUrl),
            ephemeral: true,
          });
          return;
        }

        const prize = (interaction.options.getString('prize') || '').trim().slice(0, 40);
        store.upsertServer(guild.id, {
          hasLiveGiveaway: Boolean(prize),
          giveawayText: prize,
        });

        const files = [];
        const embed = new EmbedBuilder()
          .setColor(MINT)
          .setTitle(prize ? '🎉 Live Giveaway Badge Enabled!' : 'Giveaway Badge Disabled')
          .setDescription(
            prize
              ? `**${guild.name}** is now featured in Discoorp’s **Live Giveaways** tab with badge: **\`${prize}\`**`
              : `The Live Giveaway badge has been removed from **${guild.name}**.`
          )
          .setTimestamp();

        if (assets.happy) {
          files.push(new AttachmentBuilder(assets.happy, { name: 'happy-owl.jpg' }));
          embed.setThumbnail('attachment://happy-owl.jpg');
        }

        await interaction.reply({
          embeds: [embed],
          files,
          components: linkButtonRow('View on Discoorp', serverUrl),
          ephemeral: true,
        });
        return;
      }

      // 3. /stats — Real-Time Discoorp Join Analytics
      if (interaction.commandName === 'stats') {
        const server = store.getServer(guild.id);
        if (!server) {
          const files = [];
          const embed = new EmbedBuilder()
            .setColor(CORAL)
            .setTitle('No Analytics Yet')
            .setDescription('List this server on Discoorp to start tracking every real Join click!');
          if (assets.sad) {
            files.push(new AttachmentBuilder(assets.sad, { name: 'sad-owl.jpg' }));
            embed.setThumbnail('attachment://sad-owl.jpg');
          }
          await interaction.reply({
            embeds: [embed],
            files,
            components: linkButtonRow('Open Dashboard', dashboardUrl),
            ephemeral: true,
          });
          return;
        }

        const todayJoins = (server.dailyJoins && server.dailyJoins[store.todayKey()]) || 0;
        const files = [];
        const embed = new EmbedBuilder()
          .setColor(MINT)
          .setAuthor({
            name: 'DISCOORP GROWTH ANALYTICS',
            iconURL: guild.iconURL({ extension: 'png', size: 128 }) || undefined,
          })
          .setTitle(`📊 ${server.name}`)
          .addFields(
            { name: '🔥 Total Joins', value: `**${server.totalJoins || 0}**`, inline: true },
            { name: '📈 Joins Today', value: `**+${todayJoins}**`, inline: true },
            { name: '🚀 Total /ups', value: `**${server.bumpCount || 0}**`, inline: true },
            {
              name: '⭐ Rating',
              value: server.reviewCount ? `**${server.rating} / 5** (${server.reviewCount})` : 'No ratings yet',
              inline: true,
            }
          )
          .setFooter({ text: 'Discoorp • Real-Time Server Analytics' })
          .setTimestamp();

        if (assets.happy) {
          files.push(new AttachmentBuilder(assets.happy, { name: 'happy-owl.jpg' }));
          embed.setThumbnail('attachment://happy-owl.jpg');
        }

        await interaction.reply({
          embeds: [embed],
          files,
          components: linkButtonRow('View on Discoorp', serverUrl),
        });
      }
    } catch (err) {
      console.error(`Discoorp bot error on /${interaction.commandName}:`, err);
      const payload = { content: '❌ Something went wrong while running that command.', ephemeral: true };
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply(payload).catch(() => {});
      } else {
        await interaction.reply(payload).catch(() => {});
      }
    }
  });

  client.login(token).catch((err) => console.error('❌ Discoorp Bot login failed:', err));
  return client;
}

if (require.main === module) {
  startBot();
}

module.exports = { startBot, getBotClient, getLiveGuildMeta };
