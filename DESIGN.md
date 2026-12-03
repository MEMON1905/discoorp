---
name: Discoorp
description: "Late-night Clubhouse — a warm, tactile dark community directory"
colors:
  background: "#14130f"
  foreground: "#f2eee4"
  primary: "#ff6b3d"
  primary-hover: "#ff835a"
  link: "#ffa37f"
  on-primary: "#1a0d06"
  secondary: "#2e2119"
  muted: "#25231e"
  muted-foreground: "#9a9384"
  border: "#2f2c26"
  card: "#1c1b17"
  success: "#8fd9a8"
  success-bg: "#1a2e22"
  danger: "#ff8b7a"
  destructive-fill: "#8c2a22"
  destructive-border: "#b4483a"
  text-subtle: "#c4bdae"
  field-border: "#3d3a32"
  chip-border: "#5a3a2a"
  rating: "#f2c14e"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Public Sans, sans-serif"
    fontSize: "48px"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, Public Sans, sans-serif"
    fontSize: "36px"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, Public Sans, sans-serif"
    fontSize: "25px"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Public Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Public Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.6
  metadata:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
spacing:
  step-4: "4px"
  step-8: "8px"
  step-12: "12px"
  step-16: "16px"
  step-20: "20px"
  step-24: "24px"
  step-28: "28px"
  step-32: "32px"
  step-40: "40px"
  step-64: "64px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.link}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-destructive:
    backgroundColor: "{colors.destructive-fill}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "4px 12px"
  navigation-active:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.link}"
    rounded: "{rounded.md}"
    padding: "10px 15px"
  filter-chip:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.link}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "20px"
  select:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
---

# Design System: Discoorp

> **2026-12 refresh — "Late-night Clubhouse".** The layout, routes and components are unchanged; only the visual language moved. The frontmatter holds the current tokens. Where older prose below says indigo/lavender, read signal orange (`primary`) and peach (`link`); where it says one typeface, read the three-family system:
>
> - **Ground:** warm ink (`#14130f`) with a faint 24px dot grid, warm slate cards, paper-cream text. No glass, no gradients.
> - **Accent:** one signal orange for primary actions, the active-nav underline and the hand-drawn scribble under the discovery heading. Primary buttons carry dark text and a 2px "ledge" that presses down on click. Selected interest pills are cream, not accent.
> - **Type:** Bricolage Grotesque for headings and the wordmark, Public Sans for reading text, JetBrains Mono for tags, counts, metadata and `kbd`/`code`.
> - **Depth:** content stays flat; hovered cards, menus, selects and dialogs use a hard offset shadow (`#0b0a08`) instead of soft blur. Dashed rules mark section breaks, sample notices and empty states.

## Overview

**Creative North Star: "Community Commons / Topluluk Meydanı"**

Community Commons frames Discord communities with a compact, familiar dark directory. Charcoal ground, slightly lighter slate panels and off-white text keep names, interests and descriptions easy to compare. Indigo actions and lavender links provide clear feedback without dominating the content.

One self-hosted workhorse sans carries the hierarchy. Flat panels, fine borders and restrained corners give the interface a practical community character. Management screens share these materials with simpler task-focused compositions. The first supplied dark directory reference guides the current implementation; neon glow, glass effects and decorative showmanship from the second reference are rejected.

**Key Characteristics:**

- Charcoal ground, slate content panels and off-white text.
- Indigo primary actions and lavender interaction text.
- Compact readable labels and restrained rounded panels.
- Flat content surfaces; lifted temporary overlays.
- Brief state feedback with reduced-motion support.

This records the shipped stylesheet, shared UI primitives and current React pages, checked against the dark desktop and phone captures. The discovery page's centered heading, search, horizontal interests and card grid remain in `.impeccable/surfaces/frontend-src-pages-home-tsx.md`; they are not a universal page template.

The companion `.impeccable/design.json` extends these tokens with overlay, motion, breakpoint and component previews. Its derived tonal ramps are preview metadata, not additional shipped colors.

