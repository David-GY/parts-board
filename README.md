# Parts Board

Parts Board is a local, filterable whiteboard for 37 reusable web UI elements, including twelve variants. Open `index.html` in a modern browser. The board and its bundled elements run offline.

## Use the board

- Search by name, description, category, or tag. Use the sidebar to browse categories, favorites, edited elements, **Variants**, and **With motion**. Use **Filter** to choose a tag or sort the results.
- Choose grid or list view and adjust zoom in the lower-right corner. Drag a grip to reorder elements in **All elements** with filters cleared and **Board order** selected. The inspector menu also offers **Move earlier on board** and **Move later on board**.
- Select a card to interact with it in the inspector. The **Variants** picker switches between the base and related designs. Use the preview controls to reset the example, reduce preview motion, or switch between light and dark.
- Use **Edit element** to change the name, category, variant relationship, description, usage, tags, HTML, CSS, or JavaScript. The editor previews changes as you type. Open **Element options → Create variant** to start with the selected element’s source.
- Use **Copy HTML** or **Download HTML** for a complete HTML document with styles, tokens, and behavior. To embed an element in an existing app, use its markup fragment, import or map the CSS variables, and initialize its JavaScript after the markup mounts. Review the sample copy and replace it with your own data and actions.
- Use **Library → Export backup** to save the browser workspace, including edits, additions, favorites, and order. **Import backup** also reads backups from the first release. Keep a backup before moving the board between a local file and a served URL because browser storage is scoped to where the board is opened.

## Compare and tune without code

- Open **Compare** in the whiteboard toolbar, or choose **Compare** next to the variant picker. Pick any two elements, including two copies of the same element to test different settings.
- Test the live previews and adjust **Accent**, **Surface**, **Spacing**, and **Animation speed** independently. **Replay both** starts supported interactions together. In the dropdown family, **Toggle menus** lets you compare their open and close transitions without reloading the previews.
- Use **Save as variant** to add the tuned version to the library or **Download HTML** to export the selected settings directly. The comparison setup is stored in this browser and included in library backups.

## Work in the repository

Each `components/<element-id>/` folder contains `element.html`, `element.css`, `element.js`, and `element.json`. CSS variables and preview defaults live in `components/tokens.css`. The optional list in `components/order.json` determines the starter order. New directories are discovered automatically.

To link a variant, set its `variantOf` field in `element.json` to a base component ID. Each variant owns its source files. Use `--motion-quick`, `--motion-short`, and `--motion-medium` for motion timing. These durations respect the browser’s reduced-motion preference and the inspector’s reduce-motion control.

Visual controls update shared CSS variables. For custom styles, use the color and motion tokens and multiply padding and gap values by `var(--spacing-scale, 1)`. Mark a preview trigger with `data-parts-replay` to support replay. Its click handler can use `document.documentElement.dataset.partsReplaying` to detect replay and leave focus where the user placed it.

1. Copy an existing element folder, give it a unique kebab-case ID, and update the `id`, display metadata, and source. `element.js` can be empty for a static component.
2. Run `node scripts/build.mjs` from the repository root with Node.js 18 or later. The build validates metadata and JavaScript syntax and refreshes `app/catalog.js`.
3. Reload `index.html`. Keep the generated catalog with the source so the offline board is ready to open.

Use `node scripts/serve.mjs` for a loopback HTTP preview at `http://127.0.0.1:4173/`. The server builds once on startup. Run the build again after source edits while the server is running.

Browser edits are stored in browser storage. To version an edit in Git, transfer its HTML, CSS, and JavaScript from the editor to the matching source folder, update the metadata, and rebuild. An existing browser edit continues to take precedence over its bundled original.

## Sources and contributions

- The copy-and-own source workflow follows the public shadcn/ui registry model. [shadcn/ui registry](https://ui.shadcn.com/docs/registry)
- Component categories and primary/secondary action hierarchy draw on IBM Carbon's public design guidance. [Carbon repository](https://github.com/carbon-design-system/carbon) · [Button guidelines](https://carbondesignsystem.com/components/button/usage/)
- Tabs and dialogs follow the keyboard and labeling patterns described in the W3C guide. [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) · [Modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

### Koala3353 study

| Project | What Parts Board adapted |
| --- | --- |
| [Setstamp](https://github.com/Koala3353/setstamp/blob/main/src/features/exercises/FilterBar.tsx) | Quick filters, searchable results, and clearly selected views |
| [Budge](https://github.com/Koala3353/budge/blob/main/ProgressRing.jsx) | A progress ring that updates as the tracked value changes |
| [Splurge](https://github.com/Koala3353/splurge) | A bottom sheet, stepped flow, translucent surfaces, and reversible feedback |
| [Enlistment Planner](https://github.com/Koala3353/enlistment-planner) | An inline status control that updates the row immediately |

The component variants are original implementations of those patterns.

| Contributor | Starter work |
| --- | --- |
| Claude Opus 5.5 | Six starter navigation elements, underline tabs, step indicator, bottom sheet, and popover menu |
| Gemini 4 Neon | Six starter display elements, filter chips, progress ring, glass card, and staggered menu |
| Gemini 4 Carbon | Six starter feedback elements, undo toast, status row, search field design, and disclosure menu |
| OpenAI Codex | Seven starter action and input elements, search behavior, motion updates, board, editor, comparison tools, and integration |

The starter elements use original HTML, CSS, and JavaScript informed by the linked public patterns. The app has zero runtime dependencies.

