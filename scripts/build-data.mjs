#!/usr/bin/env node
/**
 * build-data.mjs — turns the saved Deep Dungeon Compendium pages into app data.
 *
 *   Input : ddcompendium/<dungeon>/<Name> <start>-<end>.html  (+ matching _files/ folder)
 *           (produced by data_retrieval.py — this script never touches the network)
 *   Output: src/data/<dungeon>.json   one file per dungeon, bundled by Vite
 *           src/data/icons.json       icon lookup tables (aggro / warnings / vulns / damage type)
 *           public/img/*.webp         enemy & boss pictures, de-duplicated + compressed
 *           public/icons/*            small UI icons copied as-is
 *           public/_redirects         keeps links to the old site (floors_051-060/floor_55.html) working
 *
 * Usage: npm run data
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as cheerio from 'cheerio';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'ddcompendium');
const OUT_DATA = path.join(ROOT, 'src', 'data');
const OUT_IMG = path.join(ROOT, 'public', 'img');
const OUT_ICONS = path.join(ROOT, 'public', 'icons');
const COMPENDIUM = 'https://www.ddcompendium.com';

export const DUNGEONS = [
  { key: 'potd', name: 'Palace of the Dead', short: 'PotD', maxFloor: 200, sitePath: 'potd_floorsets' },
  { key: 'hoh', name: 'Heaven-on-High', short: 'HoH', maxFloor: 100, sitePath: 'hoh_floorsets' },
  { key: 'eo', name: 'Eureka Orthos', short: 'EO', maxFloor: 100, sitePath: 'eo_floorsets' },
  { key: 'pt', name: "Pilgrim's Traverse", short: 'PT', maxFloor: 100, sitePath: 'pt_floorsets' },
];

const JOBS = ['PLD', 'WAR', 'DRK', 'GNB', 'WHM', 'SCH', 'AST', 'SGE', 'MNK', 'DRG', 'NIN', 'SAM', 'RPR', 'VPR',
  'BRD', 'MCH', 'DNC', 'BLM', 'SMN', 'RDM', 'PCT'];

const WARNINGS = {
  pointblank: 'Point-blank AoE',
  donut: 'Donut AoE',
  directional: 'Directional AoE',
  explosion: 'Enrage / self-destruct',
  gaze: 'Gaze',
  idle: 'Out-of-combat ability',
  idle_gaze: 'Out-of-combat gaze',
  movement: 'Knockback / draw-in / heavy',
  warning: 'Dangerous ability',
};
const AGGRO = { eye: 'sight', ear: 'sound', radar: 'proximity' };
const STATUSES = ['bind', 'heavy', 'sleep', 'slow', 'stun', 'resolution'];

const warnings = [];
const warn = (msg) => { warnings.push(msg); };

// ── helpers ─────────────────────────────────────────────────────────────────
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
const base = (src) => decodeURIComponent(path.basename(src || ''));
const stem = (src) => base(src).replace(/\.[a-z0-9]+$/i, '');
const md5 = (buf) => crypto.createHash('md5').update(buf).digest('hex');

/** "4759" → 4759, "12K" → 12000, "1280K" → 1280000, "?" → null */
function parseAmount(text) {
  const m = clean(text).replace(/,/g, '').match(/^(\d+(?:\.\d+)?)\s*([kKmM]?)/);
  if (!m) return null;
  const mult = { k: 1e3, m: 1e6 }[m[2].toLowerCase()] || 1;
  return Math.round(parseFloat(m[1]) * mult);
}