## Colors

The frontmatter preserves the source's canonical hex values. Low-contrast dark surface layers support high-contrast reading text, with one indigo interaction family.

### Primary

- **Community Indigo** (`primary`): filled primary actions and selected interest pills.
- **Deep Indigo** (`primary-hover`): primary-button hover feedback.
- **Lavender Link** (`link`): text links, selected navigation, outline/ghost feedback and global keyboard outlines. This lighter interaction color stays legible on dark surfaces.
- **Indigo Shade** (`secondary`): selected navigation backgrounds, quiet interaction fills and supporting panels. It belongs to the same accent family.
- **Filter Edge** (`chip-border`): removable filter and notice boundaries.
- **Action White** (`on-primary`): text on indigo and destructive filled controls.

### Neutral

- **Charcoal Ground** (`background`): page canvas.
- **Slate Panel** (`card`): cards, header, footer, fields and overlays.
- **Reading White** (`foreground`): headings and primary content.
- **Quiet Slate** (`muted-foreground`): metadata, help and placeholders.
- **Description Silver** (`text-subtle`): descriptions and supporting copy.
- **Inset Slate** (`muted`): community tag backgrounds and neutral hover feedback.
- **Panel Edge** (`border`) and **Field Edge** (`field-border`): separators and control boundaries.

Success mint and its dark wash mark connection/publication feedback. Soft error red is for readable error/destructive text; destructive filled buttons use their darker fill and edge with white text. Warm gold marks directory ratings. Giveaway labels carry a muted pink accent locally; these semantic distinctions do not introduce additional brand palettes.

**The Legible Accent Rule.** Use indigo for filled actions and lavender for interaction text on dark surfaces; keep descriptions and metadata neutral.

## Typography

**Display and Body Font:** self-hosted Public Sans, with sans-serif fallback. Variable files cover Latin and Latin Extended. One family carries headings, labels and body text.

The frontmatter records shared roles, not every local heading. Display is the onboarding headline (38px); headline is the shared page heading (34px); title is the shared second-level heading (24px). Discovery uses its own centered heading (36px desktop, 28px phone). Directory item titles are (16px desktop, 17px phone), weight (650), line height (1.4). Local headings adapt to the available space and content.

Body copy is compact and readable. Directory summaries use (13px desktop, 14px phone), line height (1.7), and a three-line visual clamp; the detail page carries the full description. Long descriptions use (16px desktop, 15px phone), line height (1.85), and maximum width (72ch). Metadata is sentence case; card statistics use tabular numerals. Compact card metadata uses (11px desktop, 12px phone).

**The One Typeface Rule.** Use Public Sans for both headings and body copy; hierarchy comes from size, weight and spacing.

## Layout

The centered shell has a maximum width (1200px), desktop gutters of at least (32px each), intermediate gutters (24px) and phone gutters (16px). Main content has bottom breathing room (64px desktop, 40px phone). The spacing steps record recurring values rather than requiring every gap to follow one base unit.

The shared responsive boundaries are (1180px), (800px) and (620px). At the first, gutters tighten and the secondary header action hides. At the second, profile, editor, management and onboarding layouts simplify; editor previews become static. At the third, navigation wraps onto its own row and controls adapt for touch. Profile sidebar panels become a single stack on phones.

The discovery grid specifically uses three equal columns, two at (1000px) and below, and one at (620px) and below. Its gaps are (20px desktop, 16px phone). Directory controls wrap at the tablet boundary and move behind an explicit Filters toggle on phones. These are discovery-specific arrangements, not requirements for every route.

The header remains sticky with a fine lower border. Phone navigation keeps all three destinations visible. Listings, long names, tags and field groups adapt to their content; management remains focused on the current task.

## Elevation & Depth

