# Parts Board

Parts Board is a local, filterable whiteboard for 25 reusable web UI elements. Open `index.html` in a modern browser. The board and its bundled elements run offline.

## Use the board

- Search by name, description, category, or tag. Use the sidebar to browse categories, favorites, and edited elements. Use **Filter** to choose a tag or sort the results.
- Choose grid or list view and adjust zoom in the lower-right corner. Drag a grip to reorder elements in **All elements** with filters cleared and **Board order** selected. The inspector menu also offers **Move earlier on board** and **Move later on board**.
- Select a card to interact with it in the inspector. Switch between light and dark preview, standalone code, and usage details.
- Use **Edit element** to change the name, category, description, usage, tags, HTML, CSS, or JavaScript. The editor previews changes as you type. **New element** and **Duplicate** use the same editing workflow.
- Use **Copy HTML** or **Download HTML** for a complete HTML document with styles, tokens, and behavior. To embed an element in an existing app, use its markup fragment, import or map the CSS variables, and initialize its JavaScript after the markup mounts. Review the sample copy and replace it with your own data and actions.
- Use **Library → Export backup** to save the entire browser workspace, including edits, additions, favorites, and order. **Import backup** restores it in another browser or from another folder. Keep a backup before moving the board between a local file and a served URL because browser storage is scoped to where the board is opened.

## Work in the repository

Each `components/<element-id>/` folder contains `element.html`, `element.css`, `element.js`, and `element.json`. CSS variables and preview defaults live in `components/tokens.css`. The optional list in `components/order.json` determines the starter order. New directories are discovered automatically.

1. Copy an existing element folder, give it a unique kebab-case ID, and update the `id`, display metadata, and source. `element.js` can be empty for a static component.
2. Run `node scripts/build.mjs` from the repository root with Node.js 18 or later. The build validates metadata and JavaScript syntax and refreshes `app/catalog.js`.
3. Reload `index.html`. Keep the generated catalog with the source so the offline board is ready to open.

Use `node scripts/serve.mjs` for a loopback HTTP preview at `http://127.0.0.1:4173/`. The server builds once on startup. Run the build again after source edits while the server is running.

Browser edits are stored in browser storage. To version an edit in Git, transfer its HTML, CSS, and JavaScript from the editor to the matching source folder, update the metadata, and rebuild. An existing browser edit continues to take precedence over its bundled original.

## Sources and contributions

- The copy-and-own source workflow follows the public shadcn/ui registry model. [shadcn/ui registry](https://ui.shadcn.com/docs/registry)
- Component categories and primary/secondary action hierarchy draw on IBM Carbon's public design guidance. [Carbon repository](https://github.com/carbon-design-system/carbon) · [Button guidelines](https://carbondesignsystem.com/components/button/usage/)
- Tabs and dialogs follow the keyboard and labeling patterns described in the W3C guide. [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) · [Modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

| Contributor | Starter work |
| --- | --- |
| Claude Opus 5.5 | Six navigation elements |
| Gemini 4 Neon | Six display elements |
| Gemini 4 Carbon | Six feedback elements |
| OpenAI Codex | Seven action and input elements, board, editor, catalog build, and integration |

The starter elements use original HTML, CSS, and JavaScript informed by the linked public patterns. The app has zero runtime dependencies.

