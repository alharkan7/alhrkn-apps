# Apps design audit and implementation plan

The apps should feel like they belong to raihankalla.id from the first click. Use the main site's Apps list as the model for the directory, its Library search as the model for starting a task, and its typography and controls throughout the workspaces. The directory and shared theme are the highest-priority changes.

## What shipped on raihankalla.id

[PR #31](https://github.com/alharkan7/alharkan7.github.io/pull/31) introduced the shared minimalist design. This plan uses the current landing page and the local [design system](../../alharkan7.github.io/docs/design-system.md), including the later sign-in refinement. I reviewed the [landing page source](../../alharkan7.github.io/src/pages/index.astro), [shared styles](../../alharkan7.github.io/src/styles/ui.css), [color tokens](../../alharkan7.github.io/src/styles/global.css), and rendered homepage.

- **Typography and layout.** Hanken Grotesk, primarily weights 400–600. Short sentence-case headings, left-aligned reading and browsing, and a centered layout for a single task. The landing page puts the introduction, blog and apps in a 640px content column. The visual showcase gets more space because the content needs it.
- **Color and surfaces.** Warm paper and ink (`#fdfdfc` and `#1b1b19` in light mode, `#111110` and `#ededea` in dark mode), readable muted text, and hairline borders. Filled ink marks the main action or active choice. Fields and actions are pill-shaped. Multiline surfaces and menus have softly rounded corners. Floating panels can use a shadow.
- **Interaction.** The landing page's Apps section is a list of icon, name and description. Library uses one contained search field with a clear action. Secondary details open in place when needed. Quiet controls gain emphasis on hover or focus, touch targets are 44px, and motion follows state changes and respects reduced motion. The soft Library band and particle showcase belong to specific sections.
- **Design skills.** The PR contains four early experiments named Editorial, Research Lab, Atelier and Field Guide. I found no attribution in the PR, local commit messages or design docs confirming which skill produced the shipped UI. The experiments alone do not establish provenance. Impeccable's emphasis on hierarchy and Hallmark's browser review are useful audit practices. The shipped landing page determines the visual direction. [Impeccable](https://impeccable.style/) · [Hallmark](https://www.usehallmark.com/)

## Audit

I rendered the local reference homepage, app directory, and sign-in in Chrome at 320px, 390px, and 1440px. Opening Inztagram as a guest redirected to sign-in. The findings for signed-in app starts, saved results, and editors come from their source code. The verification below records the subsequent browser pass on those screens.

### Directory and shared UI

| Surface | Finding | Direction |
| --- | --- | --- |
| [Homepage](../src/app/page.tsx) | The large centered hero, dotted gradient, spotlight cards and blue Beeblio glow draw attention away from scanning the tools. At 320px, 11 of 13 descriptions scroll inside fixed-height cards. Four still scroll at 390px. The directory has no main landmark. | Use a left-aligned 640px column with a concise introduction and two plain lists for research and learning tools and other apps. Keep the current order, recognizable brand marks, and external destinations. Let descriptions wrap naturally. Put the site link and theme control in the top navigation. |
| [Theme and tokens](../src/app/layout.tsx) · [Global styles](../src/app/globals.css) · [Footer](../src/components/apps-footer.tsx) | Space Grotesk and cool shadcn neutrals coexist with hand-coded warm colors. The app footer sets the theme to light on mount. FlowNote also writes theme state independently. Shared markdown includes light-only grays. | Use Hanken Grotesk and warm semantic tokens for UI chrome. Use one persisted theme across routes, including canvases. Tokenize rendered Markdown surfaces and leave explicit document font choices available where the app supports them. |
| [App header](../src/components/apps-header.tsx) · [Switcher](../src/components/ui/apps-grid.tsx) · [History](../src/components/history-sidebar.tsx) | The filled Apps trigger competes with the task. The switcher uses tall two-column tiles and repeats the Beeblio accent. The off-screen history panel is translated away while its controls remain mounted. Several routes also pin a glass footer over the viewport. | Make the switcher a compact, quiet list and mark the current app. Standardize header, history rows, and footer. Verify keyboard focus, Escape, focus return, and closed-panel tab order. Use normal-flow footers on start pages and leave workspace height for the artifact. |
| [Sign-in](../src/app/login/page.tsx) · [Profile](../src/app/profile/page.tsx) · [404](../src/app/not-found.tsx) | Sign-in uses a bold serif heading and stays on a light gray background even with dark mode active. Profile puts a gradient above the form. The 404 uses a heavy offset shadow. | Use the main site's narrow sign-in with Google first and email behind a clear toggle. Keep the existing account flows, redirects and validation. Plain profile fields and a compact return action bring utility pages into the same system. |
| [Admin dashboard](../src/app/dashboard/ClientDashboard.tsx) | Slate and indigo styles, stacked statistic cards, and uppercase detail labels give the admin UI a different hierarchy. | Apply the shared palette, title and filter styles, and quieter detail panels. Keep its wide analytical layout, chart colors, and admin flows. |

### Individual apps

| App | Start screen | Workspace or result |
| --- | --- | --- |
| [Inztagram](../src/app/inztagram) | Use this app's clear Freeform/Mermaid composer as the pilot. Simplify the dot field, gradient edge and elevation. Keep attachments, diagram choices and useful starters. | Let diagrams dominate. Align mode, edit, chat and export controls in a compact toolbar. Verify both renderers, zoom, and the mobile chat panel. |
| [Papermap](../src/app/papermap) | Its source selector covers several workflows. Give sources a clear control with one input surface. Preserve URL, file and topic affordances and validation. | Keep the 2D/3D map and its color semantics. Restyle the top bar, source/PDF panels and example-view chrome. Test navigation, zoom, follow-ups and download. |
| [Outliner](../src/app/outliner) | Keep the topic and language options, with one clear action and a plain field surface. | Give outline selection and the draft editor related navigation and quieter tools. Keep the document's reading typography, map, citations and inline writing tools. |
| [Auto Lit](../src/app/auto-lit) | The initial composer and compact results search have separate treatments. Give keyword and context input a consistent mode control across both, with PDF attachment where supported. | Make paper titles, metadata, filters, citations and abstracts easy to scan. Keep the wider results layout and use clear inline pending, empty and error states. |
| [Primer](../src/app/primer) | Keep the topic central and make audience, tone, length and language secondary to it. | Give lessons a narrow reading column inside a flexible layout. Align breadcrumbs, chat and bibliography controls while preserving the network map, font options and interactive widgets. |
| [Posterly](../src/app/posterly) | Keep Paste/Upload and style previews. Use visible selection and put the emphasis on the source and Create action. | Keep poster themes in the poster preview. Give the paper-to-poster job clear pending, failure and completed states, with edit/export controls around the artifact. |
| [Motion Chart](../src/app/animachart) | Use a plainly labelled upload surface, readable image preview and localized errors. Replace the timed sequence of simulated progress messages with one accurate pending state. | Give the animation room. Group playback and download in a quiet toolbar, with responsive placement and intact chart colors. |
| [FlowNote](../src/app/flownote) | The landing screen is a canvas. Use its existing workspace as the entry point and bring its theme toggle into the shared provider. | Keep the full-window canvas and node colors. Align the toolbar, context menu, node list, rich-text tools and generation dialog. Validate pan, zoom, selection and autosave. |
| [Disposable Chat](../src/app/chat) | Give the empty chat a short title, one composer and quiet attachment/model controls. | Keep the same composer as the thread grows. Put the transcript in a readable column, preserve code and Markdown, and check the keyboard and scroll behavior on short phones. |
| [Discourse Extractor](../src/app/dnanalyzer) | The entry is a working analysis screen with an independently scrolling action strip. Clarify the order from choosing a source to analysis, and keep settings and database controls secondary but reachable. | Keep room for text and coded results. Verify that the source drawer, results sheet, configuration fields and export actions work on touch and with a keyboard. Preserve annotation colors. |

Beeblio, Mograph Studio and Wiki Reels are external destinations in [the catalog](../src/config/apps.ts). Their entries and external-link affordances are in scope here.

## Implementation sequence

1. **Foundation and pilot.** Map the main site's colors to this repo's Tailwind and shadcn tokens. Adopt Hanken Grotesk for interface text and define the shared heading, button, field, multiline surface, focus and reduced-motion rules. Fix theme persistence and adapt the switcher, history and footer using existing components. Build the homepage list and apply the new patterns to Inztagram's start and result to verify that they work on a directory, a composer and a canvas.
2. **App starts and utility pages.** Apply the patterns to every app's actual entry point, using the appropriate surface for search, text, upload or a canvas. Align sign-in, profile and 404. Reuse current forms and preserve submission, file handling, validation, routing and authentication behavior.
3. **Workspaces and results.** Apply the shared controls and status patterns to the saved and generated screens listed above, plus the admin dashboard. Use the width each artifact needs. Preserve shortcuts, saved URLs and data, generated content, rendering themes, export formats and meaningful data color. Review desktop and compact layouts together before consolidating variants.
4. **Verification and documentation.** Update the local [design system](design-system.md) with the shared tokens and examples from the directory, a composer and a workspace. Verify the route matrix below and record any dependency-limited states.

## Acceptance checks

- Open every catalog entry. Check all ten internal starts, the three external links, sign-in and return-to-app routing, profile, 404, and the admin views. For tools with saved routes, open a representative result or workspace directly and through history.
- Compare the directory at 320px, 390px, 768px, 1280×720 and 1440×900. No nested description scrolling or page-wide horizontal overflow. Check the same sizes for the app shells, with deliberate local scrolling for canvases, tables and transcripts.
- Verify light, dark, system preference and reduced motion. Change theme on the directory and navigate through sign-in and into an app. Check readable secondary text, visible keyboard focus, labelled icon controls, 44px touch targets, and drawer/switcher focus order and return. Check short viewports and the mobile keyboard.
- Exercise the relevant empty, populated, loading, disabled, validation, error and ready states with representative fixtures or an authorized test session. Check one end-to-end path per app, including format, edit, save or export actions where provided.
- Run `pnpm exec tsc --noEmit --incremental false` to match CI, and `pnpm build`. Review the resulting UI at the browser sizes above.


## Verification after implementation

- TypeScript and the production build passed. Chrome exercised the directory and app shells from 320px to 1440px, with both themes and reduced motion.
- An isolated Postgres database and a local authentication stub supplied the browser session and saved work. The pass opened all ten app starts, the saved result and editor routes, account pages, and the admin dashboard. It also checked history and switcher keyboard behavior, sample generation errors, and representative controls such as replay, filtering, source selection and export menus.
- Downloaded a Mermaid SVG and checked that its labels were retained. Downloaded a Motion Chart PNG and checked its file format.
- Live Google sign-in, AI generation and storage-backed exports require verification against the deployed services.