Charcoal ground, slate panels, fine borders and spacing convey structure. Ordinary cards have no shadows or hover lifts. Select and dialog content use `0 12px 40px rgba(0,0,0,.35)`; the account menu uses `0 8px 28px rgba(0,0,0,.35)`. The dialog overlay dims the page with `rgba(0,0,0,.65)`.

**The Flat Content Rule.** Content panels stay flat. Reserve diffuse shadows for menus, selects and dialogs.

## Shapes

The core relationship is gently rounded panels (12px) and tighter controls (8px), with smaller utility corners (6px). Contextual cases include community tags and giveaway labels (5px), standard server avatars (9px), larger avatars and onboarding panels (14px), pill-shaped discovery interests (20px), and circular account/status marks. Preserve these role distinctions rather than rounding every element alike.

Single-pixel boundaries provide structure. Descriptions and metadata remain unboxed within panels; community tags use small muted capsules.

## Components

### Buttons

Compact primary, outline, ghost/link and destructive variants share the control radius. Default controls have a minimum height (42px); shared phone buttons rise to (44px). Default no-icon padding is (8px 16px); icon/size variants are tighter. Primary text stays white. Outline begins slate with a field-colored edge and changes to lavender text/edge on an indigo-shade hover. Ghost/link begins transparent. Destructive buttons use a dark red fill and white text. Background, border and color transitions last (180ms). Disabled controls retain reduced opacity and blocked interaction.

### Inputs / Fields

Slate fields use the field border, control radius and muted placeholders. Standard library inputs use horizontal padding (12px); editor and share-link fields use height (44px). Help/error text stays beside its field. Primitive focus uses the primary border/ring; search and tag-editor composites put a lavender outline on their enclosing group. Phone editor/dialog/search input text is (16px).

### Navigation

Muted labels sit on the slate header. Current and hovered destinations use lavender. An indigo-shade active background moves between items with shared-layout feedback (180ms). The current-page attribute preserves the selected destination. Phone links form a separate full-width row; reduced motion removes shared-layout animation.

### Chips / Tags

Removable filters use indigo shade, lavender text, a visible edge and utility corners. Main interest pills are neutral at rest and fill indigo with white text when selected; expanded interest tags use a quieter lavender selection. Community tags use small muted capsules and brighten on hover. Keep these three roles distinct.

### Cards / Containers

Slate, fine-bordered panels stay flat. Community cards use padding (20px) on desktop and phone, and gain only a stronger edge on hover. Identity, description, tags, metadata and the full-width action remain separate readable groups. Sample disclosure precedes sample information; its preview action uses the quieter indigo outline treatment. Management panels use roomier padding (24px desktop, 20px phone); editor forms use (28px desktop, 20px phone).

### Selects / Overlays

Triggers share field styling with minimum height (42px); compact directory triggers use (38px desktop, 44px phone). Highlighted menu items use indigo shade and lavender. Selects, dialogs and the account menu use the documented overlay shadows. Preserve keyboard behavior supplied by the existing Radix primitives.

### Motion / Focus

Global keyboard focus uses a lavender outline (2px) with offset (3px); shared form/button primitives retain their primary ring behavior. Feedback is brief (150–180ms); it changes color and selection rather than choreographing content entrances. The reduced-motion query disables smooth scrolling and reduces CSS animation/transition durations; MotionConfig also respects the user's preference.

## Do's and Don'ts

### Do:

- Do reuse the shared dark palette and Public Sans hierarchy.
- Do make selected states and keyboard focus visible.
- Do use fine borders and spacing to group content.
- Do allow long community names and tags to wrap, with full descriptions on detail pages.
- Do preserve explicit sample disclosures and contextual helper text.
- Do keep management screens focused on the current task.

### Don't:

- Don't reintroduce the rejected pastel bento composition.
- Don't introduce neon glow, glass effects or decorative showmanship.
- Don't apply overlay shadows to ordinary content panels.
- Don't replace semantic icons with decorative text glyphs.
- Don't make hover motion necessary to understand or use a control.
