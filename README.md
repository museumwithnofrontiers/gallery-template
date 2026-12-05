# gallery-template

Template repository for MWNF **gallery** websites. Every new gallery repo
(`museumwithnofrontiers/<dataset>`, public) is created **once** from this
template — it is never installed as a dependency and never updated in
existing websites.

**Its role.** This template is the starting point for a new gallery, one of
the DXA family. A new exhibition starts from
[`exhibition-template`](https://github.com/museumwithnofrontiers/exhibition-template),
and a new kind of product from
[`website-template`](https://github.com/museumwithnofrontiers/website-template),
the generic scaffold. The three templates stay separate on purpose (decision
D5 of the platform's [architecture reference](https://github.com/museumwithnofrontiers/inventory-app/issues/1510), which also says
what goes where across the packages). The pages, page shell, menu and legacy
redirects every gallery shares come from the DXA family layer, the `/dxa`
entries of `@museumwnf/viewer-core` and `@museumwnf/viewer-layout`; a gallery
keeps its own values, theme, texts and tests.

This template ships as a real, working gallery — carpets' own, as it stood on
2026-09-25 — with the dataset-specific parts turned into placeholders and
`TODO(dataset):` markers. A new gallery starts from something that already
works end to end, and needs its own data swapped in rather than built up from
nothing.

A gallery is a light, static Vue 3 front-end for one published dataset. It
combines these `@museumwnf` packages from npmjs:

| Package | Role |
| --- | --- |
| `@museumwnf/<dataset>-data` | the dataset (JSON + `manifest.json`) |
| `@museumwnf/viewer-core` | application engine (routing, data access, texts, language, shared views) |
| `@museumwnf/viewer-layout` | page structure (`PageShell` + sections, the DXA gallery pages), themed via `theme/tokens.css` |
| `@museumwnf/viewer-i18n` | the shared texts every gallery renders |

---

## Admin — creating a new gallery

This template is **self-service**: you do not need an operator with org
admin rights, unlike `website-template`'s tool-driven flow. You do need a
GitHub account and, from step 3 onward, `gh` installed and logged in
(`gh auth login`).

An operator with admin rights on the organization can do steps 1 to 3 in one
go instead, with viewer-workflows' `tools/new-website.mjs`: it creates the
repository from this template, applies the same settings as the setup script,
replaces the placeholders — the palette from a `--palette` file — installs the
dataset package and opens the first pull request (`--class gallery`; see its
MAINTENANCE.md, "Creating a website"). Both paths end in the same site.

### 0. Before you start: the dataset package

This template does not create a dataset package — that belongs to
`inventory-app`'s own recipe, steps 1–3 of
[`docs/deployment/new-website.md`](https://github.com/museumwithnofrontiers/inventory-app/blob/main/docs/deployment/new-website.md):
look up the collection, write the instance file, and publish
`@museumwnf/<dataset>-data@latest` to npmjs with the `dxa-gallery` exporter.
Have that done and the package's version on hand before step 3 below —
this template refuses to install without it (see `scripts/check-placeholders.js`).

### 1. Use this template

On this repository's GitHub page: **Use this template → Create a new
repository**. Owner: `museumwithnofrontiers`. Name: the dataset key
(kebab-case, e.g. `islamicart`) — this becomes the repo name and the data
package's own `@museumwnf/<name>-data`. Public.

Clone your new repository.

### 2. Run the setup script

From the clone, once:

```bash
./scripts/setup-repo.sh
```

(or `.\scripts\setup-repo.ps1` on Windows). Requires `gh auth login` once,
if you have not already. This enables GitHub Pages, the `main-requires-pr`
ruleset, classic branch protection with the four required CI checks,
auto-merge, delete-branch-on-merge, Dependabot security updates, and extends
the organization's CodeQL default setup to scan this repo's JavaScript. It
is safe to re-run — it only ever tells you what it did or already found in
place — and it writes a `GALLERY_TEMPLATE_SETUP_COMPLETE` repository
variable as its last step, once everything above is confirmed.
`.github/workflows/bootstrap.yml` runs automatically on your first push and
fails loudly, with the exact command to run, if this step was skipped.

### 3. Replace the placeholders

Three tokens appear across `package.json`, `vite.config.js`, `index.html`,
`src/dataset.config.js`, `locales/en.json` and `tests/smoke.test.js`:

- `__DATASET__` — the dataset key from step 1 (e.g. `islamicart`).
- `__SITE_NAME__` — the gallery's human-readable display name (e.g.
  `"Discover Islamic Art"`), as English is the base language of every
  catalogue in the platform.
- `__SITE_NAMESPACE__` — this website's own texts namespace: one lowercase
  word, no hyphens (`carpets`, `waterInIslam`).

Set the gallery's own colours too, the `__PALETTE_…__` placeholders of
`theme/tokens.css` — step 7 says where they are.

Then install the dataset package itself, which writes the real version
range and the lockfile in one step:

```bash
npm install @museumwnf/<dataset>-data@latest
```

`scripts/check-placeholders.js` (a `preinstall` hook) refuses to let `npm
install` proceed while any of the three tokens or a palette colour survive,
and separately catches the placeholder dependency version (`0.0.0-REPLACE-ME`) if step 0
was skipped.

### 4. The curatorial picks

`tests/smoke.test.js` runs the gallery family's smoke test
(`describeGallerySmoke`, from `@museumwnf/viewer-layout/dxa/testing`) with
the records of your own dataset it looks for: the block headed
`// ── TODO(dataset): curatorial picks ─────`. Replace each by inspecting
your own published package (fetch
`https://unpkg.com/@museumwnf/<dataset>-data@latest/items.json`,
`partners.json`, `dynasties.json`, `timeline_events.json`, and their
`translations/*.en.json`, or `npm pack --dry-run` it locally). The comment
beside each pick names the exact selection rule. A pick that plainly does
not exist in your dataset (no item borrowed from Explore Islamic Art
Collections, no dynasty with a translated history) is left `null`, and the
suite skips the test that needs it. Tests of this gallery's own go after the
call.

`src/dataset.config.js`'s `projectColors` needs the same kind of pass (see its
`TODO(dataset):` comment). The Explore-partner notice comes from the package (`notice` on each item);
`src/dataset.config.js` needs no project list for it. A new gallery has no
legacy addresses, so it sets no `legacyPaths`.

**Proof:** `npm run test` and `npm run build` both pass.

### 5. The credits text

The pages themselves — what the results page filters on, which fields an
item sheet shows — are the family's, the same on every gallery, and need
nothing here. Replace `__SITE_NAMESPACE__.credits.body` in `locales/en.json`
with your own credits text once the texts PR (below) extracts it — until
then it carries a placeholder marker, which is expected.

### 6. Texts

This gallery's editorial copy — the About page body, the credits page —
comes from `scripts/site-i18n` (in the `inventory-app` checkout), not
written here. See `docs/deployment/new-website.md` step 5. The extraction
writes `locales/<lang>.json`; copy it in, keeping `__SITE_NAMESPACE__` (now
your real namespace) as the key prefix.

### 7. Theme

Set the gallery's palette: the five colours of `theme/tokens.css` are
placeholders (`__PALETTE_…__`) until you do, and `npm install` refuses to run
while one is left. They are legacy's own, in inventory-app's
`.legacy-code/dxa-client/src/sites/<code>/_variables.scss` (`<code>` is the
gallery's subdomain in `.legacy-code/dxa-client/environment/config.sh`). The
gallery family's theme reads them; see "Webdesigner — theming the website"
below for the rest.

### 8. Merge, record and discover

Merge your changes to `main` — the deploy workflow publishes to
`https://museumwithnofrontiers.github.io/<dataset>/`. Then, back in
`inventory-app`: record this site as a `.new-architecture/<dataset>`
submodule (recipe step 7) and run the discovery check (step 8) — see
`docs/deployment/new-website.md`.

---

## Translator — editing the website's texts

You only need a GitHub account and a browser. The files under `locales/`
hold **this website's own texts**, one file per language — `en.json` is
English, `fr.json` French, and so on.

Texts shared with the other galleries — the labels of an item sheet, the
navigation, the buttons — are not here: they live in
[`viewer-i18n`](https://github.com/museumwithnofrontiers/viewer-i18n) and
are edited there, the same way. This website can override any of them by
writing the same entry name in its own file. The museum content itself
arrives already translated and is not edited anywhere.

1. **Open the folder.** Bookmark this link on the website's GitHub page:
   `locales/`. Click the language file you want to change.
2. **Click the pencil** (✏️, top right of the file view). The file opens
   in an editable text box. Change only the text between the second pair of
   quotation marks on a line — the part before the colon is the name of the
   entry and must stay exactly as it is.
3. **To start a new language**, open `en.json`, copy all of its content,
   then create the new file (Add file → Create new file) named with the
   two-letter language code, e.g. `ar.json`, paste, and translate the texts.
   A language does not have to be complete: anything you have not
   translated shows in English.
4. **Click "Commit changes…" then "Propose changes".** GitHub asks nothing
   else — it saves your edit as a proposal.
5. **Wait for the automatic check.** After a minute or two, the proposal
   page shows a green tick and your change goes live on the website by
   itself a few minutes later. If something is off, a comment appears
   explaining in plain language what to fix — edit again on the same page
   and the check reruns.

A text is **just text**, formatted with Markdown if you want: `**bold**`,
`*italic*`, `[a link](https://example.org)`. It may not contain HTML tags,
and it may not contain `{` or `}` — nothing is ever inserted into a text,
so a number or a date is placed next to it by the website rather than
inside it.

---

## Webdesigner — theming the website

The website's whole visual identity lives in the `theme/` folder:
`tokens.css` (the palette, and any token that differs from the family's
theme), `overrides.css` (escape hatch) and `assets/` (logo, banner, sponsor
images). The palette is the five colours at the top of `tokens.css` (step 7
above): the gallery family's theme, `@museumwnf/viewer-layout/dxa/gallery.css`,
reads them for every surface, text and border, so a colour change is made
there once. Any token of that theme set again in `tokens.css` wins over it.

Small changes can be made straight in the browser with the pencil button,
like the translator flow above — styling changes are reviewed, they do not
merge automatically. For real design work, use the live preview:

1. **One-time setup:**
   - Install **Docker Desktop** (docker.com) and **GitHub Desktop**
     (desktop.github.com), each with default settings.
   - In GitHub Desktop: File → Clone repository → pick this website's repo.
   - No npm login is needed: every `@museumwnf` package installs
     anonymously from npmjs. Nothing in this repository holds a token.
2. **Start the preview:** open a terminal in the folder (GitHub Desktop:
   Repository → Open in Command Prompt) and run:

   ```bash
   docker compose up
   ```

   The first start downloads everything and takes a few minutes; wait until
   a line shows `Local: http://localhost:5173/`, then open
   **http://localhost:5173** in your browser.
3. **Edit `theme/`, watch it live.** Every save refreshes the browser
   automatically. Change the palette in `tokens.css`, or set any token of
   the family's theme there again — every one, and what it does, is listed
   in `node_modules/@museumwnf/viewer-layout/src/tokens.reference.css`; put images
   into `theme/assets/` and reference them from the theme's own CSS (the
   banner comes from the dataset). Anything a token cannot express goes
   into `overrides.css`. A change to a layout component itself is a request for
   the `viewer-layout` package — open an issue there and a developer pairs
   on it.
4. **Propose your changes:** in GitHub Desktop, write a short summary
   bottom left → **Commit** → **Push origin** → **Create Pull Request**
   (opens in the browser → green **Create pull request** button). After a
   colleague approves it, the change merges and deploys by itself. Stop the
   preview with `Ctrl+C` in the terminal when done.

---

## Developer notes

The platform has one architecture, and every website follows it. These are
its rules; each one exists because a site that broke it cost something
real. The pass that imposed them is metanull/inventory-app#1683, and this
template — a real, working gallery — already obeys all eleven.

**1. `src/dataset.config.js` is the whole declaration.** Routes, languages,
shell, media host, outbound links: `galleryConfig` builds them from this
gallery's own values. Before the application mounts, the website reads
nothing from its package but `manifest.json`. `src/main.js` needs no edit
after the placeholders are replaced.

### A gallery website

`galleryConfig(values)` from `@museumwnf/viewer-layout/dxa` returns the whole
configuration of a gallery: the shell, the menu, the banner, the outbound
links, the legacy redirects and every page, through
`standardRoutes('gallery', { pages: true })` — home, the item page, the
timeline entrance, and the platform pages (About, Credits, the search how-to,
the partners list, a partner's profile and objects, the search, timeline and
collection results, the timeline gallery, the collection search form). What
it takes is what differs between galleries: the dataset package, the name,
the address, the project chips, the notice projects and the credits entry.

Every route name and path the family registers is pinned inside
viewer-layout to what every live DXA site already uses — never redeclare
one of them here, or a second declaration of the same address will drift
from the first. A page that has to differ from the family's is this
gallery's own component, registered on the same route name as an override of
what `galleryConfig` returns; a page every gallery needs changed is a change
to `@museumwnf/viewer-layout/dxa`.

Full page, prop and slot detail: viewer-layout's README,
["DXA family pages"](https://github.com/museumwithnofrontiers/viewer-layout#dxa-family-pages).

**2. Records and translations come from viewer-core, lazily.** `entityRef`,
`byId`, `loadTranslations`, `translations`, `tr` — the family's data layer
(`@museumwnf/viewer-core/dxa`) is derivation over those and holds no state
of its own. Nothing in `src/` imports `@inventory-data` directly, and
nothing keeps a second cache. In particular, never resolve a language with
an interpolated dynamic import: `` import(`@inventory-data/translations/items.${lang}.json`) ``
cannot be resolved statically, so a bundler pulls in every language of that
entity eagerly. On a large dataset that is a build which never finishes in
CI.

**3. Glossary highlighting is the renderer's.** Pass `[{ id, spelling }]` to
`md`/`mdInline` and viewer-core marks each occurrence while it parses.
Wrapping a `<span>` into the text beforehand puts markup where a record's
text should be, and it is escaped like any other raw HTML.

**4. One site language, negotiated once.** `offeredLanguages()` in the
config decides what the site offers: what the package declares for it, kept
where the items carry content. Never derive it from `manifest.languages`,
which lists every language the project ever touched — most with no
translation file, so the switcher would offer languages whose pages are all
English.

**5. A record's language is not the site's.** An item sheet reads
`useRecordLanguage(record, { entity: 'items' })`: the site language where
the record carries it, English where it does not, the record's first
language otherwise. The visitor may toggle it there, and that toggle never
touches the site language or the address.

**6. Every field is Markdown, escaped in one place.** `md`, `mdInline` and
`mdStrip` are viewer-core's renderers and the only place a
record becomes HTML. A tag that slipped past the importer appears on the
page as the characters it is; when that happens the fix belongs in the
importer, not in a view.

**7. The shell is `@museumwnf/viewer-layout`'s `SiteShell`, from config.**
The family's `GalleryShell` mounts it and fills the `#brand` slot with the
header lockup; the menu, the language switcher and the link lists are built
by `SiteShell` itself from `config.navigation` (see the package's README,
"Site shell"). A shape it cannot express is a request to
[`viewer-layout`](https://github.com/museumwithnofrontiers/viewer-layout),
not a chrome component built here.

**8. One routing convention.** Every route named, sections kebab-case, the
page and all filters in the query, `meta.entities` naming what the view
reads. Addresses the site used to publish go in `legacyRoutes`,
redirect-only. The catch-all is viewer-core's; do not declare a second one.

**9. A website owns its theme, and nothing else.** `theme/tokens.css` for
its palette and what differs from the family's theme. The family's own
stylesheet and smoke test, the layout and the pages belong to
`viewer-layout`, behaviour to `viewer-core`.

**10. CI is thin and pinned.** The workflows below call
`museumwithnofrontiers/viewer-workflows` at an exact version.

**11. A page is composed of platform components, or is the site's own by
choice.** No page here carries a copy of the query state, the pagination, a
facet builder, a date predicate, a field engine, a glossary handler or a
result row: those are viewer-core's, once, and the components are
viewer-layout's.

And on rule 10, the pinned CI:

- CI (`.github/workflows/`) is a set of thin callers of
  [`museumwithnofrontiers/viewer-workflows`](https://github.com/museumwithnofrontiers/viewer-workflows);
  build, test and texts block, ESLint + `npm audit` report, text-only PRs
  validate and auto-merge, a weekly audit opens issues on findings.
- Those callers pin an **exact** `viewer-workflows` version, never a moving
  major tag. New releases arrive as a Dependabot pull request — this site's
  own CI validates a release before it is adopted, and green minor/patch
  bumps auto-merge.
- **`@museumwnf` npm packages are deliberately not managed by Dependabot.**
  They publish publicly to npmjs, which Dependabot can read without a
  token, but `.github/dependabot.yml` still ignores the scope — see the
  comment there. Dependabot still keeps third-party dependencies and GitHub
  Actions current.

## Licence

This package is Content of the MWNF Website under the
[MWNF legal notice](https://www.museumwnf.org/about/legal-notice), which
governs its use (non-commercial, personal, educational and scientific use
is permitted, with attribution and mandatory reporting — see the notice for
the full terms). The notice text also ships in this package as
`LICENSE.md`. Every website scaffolded from this template inherits both the
notice and the `license` field in `package.json`.
