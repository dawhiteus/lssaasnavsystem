# LiquidSpace Product Guides

User guides for the LiquidSpace workplace platform, with shared LiquidSpace branding and one search box that covers every guide.

## What's here

| File | What it is |
|---|---|
| `index.html` | The guides home page: search, a section per product with screen images, and a card for each guide. All its content comes from `guides.json`. |
| `*-user-guide.html`, `*-methodology.html` | The guides. Each is ordinary HTML that you edit directly. |
| `guides.json` | **The registry.** Lists every guide (file, product, title, summary) and the brand text (collection name, tagline, footer, "as of" date). |
| `assets/ls-brand.css`, `assets/ls-brand.js` | Shared header bar, search panel and footer. Change these to change branding on every page at once. |
| `assets/ls-logo.svg` | The LiquidSpace logo used in the header and footer. |
| `assets/search-index.js` | **Generated** by `build.cjs`. Don't edit it by hand. |
| `build.cjs` | Build script (Node, no dependencies). |
| `capture.cjs` | Captures the product screen images in `assets/shots/` from the guides' own recreated screens. |

## Everyday workflow

1. Edit a guide's HTML (text, screens or demos), as before.
2. Rebuild the search index:

   ```bash
   node docs/user-guide/build.cjs
   ```

3. Publish the folder (see below).

To confirm the index is current, for example before publishing or in CI, run:

```bash
node docs/user-guide/build.cjs --check
```

It exits with an error if any guide changed since the last build.

## Common changes

- **Update branding** (logo, collection name, footer line, "as of" date): edit `guides.json` → `brand`, `assets/ls-logo.svg` or `assets/ls-brand.css`, then rebuild.
- **Add a guide:**
  1. Put the HTML file in this folder.
  2. Add an entry to `guides.json`.
  3. Rebuild.

  The build adds the header, footer and search to the new guide by inserting three include lines once. It never changes the guide's content. The new guide then appears on the home page and in search.
- **Change the home page** (headline, intro, product text, highlights, walkthrough links, which screens are shown): edit `guides.json` → `brand`, `sides` and `products`, then rebuild. No HTML changes needed.
- **Refresh the screen images** after a guide's screens change, or after adding a `shots` entry:

  ```bash
  node docs/user-guide/capture.cjs
  ```

  Each shot names a guide and a screen (`stage` is the screen's `id` or `data-scr` in the guide). Needs Google Chrome and Python 3 with Pillow. The build warns if an image is missing.
- **Rename or retitle a guide:** update its entry in `guides.json`, then rebuild.
- **Remove a guide:** delete its entry from `guides.json`, then rebuild.

## What search covers

Every page title, section (`h2`), topic (`h3`/`h4`), FAQ question (`<details><summary>`) and glossary term, together with the text under each. Results link to the nearest anchor (`id`). So new content is searchable as long as it sits under a heading, and a heading or section with an `id` gives search a precise place to jump to.

## Sharing a single file

The guides need this folder, because the header, footer and search load from `assets/`. To email one guide on its own, export self-contained copies:

```bash
node docs/user-guide/build.cjs --standalone
```

Copies with everything inlined are written to `dist/standalone/` (ignored by git).

## Previewing locally

Open the files through a local server rather than double-clicking them, so the shared assets load. For example:

```bash
npx serve docs/user-guide
```

(This is the "Product Guides" entry in `.claude/launch.json`.)

## Publishing

Publish the whole folder as one artifact: `index.html`, the guides and `assets/` (including `assets/shots/`). Links between guides and search then work everywhere. Always rebuild before publishing.
