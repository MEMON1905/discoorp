require('dotenv').config();
const fs = require('fs');
const brandAssets = require('../assets');
const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  AttachmentBuilder,
  ActivityType,
} = require('discord.js');
const store = require('../db/store');
const embeds = require('./embeds');

const bumpReminderTimers = new Map();

function getAssets() {
  return Object.fromEntries(Object.entries(brandAssets).map(([name, asset]) => [
    name, fs.existsSync(asset.path) ? asset.path : null,
  ]));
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

// Discoorp only uses global commands. An application that was used before
// may still have server-only commands, which would show up twice or run
// old handlers, so they are removed.
async function clearLeftoverGuildCommands(client) {
  let cleared = 0;
  for (const guild of client.guilds.cache.values()) {
    try {
      const existing = await guild.commands.fetch();
      if (existing.size > 0) {
        await guild.commands.set([]);
        cleared += existing.size;
      }
    } catch (err) {
      console.warn(`⚠️ Could not check server commands in ${guild.name} (${guild.id}):`, err.message);
    }
  }
  if (cleared > 0) console.log(`🧹 Removed ${cleared} leftover server-only slash command(s).`);
}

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

    // The token decides which application the bot is. CLIENT_ID drives the
    // "Add bot" links and site login, so both must point at the same app.
    const appId = client.application?.id;
    const configuredId = (process.env.CLIENT_ID || '').trim();
    if (configuredId && appId && configuredId !== appId) {
      console.warn(
        `⚠️ CLIENT_ID (${configuredId}) does not match the bot token's application (${appId}). ` +
          'Invite links and Discord login will point at a different app. Update CLIENT_ID in .env.'
      );
    }

    try {
      // set() replaces the whole global list, so commands left over from an
      // earlier use of this application are removed.
      await client.application.commands.set(commandDefs.map((c) => c.toJSON()));
      console.log(`🌍 Registered ${commandDefs.length} Discoorp slash commands globally on application ${appId}.`);
    } catch (err) {
      console.error('⚠️ Failed to register Discoorp slash commands:', err);
    }

    await clearLeftoverGuildCommands(client);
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

        // Case A: not listed yet -> sad owl + dashboard button
        if (!existing) {
          const files = [];
          const embed = embeds.upNotListedEmbed(guild);

          if (assets.sad) {
            files.push(new AttachmentBuilder(assets.sad, { name: 'sad-owl.jpg' }));
            embed.setThumbnail('attachment://sad-owl.jpg');
          }

          await interaction.reply({
            embeds: [embed],
            files,
            components: linkButtonRow('List your server', dashboardUrl),
            ephemeral: true,
          });
          return;
        }

        const meta = await getLiveGuildMeta(guild, interaction.channel);
        const result = store.bumpServer(guild.id, meta);

        // Case B: still cooling down -> sad owl + live countdown
        if (!result.ok && result.error === 'COOLDOWN') {
          const files = [];
          const embed = embeds.upCooldownEmbed(guild, {
            remainingMs: result.remainingMs,
            cooldownMs: store.BUMP_COOLDOWN_MS,
          });

          if (assets.sad) {
            files.push(new AttachmentBuilder(assets.sad, { name: 'sad-owl.jpg' }));
            embed.setThumbnail('attachment://sad-owl.jpg');
          }

          await interaction.reply({
            embeds: [embed],
            files,
            components: linkButtonRow('View listing', serverUrl),
            ephemeral: true,
          });
          return;
        }

        // Case C: pushed -> happy owl + banner + stats + view button
        const files = [];
        const embed = embeds.upSuccessEmbed(guild, {
          user: interaction.user,
          server: result.server,
          cooldownMs: store.BUMP_COOLDOWN_MS,
        });

        if (assets.happy) {
          files.push(new AttachmentBuilder(assets.happy, { name: 'happy-owl.png' }));
          embed.setThumbnail('attachment://happy-owl.png');
        }
        if (assets.banner) {
          files.push(new AttachmentBuilder(assets.banner, { name: 'banner.png' }));
          embed.setImage('attachment://banner.png');
        }

        await interaction.reply({
          embeds: [embed],
          files,
          components: linkButtonRow('View listing', serverUrl),
        });

        // Schedule automatic 2-hour /up reminder in this channel
        if (bumpReminderTimers.has(guild.id)) {
          clearTimeout(bumpReminderTimers.get(guild.id));
        }
        const timer = setTimeout(async () => {
          bumpReminderTimers.delete(guild.id);
          const remFiles = [];
          const reminderEmbed = embeds.upReminderEmbed(guild);

          if (assets.happy) {
            remFiles.push(new AttachmentBuilder(assets.happy, { name: 'happy-owl.png' }));
            reminderEmbed.setThumbnail('attachment://happy-owl.png');
          }

          await interaction.channel
            .send({ embeds: [reminderEmbed], files: remFiles, components: linkButtonRow('View listing', serverUrl) })
            .catch(() => {});
        }, store.BUMP_COOLDOWN_MS);
        bumpReminderTimers.set(guild.id, timer);
        return;
      }

      // 2. /giveaway-badge
      if (interaction.commandName === 'giveaway-badge') {
        const existing = store.getServer(guild.id);
        if (!existing) {
          const files = [];
          const embed = embeds.giveawayNotListedEmbed();
          if (assets.sad) {
            files.push(new AttachmentBuilder(assets.sad, { name: 'sad-owl.jpg' }));
            embed.setThumbnail('attachment://sad-owl.jpg');
          }
          await interaction.reply({
            embeds: [embed],
            files,
            components: linkButtonRow('Open dashboard', dashboardUrl),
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
        const embed = embeds.giveawayEmbed(guild, prize);

        if (assets.happy) {
          files.push(new AttachmentBuilder(assets.happy, { name: 'happy-owl.png' }));
          embed.setThumbnail('attachment://happy-owl.png');
        }

        await interaction.reply({
          embeds: [embed],
          files,
          components: linkButtonRow('View listing', serverUrl),
          ephemeral: true,
        });
        return;
      }

      // 3. /stats — Real-Time Discoorp Join Analytics
      if (interaction.commandName === 'stats') {
        const server = store.getServer(guild.id);
        if (!server) {
          const files = [];
          const embed = embeds.statsNotListedEmbed();
          if (assets.sad) {
            files.push(new AttachmentBuilder(assets.sad, { name: 'sad-owl.jpg' }));
            embed.setThumbnail('attachment://sad-owl.jpg');
          }
          await interaction.reply({
            embeds: [embed],
            files,
            components: linkButtonRow('Open dashboard', dashboardUrl),
            ephemeral: true,
          });
          return;
        }

        const files = [];
        const embed = embeds.statsEmbed(guild, server, { todayKey: store.todayKey() });

        if (assets.happy) {
          files.push(new AttachmentBuilder(assets.happy, { name: 'happy-owl.png' }));
          embed.setThumbnail('attachment://happy-owl.png');
        }

        await interaction.reply({
          embeds: [embed],
          files,
          components: linkButtonRow('View listing', serverUrl),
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
