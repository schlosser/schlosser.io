# [schlosser.io](https://schlosser.io)

Astro builds the entire site into `dist/`. The web server only needs to serve files and directory indexes.

## Local development

Install Node 22.23.4 or newer with Corepack. From the repository root, enable Yarn once and install the dependencies with the version pinned in `package.json`.

```sh
corepack enable yarn
yarn install
yarn dev
```

`yarn dev`, `yarn images` and `yarn images:watch` check for GraphicsMagick (`gm`) before preparing images. On macOS, they run `brew install graphicsmagick` if `gm` is missing. Install Homebrew first or provide `gm` yourself. On other systems, install GraphicsMagick manually (for example, `sudo apt install graphicsmagick` on Ubuntu). Builds and tests also need `gm` but never install it.

The first run generates four sizes for each original. Allow several minutes and about 2 GiB for the cache. Later runs reuse current files. After the initial pass, `yarn dev` watches `_img/res/raw/` and its subfolders in the background. Add, replace, rename or remove a JPEG, PNG or GIF and the watcher updates its sizes and dimensions, then refreshes the page. Ctrl+C stops the server and watcher together.

- `yarn images` prepares photos and updates their dimensions without starting the server. It shows how many originals are done, how many needed resizing, elapsed time and the longest-running image. If interrupted, run it again to reuse completed sizes.
- `yarn images:watch` does the same initial pass and keeps watching for changes without starting Astro. Use it when `yarn dev` isn't already running.
- `yarn lint` checks JavaScript, TypeScript, Astro and MDX.
- `yarn lint:fix` applies ESLint fixes, including two-space indentation inside `<Photos>`. VS Code also runs ESLint fixes on explicit MDX saves.
- `yarn format` formats scripts and templates. `yarn format:check` checks without writing. Both exclude authored content to preserve photo rows.
- `yarn check` checks the Astro components and TypeScript.
- `yarn test` exercises image markup, captions, grid conversion, and error handling.
- `yarn build` creates a self-contained static site, including the original photos.
- `yarn preview` serves that build locally.

Niteshift installs the recommended VS Code extensions and selects Niteshift Nite with chat-style YAML colors (Ayu Mirage Unbordered is also installed) for this workspace. If the editor was already open, run **Developer: Reload Window**. Local VS Code users can install the workspace recommendations without changing their theme.

## Travel editor

Start with `yarn dev`. Browse any collection, choose **New post** or **Drafts** in the bottom toolbar, or choose **Edit this post** on a travel article. You can also visit `/__editor/`. Only travel MDX is editable.

The editor trusts a same-origin browser on the local loopback interface. Keep the dev server on a trusted machine. The Niteshift preview also requires a private access code. In that task's terminal run `cat /data/schlosser-travel/access` and paste the result into **Unlock drafts**. Keep the code out of chat and Git. A tab's session lasts 12 hours and expires when the dev server restarts. To rotate access, remove just the access file and restart the service. Other remote origins are denied.

### Write a trip

1. **Details** sets the slug, trip period or dates, publication date, cities, description, optional excerpt and redirects. New photos go in one flat folder, initially `travel/<slug>`. Published slugs and image roots stay fixed. The featured photo supplies the card and default hero. Choose a separate hero for a different crop.
2. **Photos** accepts JPEG, still PNG and GIF files up to 40 MiB and 64 megapixels per frame. Animated GIFs can contain up to 256 megapixels across all frames. Sort immediately while three files upload at a time. Capture time takes precedence, then filename. Click to select, Shift-click for a range, then drag or use **Move to**. Shift+Left or Shift+Right reorders a selection within a group when a selected photo has focus. Use the magnifiers to change the grid size or expand a photo for a closer look. **Set** assigns a featured image or hero. The arrow beside **Insert** sets singles, pairs or triples and whether to include a heading. The heading uses the shared group name or asks for text if there is none. Moving, grouping, sorting or inserting photos clears the selection. Drag a group by its handle or focus its name and press Shift+Up or Shift+Down to reorder it. Group names, trip cities and story headings are independent. Use the organizer's undo and redo buttons for grouping, ordering and naming. **On site** shows existing photos under their original paths.
3. **Review names** lets you edit names over the photos, click a picture to enlarge it, or number the batch by city. Locking a name excludes it from Gemini and numbering and prevents manual edits until you unlock it. **Accept** updates private references. With no selection the review covers all new uploads. To opt into **Suggest names**, set `GEMINI_API_KEY` in the local server environment before starting dev. The Niteshift web service reads the same key from the repository secret store. After you group photos and confirm, the server sends Google Gemini 3.1 Flash-Lite a prompt and a metadata-stripped JPEG of at most 384 pixels per side for each eligible unlocked photo. For GIFs the server sends a still of the first frame. The request omits filenames, cities and originals. Up to four suggestions run in parallel, with a pause and retry on rate limits. **Stop** lets active requests finish and keeps completed suggestions. Suggestions are cached by photo, prompt and model. API charges may apply. Use the retry button or continue manually if the provider fails.
4. **Write** supports paragraphs, headings, subtitles, bold, italic and links. On smaller screens the three view icons share a row with formatting controls. Open **…** for any that don't fit. Use **Toggle photo tray** to drag photos or a group into the story, or insert a selection as singles, pairs or triples with an optional heading. Drop on the left or right of a photo to join a row, or near its top or bottom edge to start a row. Rows hold up to three photos. Click a photo to edit **Alt text** or use **Actions** to set a cover, move photos, split or join rows, change widths, and split or merge groups.
5. **Preview** renders the saved draft at desktop or phone width using the site's article styles and Markdown transforms. **Apply to site** lists validation problems or the exact new public files. Confirm to prepare the referenced images, refresh their variants and dimensions, write `src/content/travel/<slug>.mdx` and open the real Astro article. Review the Git diff, viewer links, Shuffle and RSS before committing. Applying edits the working tree only. Everything under `_img` ships publicly, including the full-resolution copies. New copies are auto-oriented and stripped of metadata. Uploaded originals, unused photos and draft revisions stay private. Removing an already published photo from a story does not delete the file.

