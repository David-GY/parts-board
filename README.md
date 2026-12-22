# Parts Board

[Open Parts Board](https://david-gy.github.io/parts-board/) · [Example component](https://david-gy.github.io/parts-board/#component=dropdown-menu)

Use the inspector options menu to copy a link to a published component. Links open the catalog version. Local edits, custom variants and imported notes stay in your browser. Use Library → Export backup to move component edits from a local copy to the hosted site. Import only trusted backups.

Parts Board is a local, filterable whiteboard for 48 reusable web UI elements, including twenty-two variants. Open `index.html` in a modern browser. The board and its bundled elements run offline.

## Use Parts Board in a new chat

Open this repository folder as a local project in Codex and start a new chat there. Invoke the included `$parts-board` skill and describe what you need. For example, `$parts-board find an animated menu, compare two variants, and export the chosen one`. From a different local project, give Codex the path to this repository and ask it to read `.agents/skills/parts-board/SKILL.md`. [Open a local folder in Codex](https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex) · [Agent skills](https://learn.chatgpt.com/docs/build-skills)

## Use the board

- Search by name, description, category, or tag. Use the sidebar to browse categories, favorites, edited elements, **Variants**, **With motion**, and **Upstream elements**. Use **Filter** to choose a tag or sort the results.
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

For moving selections, use `--motion-glide` (325 ms at normal speed) and `--ease-glide`. The build inlines `components/glide.css` and `components/glide.js` into elements marked with `data-glide`. Put the attribute on the positioned container that holds the choices. See Tabs for variable-width buttons, Segmented control for native radio labels, and Dropdown menu for pointer and keyboard tracking. The editor and standalone HTML include the combined source.

Visual controls update shared CSS variables. For custom styles, use the color and motion tokens and multiply padding and gap values by `var(--spacing-scale, 1)`. Mark a preview trigger with `data-parts-replay` to support replay. Its click handler can use `document.documentElement.dataset.partsReplaying` to detect replay and leave focus where the user placed it.

1. Copy an existing element folder, give it a unique kebab-case ID, and update the `id`, display metadata, and source. `element.js` can be empty for a static component.
2. Use `pnpm install --frozen-lockfile` once when preparing a fresh checkout for development. Run `node scripts/build.mjs` from the repository root. The build validates source and bundles the Magic Grid browser distribution into `app/catalog.js`.
3. Reload `index.html`. Keep the generated catalog with the source so the offline board is ready to open.

Use `node scripts/serve.mjs` for a loopback HTTP preview at `http://127.0.0.1:4173/`. The server builds once on startup. Run the build again after source edits while the server is running.

Browser edits are stored in browser storage. To version an edit in Git, transfer its HTML, CSS, and JavaScript from the editor to the matching source folder, update the metadata, and rebuild. An existing browser edit continues to take precedence over its bundled original.

## Sources and contributions

- The copy-and-own source workflow follows the public shadcn/ui registry model. [shadcn/ui registry](https://ui.shadcn.com/docs/registry)
- Component categories and primary/secondary action hierarchy draw on IBM Carbon's public design guidance. [Carbon repository](https://github.com/carbon-design-system/carbon) · [Button guidelines](https://carbondesignsystem.com/components/button/usage/)
- Tabs and dialogs follow the keyboard and labeling patterns described in the W3C guide. [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) · [Modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

### Dynamic elements from public repositories

- **Uiverse Galaxy** supplies the source patterns for Ripple button, Pulse loader, Play switch, and Bubble tooltip. Their styles use the board's color, spacing, and motion tokens. Each element's Details view links to the original snippet. [Uiverse Galaxy](https://github.com/uiverse-io/galaxy)
- **Magic Grid** powers the Masonry grid demo. Add, remove, or reflow its cards to see the layout move. Standalone HTML exports include Magic Grid 3.4.7. [Magic Grid](https://github.com/e-oj/Magic-Grid)

License notices for both sources are in `third-party/` and included in the corresponding HTML exports. The seven upstream clones in this workspace are stored separately under `work/upstream/`. The other five source repositories are available there for future integration.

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

The included catalog runs offline from `index.html`. Magic Grid is bundled only into the previews and exports that use it.


## Import Android ReelShelf ideas

Open Library → Import ReelShelf JSON and choose an Android export. Library → Reel ideas shows the saved list. Open a component from that list to see its ideas under Details, then switch to Preview to try the interaction. Edit the plan or status in ReelShelf and import the updated file again.

The importer expects schema `reelshelf.patterns.v1`, library `parts-board`, and a `patterns` array. It matches exact component IDs, keeps unlinked ideas for review and skips invalid records, and keeps the newest `updatedAtMs` for each idea ID. Equal timestamps keep the existing record. Files are limited to 5 MB and 2,000 rows. Source text stays plain text. Only HTTPS links without embedded credentials are clickable.

Ideas stay in this browser, separate from component backups. Keep the Android export to restore ideas after moving the board or clearing storage. Importing adds or updates records and never deletes missing ideas. Manual imports and the GitHub inbox are separate. A newer record with the same idea ID takes precedence.

## Stage & Motion

[Open the collection](https://david-gy.github.io/parts-board/#stage-motion) or select Stage & Motion in the sidebar. Choose Compare to tune the colors, spacing and speed of each example.

[DesignBookmark Motion](https://designbookmark.com/motion) inspired Fluted gallery, Rolling quantity and Follow pill. The [Core Workspace brand book](https://koala3353.github.io/tedx-core-workspace/brand-book/#/) inspired Stage light, Stage agenda and Flip ticket. The examples use original code, graphics and sample event details. Opus 5.5, Gemini Neon and Gemini Carbon contributed interaction ideas for the light sweep, counter and gallery respectively.
