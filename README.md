# [schlosser.io](https://schlosser.io)

Astro builds the entire site into `dist/`. The web server only needs to serve files and directory indexes.

## Local development

Install Node 22.23.4 or newer and GraphicsMagick (`brew install graphicsmagick` on macOS). Run the commands from the repository root.

```sh
npm ci
npm run dev
```

The first run generates four sizes for each original. Allow several minutes and about 2 GiB for the cache. Later runs reuse current files. Development watches content, components, styles and data. Restart after adding or replacing image files to refresh the cache and dimensions.

- `npm run lint` checks JavaScript, TypeScript, Astro and MDX.
- `npm run lint:fix` applies ESLint fixes, including two-space indentation inside `<Photos>`. VS Code also runs ESLint fixes on explicit MDX saves.
- `npm run format` formats scripts and templates. `npm run format:check` checks without writing. Both exclude authored content to preserve photo rows.
- `npm run check` checks the Astro components and TypeScript.
- `npm test` exercises image markup, captions, grid conversion, and error handling.
- `npm run build` creates a self-contained static site, including the original photos.
- `npm run preview` serves that build locally.

Niteshift installs the recommended VS Code extensions and selects Niteshift Nite with chat-style YAML colors (Ayu Mirage Unbordered is also installed) for this workspace. If the editor was already open, run **Developer: Reload Window**. Local VS Code users can install the workspace recommendations without changing their theme.

## Deployment

The [Site workflow](.github/workflows/site.yml) runs lint, formatting checks, tests, Astro checks and a static build on pull requests and pushes to `main`. A new build cancels an older build for the same pull request or branch. To redeploy manually, select **Actions → Site → Run workflow** on `main`.

After a successful build on `main`, the deploy job checks the commit against `main` before downloading the site and again before publishing. If `main` has moved on, the job skips publishing without failing. Once a transfer starts, new pushes let it finish while the next build runs.

The workflow caches resized images with a list of the original files and their Git blob IDs. If the originals change, it restores the latest available cache made with the same asset script and regenerates only changed or missing images. Deleted photos are removed from the restored cache. The `npm test` step logs how many images were reused and rebuilt. A new asset script or an empty cache requires a full resize.

### One-time VPS setup

1. Create a dedicated Ed25519 key for Actions. Restrict the key on the VPS to `rrsync` rooted at `/srv/schlosser.io/public_html/`. For example, prefix its entry in `authorized_keys` with `restrict,command="/usr/bin/rrsync -wo /srv/schlosser.io/public_html"` if that is the installed path. Remove `-no-del` from an existing forced command so it permits deletion. The workflow targets `./` relative to that root. An unrestricted key could delete files in the account's home directory. The VPS needs rsync and SSH reachable from GitHub-hosted runners.
2. In [Settings → Environments](https://github.com/schlosser/schlosser.io/settings/environments), create `production`. Under **Deployment branches and tags**, choose **Selected branches and tags** and add only the branch `main`.
3. Set these values in that environment before merging. The runner has no access to your local SSH alias `dan`. Use `ssh -G dan` to look up the hostname, user and port.

| Setting | Kind | Value |
| --- | --- | --- |
| `VPS_HOST` | Variable | Hostname or IPv4 address |
| `VPS_USER` | Variable | Deployment account on the VPS |
| `VPS_PORT` | Variable | Optional SSH port, defaults to 22 |
| `VPS_SSH_KEY` | Secret | Complete private key for the dedicated account, with line breaks and no passphrase |
| `VPS_KNOWN_HOSTS` | Secret | Verified OpenSSH host key line for `VPS_HOST`, using `[host]:port` for a nonstandard port. Confirm the fingerprint against the VPS console. |

The deploy job downloads the site built by CI and mirrors it over SSH. **Everything under `public_html/` that is absent from `dist/` is deleted at the end of the transfer**, including hidden files. Keep server-managed files outside that directory. Checksums avoid uploading unchanged photos when checkout timestamps change. Transfers run one at a time. A missing credential or mismatched host key stops the transfer.

For a manual deployment using the original unrestricted `dan` SSH alias, preview the changes first. Review the deletion list and remove `--dry-run` to publish.

```sh
npm run build
rsync --dry-run --itemize-changes --recursive --checksum --delay-updates \
  --delete-delay --stats -- dist/ dan:/srv/schlosser.io/public_html/
```

For another static host, publish the contents of `dist/` with directory indexes enabled. The generated HTML includes the old redirect pages. No Ruby, Node process, host-specific redirects or CMS are required at runtime.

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

Images are resized by height to 20, 400, 800 and 1600 pixels. GIFs keep their original dimensions. The viewer requests the original on demand. Keep generated sizes, `public/img`, `public/css`, and `src/generated` out of Git.

## Migration verification

The one-time conversion and independent checks are in `scripts/migration/`. The old renderer is needed only to reproduce the migration. After building, with Git history, Ruby and Bundler available, run this in a clean checkout of the migration branch.

```sh
scripts/migration/snapshot.sh /tmp/schlosser-baseline
node scripts/migration/assets.mjs
```

Use a new directory. The script exports the original Git tree there, runs the pinned Jekyll bundle, then converts only the rendered document bodies. It compares the resulting files to the checked-in content and compares the original pages with the static build. It writes a per-photo audit to `shuffle.json`. The HTML comparison checks parsed structure, attributes, text, headings, links, captions, metadata, scripts, media order, IDs and literal code. It normalizes ordinary whitespace, numeric precision of aspect ratios, the CSS cache query, a malformed attribute, and the removed call to the unavailable font observer. RSS item summaries are checked against the original page descriptions because the old feed included full HTML fragments and lists. All other feed fields are compared directly. Shuffle data is checked separately against actual target IDs and photo paths.

For a browser comparison, serve the original site with its original CSS, JS, fonts and image mount, then run `node scripts/migration/browser.mjs <old-origin> <new-origin>` with agent-browser installed. It measures rendered text and layout at desktop and phone widths. Keep the two test servers local. Third-party embeds and MathJax need network access.

To audit pre-existing broken links separately, run `node scripts/migration/links.mjs <old-site> dist links.json` against the original development build with CSS, fonts and JS present. To verify a fresh image cache against the build, pass its image directory as a second argument to `node scripts/migration/assets.mjs dist <image-directory>`.