### Editing photo groups

- Drag the dotted handle to the left of a group to move all its rows, caption and anchor together. You can also select the handle and press ↑ or ↓. Consecutive groups share a full-width section with a caption per group. Enter in a caption starts a paragraph between groups.
- Select a photo, press → or ← to highlight a gap and press Enter to split there. **Actions → Split group** splits before the selected photo, or after it if it's first. The caption and anchor stay with the first part.
- Delete or Backspace removes the selected story photo. Removing the last photo removes its group and caption. In the tray these keys remove only unused private uploads from the list. Originals stay in private history.
- Use **⌘Z** and **⇧⌘Z** to undo and redo story changes, or tray changes while working in Photos or the side tray. On Windows and Linux use **Ctrl+Z** and **Ctrl+Shift+Z**.

### Saving and recovery

Wait for **Saved** before closing the tab. Reopen from **Drafts** on the same machine or task, or choose **Edit this post** after applying. For an interrupted upload, choose the original files again. The editor detects duplicate content. On a failed save, correct the reported issue and retry. If two tabs conflict, copy out unsaved text before reopening the latest revision.

If a GIF shows **Choose a JPEG or PNG** after an update, the dev server is still running the older upload code. Keep the editor tab open, restart `yarn dev` once, then click **Retry** on the GIF. Unlock the session again if prompted.

If someone edited the article outside the editor, choose **Apply to site → Update draft from site**. The editor uses Git to combine independent changes in the private draft and keeps your tray. If changes overlap, review both versions and choose which whole document to keep, or close the dialog. Review the updated draft and choose **Apply to site** again to change the site. For an exact match already referenced by this article, the confirmation lists whether the editor will reuse a clean photo or remove metadata from an existing copy. Different photos with the same path require distinct names.

The title menu lets you start a fresh copy from the site or restore the previous save within the same site revision. To permanently delete a private draft and all of its uploads and revisions, use **Delete** in Drafts or **Delete draft** in the title menu and confirm. Published posts and public image files stay intact. Unsupported markup appears read-only. The editor never evaluates arbitrary MDX.

Private files live under `/data/schlosser-travel` on Niteshift or `$XDG_DATA_HOME/schlosser-travel` locally (default `~/.local/share/schlosser-travel`). For manual recovery, stop dev and back up the whole draft directory named by the ID in `?draft=`. Its `CURRENT` file names the revision containing `draft.mdx` and `tray.json`. The sidecar's `previous` names the preceding revision. Originals are stored beside the revisions under their SHA-256 hashes. Keep MDX and sidecar together when restoring a revision. Keep backups outside the checkout. Draft history and originals are retained until you delete the draft.

### Production boundary

Only the dev command selects `tools/editor/dev.mjs`. It extends the normal Astro config and adds the toolbar and protected middleware. The editor app bundles on first request. The default build and page layouts have no editor dependency. Run `yarn test` for schema round trips, edits, safety, persistence and provider fixtures. Run `yarn build` and `yarn check:dist` to scan the output. CI also moves the editor away before its direct Astro build and checks the final artifact after linking the photo library.

## Deployment

The [Site workflow](.github/workflows/site.yml) runs lint, formatting checks, tests, Astro checks and a static build on pull requests and pushes to `main`. A new build cancels an older build for the same pull request or branch.

After a successful build on `main`, the deploy job checks the commit against `main` before downloading the site and again before publishing. If `main` has moved on, the job skips publishing without failing. Once a transfer starts, new pushes let it finish while the next build runs.

The workflow restores resized images and a manifest of Git blob IDs and resize settings. The `yarn images` step removes deleted photos, rebuilds changed or missing variants and reports how many photos it reused. On a cache miss or partial match, the workflow saves the result immediately after that step, before styles, tests and the site build.

