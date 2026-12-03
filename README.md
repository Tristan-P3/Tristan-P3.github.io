# tristan-p3.github.io

Personal site: everything on one screen (intro, projects, toolbox), with the full CV and project
details opening on top. Link straight to the CV with `/#cv`. Built with Vite and React.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173, updates live as you edit
```

## Where the content lives

| What | File |
| --- | --- |
| Name, headline, experience, education, skills, languages, interests, the CV text | `src/data/resume.json` (a Reactive Resume export) |
| Tagline, photo, PDF link, project tiles with videos | `src/data/site.json` |
| Videos, posters, photo | `public/media/` |
| tp3 logo (sources, not published) | `design/logo/`. The icons and link-preview image made from `tp3_high_square_full.png`: `public/favicon.ico`, `apple-touch-icon.png`, `og-image.png` |
| Look and feel | `src/styles.css` |
| MonoMix, your own font | `public/fonts/monomix/` |
| Contact link icons (Bootstrap Icons, MIT) | `src/components/Icons.jsx` |
| The shuriken game under the CV button (its speeds and sizes are at the top) | `src/components/Shuriken.jsx` |

### Keeping the CV in sync with rxresu.me

1. On rxresu.me: open the resume → **Share** → make it public and copy the link.
2. Put the link in `src/data/site.json` → `"rxresume": "https://rxresu.me/<username>/<slug>"`.
3. `npm run sync` pulls it into `src/data/resume.json`. With `npm run dev` running, the page updates as soon as the file changes.

Every build runs the sync first (falling back to the committed file if rxresu.me can't be reached).
The GitHub Action in `.github/workflows/deploy.yml` builds and deploys on every push to `main` and on the
1st of each month, so CV edits on rxresu.me reach the live site within a month; use
**Actions → Deploy → Run workflow** to publish immediately.

Not using the public link? Export JSON from rxresu.me and save it as `src/data/resume.json`.
Both the current (v5) and older (v4) export formats work.

### Projects

Every project is a tile; clicking one opens the full write-up. Projects come from two places:

- **Reactive Resume:** the Projects section of your CV. A name like `Chatbot (Master's Thesis)` shows
  "Master's Thesis" as the small label above the title, and a `Stack: Python, Neo4j` line becomes tags.
  These get a generated animated cover.
- **`src/data/site.json` → `"projects"`:** anything with a video clip (`name`, `eyebrow`, `description`,
  `tags`, `video`, `poster`, `link`, `cta`; `"pixelArt": true` keeps pixel art crisp). A project with
  nothing to show yet can take `"cover": "tower"` instead of a clip: a dim, foggy tower (Tower of Babel).

`"featured"` in `site.json` picks the large tile: any part of a project's name or label (now `"Thesis"`).

`"chats"` in `site.json` gives a project an animated cover instead of the network one: a question types
itself out, then the query the model writes for it, then the answer. Keyed the same way as `"featured"`:

```json
"chats": { "Thesis": { "ask": "Which projects does Anna manage?", "query": "MATCH ... RETURN p", "answer": "3 rows · ..." } }
```

The query breaks onto a new line before `WHERE`, `WITH`, `RETURN`, `ORDER BY` and `LIMIT`, and the
text is sized so the longest line spans the tile, so shorter lines mean bigger text. Keep each line under
~50 characters.

To add a gameplay clip, convert the GIF to MP4 first (about 50× smaller):

```bash
ffmpeg -i clip.gif -an -movflags +faststart -pix_fmt yuv420p \
  -vf "scale='trunc(min(720,iw)/2)*2':-2" -c:v libx264 -crf 25 public/media/name.mp4
ffmpeg -ss 1 -i public/media/name.mp4 -frames:v 1 -c:v libwebp -quality 80 public/media/name.webp
```

### MonoMix

Your name, the headline, dates, labels, tags, links, buttons and the thesis cover use MonoMix
(`--mono` in `src/styles.css`). Project titles use Instrument Serif, and running text uses Inter. To use
MonoMix everywhere, set `--sans: var(--mono);`.

`public/fonts/monomix/` holds the Latin layer of the MonoMix web pack, copied unchanged, with
its licenses (keep them with the fonts). The site is all Latin text, so only
`dejavu-mono-latin-400-normal.woff2` (143 KB) is downloaded. To update the font, copy the
`dejavu-mono-latin-*.woff2` and `noto-sans-mono-eszett.woff2` files from a new `MonoMix-web.zip`
over these. The Chinese and Korean layers were left out; if the site ever needs them, copy their
`@font-face` rules from the pack's `mono-mix.css` into `monomix.css` along with their files, and add
`'MonoMix CJK', 'MonoMix KR'` to `--mono`.

### Colours

Visitors can pick between two palettes with the two swatches next to the contact links. The choice
is saved in their browser. Light or dark still follows their system setting.

- **Green** (the default): the variables at the top of `src/styles.css`.
- **Logo colours**: the tp3 logo's violet `#07001e` and yellow `#ffff1c`, in the "Logo palette" section
  at the end of `src/styles.css`. The violet is the ink, the dark theme's background and the tile colour.
  The yellow is used only where it stays readable: tile labels, the dark theme's labels, the highlight
  behind "now", selected text, and the buttons, which use the logo's own pairing.

To make the logo colours the default, set `DEFAULT` to `'tp3'` in `src/components/PaletteSwitch.jsx`
and add `data-palette="tp3"` to `<html>` in `index.html`.

## Deploy

Push to `main` and the GitHub Action deploys. `npm run deploy` still works from your machine too.
