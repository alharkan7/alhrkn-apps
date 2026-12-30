# Apps design system

The apps share the visual language of [raihankalla.id](https://raihankalla.id). Start with the directory at `/`, the Inztagram composer, and a saved diagram. The [implementation plan](design-overhaul-plan.md) records the route audit and acceptance checks.

## Foundations

- Use Hanken Grotesk for interface text, with 400 for body text, 500 for controls, and 600 for headings. Use sentence case and let headings wrap naturally. Keep explicit reading fonts available in apps that offer them.
- Use the Tailwind and shadcn semantic colors in [globals.css](../src/app/globals.css). `background` is warm paper, `foreground` is ink, and `muted-foreground` is readable secondary text. Use `card` for contained surfaces, `popover` for floating controls, and `border` for hairlines. Reserve `destructive` for errors and destructive actions. Keep color that conveys a data series, node type, annotation, or user-selected artifact style.
- Use the shared theme provider and [ThemeToggle](../src/components/theme-toggle.tsx). The system preference is the initial default. An explicit choice is stored across pages. Canvas code that needs the theme in JavaScript can read `resolvedTheme` from `useTheme`.
- Use semantic landmarks and a descriptive `h1`. Keep keyboard focus visible, give icon-only controls accessible names, and expose selected and expanded states. Aim for 44px touch targets. A desktop workspace toolbar may be denser where its controls remain easy to distinguish and use.
- Give transitions a purpose. Short color transitions and a small selection movement are enough in most controls. The root motion provider and global CSS respect reduced motion. Use a readable status while a task runs.

## Layout and components

| Surface | Pattern |
| --- | --- |
| [Directory](../src/app/page.tsx) | Use `app-column` for a 640px content column with 24px side padding. Set a concise title with `app-title`. List each app as one link with an icon, name and description. Let descriptions wrap on mobile. Mark external links. |
| [Task start](../src/app/inztagram/page.tsx) | Center a short task heading and a single primary surface. Use a field, drop zone, composer or canvas that matches the task. Let optional settings and examples sit beside or below the main input. |
| [Composer](../src/app/inztagram/components/DiagramInput.tsx) | Use `app-surface` for the raised color, hairline border and 14px corners. Use pills for actions and mode choices inside a multiline surface. Use `primary` for the main action or selected mode and quiet variants for secondary controls. Keep input text at least 16px. |
| [Header](../src/components/apps-header.tsx) and [history](../src/components/history-sidebar.tsx) | Put task navigation and the current app’s name on the left. Keep the app switcher on the right. Use compact history rows and put focus inside the drawer when it opens. Escape closes it and returns focus. |
| [Workspace](../src/app/inztagram/[id]/FreeformDiagramViewer.tsx) | Give the artifact the space it needs. Use the same token system for toolbars, panels and menus. Keep view, edit, playback and export controls available during responsive layout changes. Reading views can use the directory’s width. |
| [Sign-in](../src/app/login/page.tsx) | Use a compact, centered task layout with one heading. Offer Google first and let people open the email form. Surface errors adjacent to the relevant action. |

Use the existing `Button`, `Input`, `Textarea`, and `Select` before adding a variant. Use an inline status for loading, empty and error states. Put footers in normal document flow where the page scrolls and avoid covering a workspace’s controls.

For visual review, check both themes, reduced motion, and keyboard navigation. Check 320px and 390px phones, a tablet, and short and wide desktop windows. Verify each workflow with representative empty, populated, pending and failed states.
