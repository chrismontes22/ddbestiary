# Deep Dungeon Floor Guide

A phone-friendly, floor-by-floor companion for the FFXIV Deep Dungeons
(Palace of the Dead, Heaven-on-High, Eureka Orthos, Pilgrim's Traverse).
All enemy data comes from the [Deep Dungeon Compendium](https://www.ddcompendium.com).

**Ways to read it** (switch any time from the top bar or the ⚙ options):

- **One floor per page** (`/potd/54`): big floor number, swipe or tap the arrows to change floor.
- **All floors** (`/potd/51-60`): all 10 floors of a set on one page with sticky floor dividers;
  scroll down to continue, then on to the next set. Old `/potd/all?f=54` links redirect here.
- **At a glance** table at the top of every floor: tap an enemy to bring its card to the top of the
  screen (with a "Back to At a glance" button), or tap a warning icon to see what it means.
- Detailed (default) or compact enemy cards, pictures none (default) / small / large, your job
  (community difficulty ratings + your job's boss tips first), text size,
  and **Keep screen on** so your phone doesn't sleep mid-run.
- **Dark or light theme**: the sun / moon button in the top bar (also under Display options → Appearance).
- **Search** finds floors ("45", "41-50"), enemies and bosses: on the home page across every dungeon,
  on a dungeon's page within that dungeon.

## How it fits together

```
data_retrieval.py      scraper: saves ddcompendium pages into ddcompendium/   (Python)
ddcompendium/          the saved pages (raw input, never served)
scripts/build-data.mjs turns ddcompendium/ into src/data/*.json + public/img/  (Node)
src/                   the website (Svelte 5 + Vite)
public/                static files copied as-is (icons, pictures, _redirects, _headers)
dist/                  build output that Cloudflare Pages serves (not committed)
```

## Running it locally

Needs [Node.js](https://nodejs.org) 20.19+ (22 recommended).

```sh
npm install        # once
npm run dev        # http://localhost:5173 with live reload
npm run build      # production build into dist/
npm run preview    # serve dist/ at http://localhost:4173
```

Tip: `npm run dev -- --host` lets you open it on your phone over Wi-Fi.

## Updating the enemy data

1. Re-scrape (only when the compendium changes): `python data_retrieval.py`. It skips
   pages that already exist, so delete the old `ddcompendium/<dungeon>/` files you want refreshed.
2. Rebuild the app data: `npm run data` (rewrites `src/data/`, `public/img/`, `public/icons/`,
   `public/_redirects`). It prints warnings if the page layout ever changes.
3. Commit and push (see below).

## Deploying (Cloudflare Pages)

Cloudflare project settings (**Workers & Pages → your project → Settings → Build**):

| Setting | Value |
| --- | --- |
| Framework preset | None (or Vite) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | *(leave empty)* |

After that, every push to `main` deploys automatically. Pushes to other branches get preview URLs.

If the project was made with **direct upload** (no Git), run `npm run build` and upload the
`dist` folder via *Create deployment*, or `npx wrangler pages deploy dist`.

Old links from the previous version (e.g. `/potd/floors_051-060/floor_55.html`) are redirected
to the new pages by `public/_redirects`.

## Credits

Enemy data, stats, images and research: [Deep Dungeon Compendium](https://www.ddcompendium.com)
by Daleven Vindhler ([source](https://github.com/djcooke/compendium)).
Unofficial fan project. FINAL FANTASY XIV © SQUARE ENIX CO., LTD.