// ── asset pipeline ──────────────────────────────────────────────────────────
const imageCache = new Map(); // md5 → public url
async function publishImage(absPath) {
  if (!fs.existsSync(absPath)) { warn('missing image ' + absPath); return null; }
  const buf = fs.readFileSync(absPath);
  const hash = md5(buf);
  if (imageCache.has(hash)) return imageCache.get(hash);
  const name = stem(absPath).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + hash.slice(0, 8) + '.webp';
  const out = path.join(OUT_IMG, name);
  let meta;
  if (!fs.existsSync(out)) {
    const img = sharp(buf);
    meta = await img.metadata();
    await img.resize({ width: 640, withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(out);
  }
  const m = await sharp(out).metadata();
  const entry = { src: '/img/' + name, w: m.width, h: m.height };
  imageCache.set(hash, entry);
  return entry;
}

const iconCache = new Map(); // filename → md5
function publishIcon(absPath) {
  const name = base(absPath);
  if (!fs.existsSync(absPath)) { warn('missing icon ' + absPath); return null; }
  const buf = fs.readFileSync(absPath);
  const hash = md5(buf);
  const prev = iconCache.get(name);
  if (prev && prev !== hash) {
    // Same filename, different artwork — keep the first, but tell the maintainer.
    warn('icon ' + name + ' differs between floor sets (kept first copy)');
    return '/icons/' + name;
  }
  if (!prev) {
    iconCache.set(name, hash);
    fs.copyFileSync(absPath, path.join(OUT_ICONS, name));
  }
  return '/icons/' + name;
}

// ── HTML sanitising (notes / intro text) ────────────────────────────────────
const ALLOWED = new Set(['p', 'ul', 'ol', 'li', 'a', 'br', 'em', 'strong', 'b', 'i', 'code']);
function makeSanitizer(ctx) {
  return function sanitize($, el) {
    const $el = $(el).clone();
    $el.find('*').each((_, node) => {
      const tag = node.tagName;
      const $n = $(node);
      if (tag === 'img') {
        // Inline warning icon → small marker; anything else → drop
        const s = stem($n.attr('src'));
        if (WARNINGS[s]) $n.replaceWith('<span class="inline-warn" data-warn="' + s + '"></span>');
        else $n.remove();
        return;
      }
      if (!ALLOWED.has(tag)) { $n.replaceWith($n.html() || ''); return; }
      const attrs = { ...node.attribs };
      for (const a of Object.keys(attrs)) $n.removeAttr(a);
      if (tag === 'a') {
        const href = rewriteHref(attrs.href || '', ctx);
        if (!href) { $n.replaceWith($n.html() || ''); return; }
        $n.attr('href', href.url);
        if (href.external) { $n.attr('target', '_blank'); $n.attr('rel', 'noopener noreferrer'); }
      }
    });
    return clean($.html($el)).replace(/>\s+</g, '><');
  };
}

function rewriteHref(href, ctx) {
  if (!href || href.startsWith('?') || href.startsWith('#')) return null; // in-page enemy anchors on the old site
  if (/^https?:/i.test(href)) return { url: href, external: true };
  const file = base(href);
  const floorset = file.match(/^(\d{3})\.html$/);
  if (floorset) return { url: '/' + ctx.dungeon.key + '/' + parseInt(floorset[1], 10), external: false };
  if (/\.(png|jpe?g|webp|gif)$/i.test(file)) {
    ctx.pendingImages.push(file);
    return { url: '__IMG__' + file, external: true };
  }
  if (file.endsWith('.html')) return { url: COMPENDIUM + '/' + file, external: true };
  return null;
}

// ── parsing one floor-set page ──────────────────────────────────────────────
async function parseFloorSet(dungeon, htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const $ = cheerio.load(html);
  const filesDir = htmlPath.replace(/\.html$/, '_files');
  const asset = (src) => path.join(filesDir, base(src));
  const m = path.basename(htmlPath).match(/(\d+)-(\d+)\.html$/);
  if (!m) throw new Error('Cannot read floor range from ' + htmlPath);
  const start = +m[1];
  const end = +m[2];
  const ctx = { dungeon, pendingImages: [] };
  const sanitize = makeSanitizer(ctx);

  // Intro paragraphs + set stats (everything in #main before the first <h2>)
  const introParts = [];
  const stats = [];
  for (const el of $('#main').children().toArray()) {
    if (el.tagName === 'h2') break;
    const $el = $(el);
    if (el.tagName === 'h1' || $el.hasClass('clearfix')) continue;
    if ($el.hasClass('attributeList')) {
      $el.find('label').each((_, l) => {
        const label = clean($(l).clone().children().remove().end().text()).replace(/:$/, '');
        const value = clean($(l).find('span').text());
        if (label) stats.push({ label, value });
      });
      continue;
    }
    if (el.tagName === 'p' || el.tagName === 'ul') introParts.push(sanitize($, el));
    else warn(dungeon.key + ' ' + start + ': unexpected intro element <' + el.tagName + '>');
  }

  // Enemy table rows (one per enemy, aligned with gallery items by index)
  const rows = $('table.enemyList > tbody > tr').toArray();
  const gallery = $('div.galleryItem').toArray();
  const galleryImgs = $('#galleryContainer div.imagePane img.galleryImage').toArray();
  if (gallery.length !== rows.length || galleryImgs.length !== rows.length) {
    warn(dungeon.key + ' ' + start + ': table/gallery size mismatch');
  }

  const enemies = [];
  for (let i = 0; i < rows.length; i++) {
    const $tr = $(rows[i]);
    const name = clean($tr.find('td.textCell').text());
    // the row links to ?enemy=N — use it to find the right gallery entry (names can repeat!)
    const hrefIdx = +(($tr.find('td.textCell a').attr('href') || '').match(/enemy=(\d+)/) || [])[1];
    const gi = Number.isInteger(hrefIdx) && gallery[hrefIdx] ? hrefIdx : i;
    const $g = $(gallery[gi]);

    const floors = [];
    const patrol = [];
    $tr.find('td.enemyFloorIn').each((_, td) => {
      const f = +$(td).attr('data-floor');
      floors.push(f);
      if ($(td).find('img[alt="Patrol"]').length) patrol.push(f);
    });

    const aggroImg = $tr.find('td.agroCell img, td.aggroCell img').first();
    const aggro = AGGRO[stem(aggroImg.attr('src'))] || null;
    if (aggroImg.length) publishIcon(asset(aggroImg.attr('src')));
    if (!aggro) warn(dungeon.key + ' ' + start + ': no aggro for ' + name);

    const iconCells = $tr.find('td.iconCell').toArray();
    const warnKeys = [];
    $(iconCells[0]).find('img').each((_, img) => {
      const k = stem($(img).attr('src'));
      if (!WARNINGS[k]) warn('unknown warning icon ' + k);
      publishIcon(asset($(img).attr('src')));
      warnKeys.push(k);
    });

    const vulns = {};
    iconCells.slice(1).forEach((td) => {
      const img = $(td).find('img');
      if (!img.length) return;
      const s = stem(img.attr('src'));
      const mm = s.match(/^([a-z]+?)(?:_(immune|unknown))?$/);
      if (!mm || !STATUSES.includes(mm[1])) { warn('unknown vuln icon ' + s); return; }
      publishIcon(asset(img.attr('src')));
      vulns[mm[1]] = mm[2] === 'immune' ? 'immune' : mm[2] === 'unknown' ? 'unknown' : 'vulnerable';
    });

    const difficulty = {};
    $tr.find('td.difficultyCell').each((_, td) => {
      const job = ($(td).attr('class') || '').split(/\s+/).find((c) => /^job[A-Z]{3}$/.test(c));
      const val = clean($(td).text());
      if (job && val && val !== '?') difficulty[job.slice(3)] = val;
    });

    const hp = clean($tr.find('td.hpCell').text());
    const aa = clean($tr.find('td.attackCell').text());

    // Gallery: auto-attack damage type + note, abilities, notes, picture
    let aaType = null;
    let aaNote = '';
    $g.find('.attributeList label').each((_, l) => {
      if (!/Auto-attack/i.test($(l).text())) return;
      const img = $(l).find('img').first();
      if (img.length) { aaType = damageType(img.attr('alt')); publishIcon(asset(img.attr('src'))); }
      const note = clean($(l).text()).match(/\(([^)]+)\)\s*$/);
      if (note) aaNote = note[1];
    });

    const abilities = parseAbilities($, $g.find('table').first(), asset);
    const notes = parseNotes($, $g, sanitize);

    const imgEl = galleryImgs[gi];
    const image = imgEl ? await publishImage(asset($(imgEl).attr('src'))) : null;

    enemies.push({
      id: i,
      name,
      image,
      floors,
      patrol,
      aggro,
      hp,
      hpValue: parseAmount(hp),
      aa,
      aaValue: parseAmount(aa),
      aaType,
      aaNote,
      warnings: warnKeys,
      vulns,
      difficulty,
      abilities,
      notes,
    });
  }

  // Mimics and the rare spawns listed after them get their own group
  const firstMimic = enemies.findIndex((e) => /mimic/i.test(e.name));
  enemies.forEach((e, i) => { e.special = firstMimic !== -1 && i >= firstMimic; });

  // Boss
  const bossH2 = $('h2').filter((_, h) => /^\s*Boss/i.test($(h).text())).first();
  const bossName = clean(bossH2.text()).replace(/^Boss\s*:?\s*/i, '');
  const pane = $('#bossPane');
  let boss = null;
  if (pane.length) {
    const img = pane.find('img.surfaceImage').first();
    let hpB = '';
    let aaB = '';
    let aaTypeB = null;
    pane.find('> .surfacePane > .attributeList label, .attributeList label').each((_, l) => {
      const t = clean($(l).text());
      if (/^HP/i.test(t)) hpB = clean($(l).find('span').text() || t.replace(/^HP:?/i, ''));
      if (/^Auto-attack/i.test(t)) {
        aaB = t.replace(/^Auto-attack:?/i, '').trim();
        const im = $(l).find('img').first();
        if (im.length) { aaTypeB = damageType(im.attr('alt')); publishIcon(asset(im.attr('src'))); }
      }
    });
    const surface = pane.find('.surfacePane').first();
    const notesH4 = surface.children('h4').filter((_, h) => /^Notes/i.test(clean($(h).text()))).first();
    const notesUl = notesH4.length ? notesH4.nextAll('ul').first() : null;

    const jobs = {};
    pane.find('div.jobSpecific').each((_, jd) => {
      const job = ($(jd).attr('class') || '').split(/\s+/).find((c) => /^job[A-Z]{3}$/.test(c));
      if (!job) return;
      const $jd = $(jd);
      const firstUl = $jd.children('ul').first();
      const noteItems = firstUl.children('li').toArray().map((li) => clean($(li).text()));
      const hasNotes = noteItems.length && !(noteItems.length === 1 && /^No notes written$/i.test(noteItems[0]));
      const kt = $jd.children('h4').filter((_, h) => /Kill Time/i.test($(h).text())).first();
      const times = kt.length ? kt.nextAll('ul').first().children('li').toArray().map((li) => clean($(li).text()))
        .filter((t) => t && !/^No times recorded$/i.test(t)) : [];
      if (hasNotes || times.length) {
        jobs[job.slice(3)] = { notes: hasNotes ? sanitize($, firstUl[0]) : '', times };
      }
    });

    boss = {
      name: /^none!?$/i.test(bossName) ? null : bossName,
      image: img.length ? await publishImage(asset(img.attr('src'))) : null,
      hp: hpB,
      aa: aaB,
      aaType: aaTypeB,
      abilities: parseAbilities($, surface.children('table').first(), asset),
      notes: notesUl && notesUl.length ? sanitize($, notesUl[0]) : '',
      jobs,
    };
  } else {
    warn(dungeon.key + ' ' + start + ': no boss pane');
  }

  // Images linked from notes (e.g. an add-position diagram)
  const set = { start, end, intro: introParts.join(''), stats, enemies, boss };
  if (ctx.pendingImages.length) {
    let json = JSON.stringify(set);
    for (const file of ctx.pendingImages) {
      const pub = await publishImage(path.join(filesDir, file));
      json = json.split('__IMG__' + file).join(pub ? pub.src : '#');
    }
    return JSON.parse(json);
  }
  return set;
}

function damageType(alt) {
  const a = (alt || '').toLowerCase();
  if (a.includes('physical')) return 'physical';
  if (a.includes('magic')) return 'magic';
  if (a.includes('unique') || a.includes('darkness')) return 'unique';
  return a ? a.replace(/ damage$/, '') : null;
}

function parseAbilities($, $table, asset) {
  if (!$table || !$table.length) return [];
  const out = [];
  $table.find('tr').each((_, tr) => {
    const tds = $(tr).children('td');
    if (tds.length < 3) return;
    const $name = $(tds[0]);
    const warns = $name.find('img').toArray().map((img) => {
      publishIcon(asset($(img).attr('src')));
      return stem($(img).attr('src'));
    }).filter((k) => WARNINGS[k]);
    const dmgImg = $(tds[1]).find('img').first();
    if (dmgImg.length) publishIcon(asset(dmgImg.attr('src')));
    out.push({
      name: clean($name.find('strong').first().text() || $name.text()),
      warnings: warns,
      damage: dmgImg.length ? damageType(dmgImg.attr('alt')) : null,
      potency: clean($(tds[1]).text()),
      effect: clean($(tds[2]).text()),
    });
  });
  return out;
}

function parseNotes($, $scope, sanitize) {
  const h4 = $scope.children('h4').filter((_, h) => /^Notes/i.test(clean($(h).text()))).first();
  if (!h4.length) return '';
  const ul = h4.nextAll('ul').first();
  return ul.length ? sanitize($, ul[0]) : '';
}

// ── main ────────────────────────────────────────────────────────────────────
async function main() {
  for (const dir of [OUT_DATA, OUT_IMG, OUT_ICONS]) {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
  }

  const redirects = [];
  for (const dungeon of DUNGEONS) {
    const dir = path.join(SRC, dungeon.key);
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.html'))
      .sort((a, b) => +a.match(/(\d+)-/)[1] - +b.match(/(\d+)-/)[1]);
    const sets = [];
    for (const f of files) {
      const set = await parseFloorSet(dungeon, path.join(dir, f));
      sets.push(set);
      for (let n = set.start; n <= set.end; n++) {
        const folder = 'floors_' + String(set.start).padStart(3, '0') + '-' + String(set.end).padStart(3, '0');
        // Cloudflare served the old pages both with and without ".html"
        const target = ' /' + dungeon.key + '/' + n + ' 301';
        redirects.push('/' + dungeon.key + '/' + folder + '/floor_' + n + '.html' + target);
        redirects.push('/' + dungeon.key + '/' + folder + '/floor_' + n + target);
      }
    }
    // sanity: sets must be contiguous 1..maxFloor
    sets.forEach((s, i) => {
      if (s.start !== i * 10 + 1 || s.end !== s.start + 9) warn(dungeon.key + ': unexpected set range ' + s.start + '-' + s.end);
    });
    if (sets.length * 10 !== dungeon.maxFloor) warn(dungeon.key + ': expected ' + dungeon.maxFloor / 10 + ' sets, found ' + sets.length);

    const data = { ...dungeon, sets };
    fs.writeFileSync(path.join(OUT_DATA, dungeon.key + '.json'), JSON.stringify(data));
    const nEnemies = sets.reduce((a, s) => a + s.enemies.length, 0);
    console.log(dungeon.name.padEnd(20) + ' ' + sets.length + ' sets, ' + nEnemies + ' enemies');
  }

  // Icon lookup table used by the UI
  const have = (f) => fs.existsSync(path.join(OUT_ICONS, f)) ? '/icons/' + f : null;
  const icons = {
    aggro: { sight: have('eye.svg'), sound: have('ear.svg'), proximity: have('radar.svg') },
    warnings: Object.fromEntries(Object.keys(WARNINGS).map((k) => [k, have(k + '.svg')])),
    warningLabels: WARNINGS,
    warningDescriptions: {
      pointblank: 'Large or untelegraphed point-blank AoE around the enemy',
      donut: 'Large or untelegraphed donut AoE: safe spot is close in',
      directional: 'Large or untelegraphed cone / line AoE',
      explosion: 'High-damage enrage or self-destruct: kill it fast or get away',
      gaze: 'Gaze attack: turn your back to the enemy',
      idle: 'Uses an ability even when it has not noticed you',
      idle_gaze: 'Uses a gaze attack even when it has not noticed you',
      movement: 'Draw-in, knockback, Heavy, or another movement-affecting effect',
      warning: 'Dangerous ability that does not fit the other categories',
    },
    vulns: Object.fromEntries(STATUSES.flatMap((s) => [
      [s + ':vulnerable', have(s + '.png')],
      [s + ':immune', have(s + '_immune.png')],
      [s + ':unknown', have(s + '_unknown.png')],
    ])),
    damage: { physical: have('physical.png'), magic: have('magic.png'), unique: have('unique.png') },
    patrol: have('patrol.svg'),
    jobs: JOBS,
  };
  // patrol icon lives in every _files folder; copy one
  const anyFiles = path.join(SRC, 'potd', 'Palace of the Dead 1-10_files', 'patrol.svg');
  if (!icons.patrol && fs.existsSync(anyFiles)) { publishIcon(anyFiles); icons.patrol = '/icons/patrol.svg'; }
  fs.writeFileSync(path.join(OUT_DATA, 'icons.json'), JSON.stringify(icons, null, 2));

  // Old site → new site redirects (Cloudflare Pages _redirects)
  // Static rules MUST come before dynamic (*, :name) ones: Cloudflare counts every
  // rule after the first dynamic one against the 100-dynamic-redirect limit.
  const legacy = [
    '# Generated by scripts/build-data.mjs - old per-floor URLs to new app routes',
    ...redirects,
    '/floors/* /:splat 301',
  ];
  fs.writeFileSync(path.join(ROOT, 'public', '_redirects'), legacy.join('\n') + '\n');

  const imgBytes = fs.readdirSync(OUT_IMG).reduce((a, f) => a + fs.statSync(path.join(OUT_IMG, f)).size, 0);
  console.log('\nimages: ' + fs.readdirSync(OUT_IMG).length + ' files, ' + (imgBytes / 1048576).toFixed(1) + ' MB');
  console.log('icons : ' + fs.readdirSync(OUT_ICONS).length + ' files');
  console.log('redirects: ' + redirects.length);
  if (warnings.length) {
    console.log('\n' + warnings.length + ' warning(s):');
    [...new Set(warnings)].forEach((w) => console.log('  - ' + w));
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
