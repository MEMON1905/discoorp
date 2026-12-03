// Privacy Policy and Terms of Service copy.
// Keep this in line with what the site and bot actually do: src/web/server.js, src/db/store.js,
// src/web/enhance.js and src/bot/bot.js.

export type LegalDoc = 'privacy' | 'terms';
export type LegalSection = { heading: string; paragraphs?: string[]; items?: string[] };
export type LegalContent = { title: string; intro: string; sections: LegalSection[] };

export const SUPPORT_SERVER_URL = 'https://discord.gg/nFFWzwCe55';
// TODO(owner): add a contact email before submitting to top.gg / Discord verification.
// While empty, the pages point people to the support server only.
export const CONTACT_EMAIL = '';
// Update this whenever either document changes.
export const LEGAL_UPDATED = '2026-12-03';

const privacyEn: LegalContent = {
  title: 'Privacy Policy',
  intro: 'This policy explains what Discoorp (the website at {site} and the Discoorp Discord bot) collects, why, and what you can do about it. We collect as little as we can to run a server directory.',
  sections: [
    { heading: 'Signing in with Discord', paragraphs: [
      'You can browse Discoorp without an account. When you sign in, we use Discord OAuth2 with the "identify" and "guilds" scopes. We never see your Discord password or email address.',
      'From Discord we keep your user ID, display name and avatar, plus the ID, name and icon of the servers where you are the owner or have Manage Server or Administrator permission. We use the server list only to let you list and manage those servers. Discord\'s access token is used once at sign-in to read this information and is not stored.',
    ] },
    { heading: 'What we store', items: [
      'Sessions: the Discord profile and manageable server list described above, kept until you sign out.',
      'Server listings: when you list a server we store its ID, name, icon, member and online counts, invite link, description, tags, language, category, giveaway text and the Discord ID of the person who listed it. Listings are public.',
      'Votes: for each vote we store your Discord user ID and the time of your last vote for that server, so we can apply the 12-hour cooldown. Monthly totals are shown publicly; who voted is not.',
      'Reviews: your Discord user ID, display name, star rating, comment and the date. Your display name, rating and comment are shown publicly on the server page.',
      'Join clicks: when someone uses a Join button we add one to that server\'s total and daily counters. We do not record who clicked.',
      'Bumps: the time and number of /up bumps for each listed server.',
    ] },
    { heading: 'The Discoorp bot', paragraphs: [
      'The bot only uses the Guilds gateway intent. It does not read message content or member lists. When a server is listed or bumped it reads the server name, icon and approximate member and online counts.',
      'To give each listing a working Join button, the bot creates a permanent invite (no expiry, unlimited uses) in a text channel it can access, or uses the server\'s vanity URL if it has one. Server staff can delete that invite in Discord at any time; listing again will create a new one.',
    ] },
    { heading: 'Cookies and browser storage', paragraphs: ['We use only cookies that the site needs to work. There are no advertising or analytics cookies.'], items: [
      'discoorp_sid: keeps you signed in (signed, HTTP-only, 7 days).',
      'discoorp_next: sends you back to the page you were on after sign-in (10 minutes).',
      'Local storage in your browser: your theme (discoorp-theme), favorites (discoorp-favorites) and recently viewed servers (discoorp-recent). These never leave your device.',
      'Session storage: an unsaved listing draft, cleared when you publish or close the tab.',
    ] },
    { heading: 'Who we share data with', paragraphs: [
      'We do not sell or rent personal data and we do not use third-party analytics or ads. Data is shared only with Discord, as needed to sign you in and run the bot, and with the hosting provider that runs the site. Server icons are loaded from Discord\'s CDN. We may disclose information if the law requires it.',
    ] },
    { heading: 'How long we keep it', paragraphs: [
      'Sessions are deleted when you sign out. Listings, with their votes, reviews and statistics, stay until the server is removed from Discoorp. Removing a listing from the dashboard deletes it together with its vote records. You can ask us to delete your reviews or any other data linked to your Discord ID at any time.',
    ] },
    { heading: 'Your rights', paragraphs: [
      'Depending on where you live (for example under the GDPR or Turkey\'s KVKK), you may have the right to access, correct, delete or export your data and to object to how we use it. Contact us using the details below and we will respond within 30 days.',
    ] },
    { heading: 'Children', paragraphs: ['Discoorp is meant for people who meet Discord\'s minimum age (13, or older where local law requires). We do not knowingly collect data from younger children.'] },
    { heading: 'Changes', paragraphs: ['If this policy changes, we will update the date at the top of this page. Significant changes will also be announced in our support server.'] },
  ],
};


const termsEn: LegalContent = {
  title: 'Terms of Service',
  intro: 'These terms apply to the Discoorp website at {site} and the Discoorp Discord bot. By using either, you agree to them. If you do not agree, please do not use Discoorp.',
  sections: [
    { heading: 'Discord\'s rules come first', paragraphs: [
      'You must follow Discord\'s Terms of Service and Community Guidelines and meet Discord\'s minimum age. Discoorp is an independent project and is not affiliated with or endorsed by Discord.',
    ] },
    { heading: 'Listing a server', items: [
      'You may only list servers you own or have Manage Server or Administrator permission on.',
      'You are responsible for your listing: its description, tags, giveaway text and everything that happens in the server.',
      'Listings must be accurate. Do not list servers that are illegal, sexual or adult-only, promote scams, hacking, raids or harassment, or break Discord\'s rules. Some tags are blocked for this reason.',
      'The bot must be in your server to list it. It creates a permanent invite (or uses your vanity URL) so the Join button works, and refreshes your server name, icon and member counts when you list or bump.',
      'Removing the bot or deleting its invite can make your listing stop working. You can remove your listing from the dashboard at any time.',
    ] },
    { heading: 'Bumps, votes and reviews', items: [
      'Each server can be bumped with /up once every 2 hours. Each Discord account can vote for a server once every 12 hours; monthly totals reset on the first of each month.',
      'Do not manipulate bumps, votes, reviews or join counts, for example with alternate accounts, automation, or by offering rewards for votes or positive reviews.',
      'Reviews must be honest and about the server. No spam, hate speech, harassment or personal information about others.',
    ] },
    { heading: 'Moderation', paragraphs: [
      'We may edit, hide or remove any listing, review, vote or bump, and block any user or server from Discoorp, if we believe it breaks these terms or harms the community. Where we reasonably can, we will tell you why in our support server.',
    ] },
    { heading: 'Our content and yours', paragraphs: [
      'Server names, icons, descriptions and reviews belong to the people who made them. By submitting them you let us display them on Discoorp and in the bot for as long as they are listed. The Discoorp name, logo and site design belong to Discoorp.',
    ] },
    { heading: 'No guarantees', paragraphs: [
      'Discoorp is provided "as is". We do not guarantee that it will always be available, that rankings or statistics are exact, or that any listed server is safe. Communities on Discoorp are run by their own owners, not by us; join them at your own judgment. To the extent the law allows, Discoorp is not liable for indirect or consequential losses arising from using the site or bot.',
    ] },
    { heading: 'Changes and ending', paragraphs: [
      'We may change these terms or the service. When the terms change, we will update the date at the top of this page; continuing to use Discoorp means you accept the new terms. You can stop using Discoorp at any time by removing your listings, kicking the bot and signing out.',
    ] },
    { heading: 'Privacy', paragraphs: ['Our Privacy Policy explains what data we collect and how we use it.'] },
  ],
};


const content: Record<LegalDoc, LegalContent> = { privacy: privacyEn, terms: termsEn };

export function legalContent(doc: LegalDoc) {
  return content[doc];
}