[Resize settings](scripts/resize-settings.json) apply separately to GIFs and still images. Changing GIF options only rebuilds GIFs. When a code or tool change affects the output without changing those options, bump the affected format's `version`. Keep the cache paths in the workflow in sync with `sizes`.

## Pages

- `src/pages/index.astro` contains the homepage introduction and the six sections in display order. Use `feature` for a lead story and six more cards, or `mini` for four cards.
- `src/pages/[collection]/index.astro` lists all posts in a section.
- `src/pages/[collection]/[slug].astro` renders one post through `Article.astro`.
- `src/pages/[...redirect].astro` generates the legacy redirect pages from `redirect_from` in post front matter.

All four use `src/components/Layout.astro` for the shared page shell.

## Writing

Add a file under `src/content/{travel,writing,projects,teams,talks,lists}/`. A file named `writing/example.md` produces `/writing/example/`. Use Markdown for ordinary prose. Rename the same file to `.mdx` to mix in components. Use `src/pages/` for standalone Astro pages. Keep the slug stable or add the old path to `redirect_from`.

```yaml
---
title: Example
date: 2026-01-01
description: A short summary for search engines and social cards.
excerpt: Optional plain text for the homepage and RSS.
featured_image: teams/ambrook.jpg
hero_style: normal
redirect_from:
  - /old-example/
---
```

Use `hero_image` for a different lead image. The other hero styles are `large`, `full_bleed`, and `none`. Collection order is newest first, with `order` resolving date ties. The homepage and related cards read the same collection. For a trip, include `cities` and either `start_date` and `end_date` or `time_period`. The existing list pages use `table` to select an Astro component backed by files in `_data/`.

Set `background_color` and `highlight_color` in post front matter to override the light-mode page background and the shared color for text selection, code backgrounds and buttons. Both accept CSS colors.

Featured homepage cards show the first 50 words of `excerpt`. RSS uses the whole excerpt for the newest 50 entries. Omit the field to use `description` in both places. The page metadata always uses `description`.

Some imported articles have `format: html` to preserve complex markup literally. Remove the flag when intentionally converting those bodies to Markdown.

## Travel photos

Store originals in `_img/res/raw/`. Set `imageRoot` in front matter to a directory inside that folder. For example, the France and Spain essay uses `imageRoot: travel`. A standalone Markdown image uses the same progressive figure as the Astro component. An empty alt uses the existing filename convention.

In travel MDX, write ordinary Markdown at the left margin. The renderer groups it into a text section. A level-two heading starts a new text section and gets a permalink. For example, `## Seward` gives you `#seward`. Use `###` for a subtitle within the same section without an automatic anchor. Repeated H2 titles get suffixes such as `#seward-1`. To preserve a link when renaming a heading, use `<h2 id="seward">Visiting Seward</h2>`. Use a plain `<section>` for full-width content. Normal text width resumes after `</section>`. Keep an explicit `<section class="text" id="…">` when a published link targets the section itself.

In MDX, consecutive images inside `Photos` form a row. Indent children by two spaces for readability. Leave a blank line between rows. A single image has no grid wrapper. Two images share the width equally and three use thirds. The optional caption accepts inline Markdown.

```mdx
In Seville, we spent the afternoon exploring the palace.

<section>
  <Photos>
    ![](./spain/seville-pattern-stars.jpg)
    ![](./spain/seville-pattern-zip-zags.jpg)

    ![](./spain/seville-pattern-boomerangs.jpg)
    ![](./spain/seville-pattern-diamonds.jpg)
    ![](./spain/seville-pattern-hexagon.jpg)

    <Caption>Each room in the palace had a different tiling treatment. These are just five of the hundreds of different variations.</Caption>
  </Photos>
</section>
```

For per-photo parameters, replace an image line with a self-closing `Figure`. It accepts literal `src`, `alt`, `id`, `class`, `link`, and `target` strings. The default class is `with-viewer`. A linked image can use `class=""` to disable zoom. For exceptional historical row widths use `<Photos sizes="small xl">` with one width per row (`small`, `large`, or `xl`).

```mdx
<Figure src="./spain/seville-pattern-stars.jpg" id="seville-pattern-stars" />
```

The Markdown processor records the images while building the layout. Travel Photos combines that metadata with the heroes and links straight to the corresponding figures. There is no manual Shuffle index. Photo IDs come from the path below `travel/<trip>/`, with the extension removed and slashes replaced by hyphens. For example, `travel/chile/santiago/steps.jpg` gets `#santiago-steps`. When moving or renaming a published photo, use `<Figure src="./new.jpg" id="santiago-steps" />` to keep its link. An empty `id=""` omits the permalink and excludes the image from Shuffle, as with the Ricketts Glen waterfall.

Images are resized by height to 20, 400, 800 and 1600 pixels. GIFs keep their frame timing and loop count. Each size is capped at the source height to avoid enlarging animations. The viewer requests the original on demand. Keep generated sizes, `public/img`, `public/css`, and `src/generated` out of Git.
