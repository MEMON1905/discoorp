# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Visitors looking for Discord communities are the primary audience. Server owners and managers use a secondary listing-management flow. The user confirmed that discovery takes priority and management should stay simpler.

## Product Purpose

Discoorp helps visitors discover Discord servers and lets authorized server managers publish and maintain directory listings. Success means finding relevant communities and understanding the next action without first navigating promotional content.

## Operating Context

Public discovery includes search, interest tags, language filters, sorting, server details and Discord invite links. Listing management uses Discord sign-in and the Discoorp bot. The `/up` command refreshes a listing's position.

## Capabilities and Constraints

- Preserve the existing product functions, routes, authorization boundaries and form contracts during the redesign.
- Discovery is the primary workflow; management screens should be quieter and simpler.
- Invite statistics count clicks, not confirmed Discord joins.
- Giveaway labels are manager declarations, not verification or an automated giveaway service.
- Sample communities and their statistics must remain explicitly illustrative and excluded from live platform totals.
- Keep search and filter context, actionable empty states and the existing editor draft recovery.
- The existing application uses React, TypeScript, Vite, Tailwind, Express and a Discord bot. This is an interface redesign, not a stack migration.

## Brand Commitments

Keep the Discoorp name. The user explicitly requests a new design and color palette that feels modern, useful and individually designed rather than like a generic AI-generated template. The previous pastel bento composition is a rejected reference, not a constraint on the new system.

The user confirmed Discoorp is a community site and delegated visual choices. They subsequently supplied two dark directory references and asked to modernize the site from those examples without AI-like visual showmanship. The current direction uses the first reference's dark flat surfaces, centered discovery search, horizontal interests and three-column community grid. Keep management simpler. Do not introduce the second reference's neon glow, glass effects or invented activity claims.

## Evidence on Hand

- Existing application source, routes and UI fixtures describe the current functionality.
- `public/sunucuprofil.png` and other files in `public/` are existing brand assets; the owl is available but was not confirmed as a binding visual direction.
- The current directory includes an explicitly labeled sample listing. Do not invent live community counts, reviews, customers or proof claims.

## Product Principles

- Put community discovery before promotion.
- Make filtering predictable and the current state visible.
- Distinguish illustrative content from live information before a visitor acts.
- Let management support the task with fewer visual distractions.

## Open Decisions

The target country, required interface languages, competitive positioning and any product-specific accessibility standard are not confirmed. Preserve existing content and language coverage unless the user changes them.
