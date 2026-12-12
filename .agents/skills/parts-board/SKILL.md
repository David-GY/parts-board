---
name: parts-board
description: Find, compare, customize, export, or add reusable UI elements in the Parts Board whiteboard. Use for its catalog, motion controls, component source folders, or reuse in another web project.
---

# Parts Board

Locate the Parts Board repository, identified by `"name": "parts-board"` in `package.json`. In a chat opened on a different project, use the Parts Board path supplied by the user and work in the target project only when requested.

- To find components, search the `components/*/element.json` descriptions, tags, and `variantOf` relationships. Read the HTML, CSS, and JavaScript from just the matching folders. The checked-in `index.html` opens the offline catalog and comparison view.
- To reuse a component, bring over its markup, styles, behavior, and the CSS variables it needs from `components/tokens.css`. Retain upstream credits and license notices. For a bundled component with a runtime, the whiteboard's downloadable HTML includes that runtime. For imports into a codebase, inspect the receiving project's package setup first.
- To add or update an element, follow [the repository guide](../../../README.md). Edit the source folder and rebuild `app/catalog.js` with `node scripts/build.mjs`. Exercise the actual inspector or compare preview, including keyboard and reduced-motion behavior when applicable.
- Changes made in the browser editor live in browser storage. Use the user's exported library backup when the requested variant exists only there.
