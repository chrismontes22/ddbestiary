<script>
  import Icon from '../components/Icon.svelte';
  import SearchBox from '../components/SearchBox.svelte';
  import { loadDungeon } from '../lib/data.js';
  import { DUNGEONS, dungeonByKey, setStarts } from '../lib/dungeons.js';
  import { settings, progress, floorHref, setView } from '../lib/settings.svelte.js';
  import { ui } from '../lib/ui.svelte.js';

  const last = $derived(progress.last && dungeonByKey(progress.last.dungeon) ? progress.last : null);

  // The home-page search covers every dungeon; their data only downloads once you tap the box.
  let sources = $state.raw([]);
  let loading = $state(false);
  function loadAll() {
    if (loading || sources.length === DUNGEONS.length) return;
    loading = true;
    // Use whatever loaded, so one failed download doesn't hide the other dungeons (tapping again retries)
    Promise.allSettled(DUNGEONS.map((d) => loadDungeon(d.key)))
      .then((all) => (sources = all.filter((r) => r.status === 'fulfilled').map((r) => r.value)))
      .finally(() => (loading = false));
  }
</script>

<div class="page home">
  <section class="hero">
    <div class="ff14">FF14</div>
    <h1>Deep Dungeon <span>Floor Guide</span></h1>
    <p class="lede">Every enemy, floor by floor: aggro type, dangerous abilities and what they're weak to, readable at a glance on your phone in the middle of a run.</p>

    <aside class="credit" aria-label="Where the data comes from">
      <span class="credit-eyebrow">Data source</span>
      <p>
        All enemy data, stats, images and research come from
        <strong>Daleven Vindhler</strong>'s
        <a href="https://www.ddcompendium.com" target="_blank" rel="noopener noreferrer">Deep Dungeon Compendium</a>.
        Huge thanks for creating and maintaining it.
      </p>
      <div class="credit-links">
        <a class="btn sm credit-btn" href="https://www.ddcompendium.com" target="_blank" rel="noopener noreferrer">
          Visit ddcompendium.com <Icon name="external" size={15} />
        </a>
        <a class="credit-src" href="https://github.com/djcooke/compendium" target="_blank" rel="noopener noreferrer">Source on GitHub</a>
      </div>
    </aside>
    {#if last}
      {@const d = dungeonByKey(last.dungeon)}
      <a class="resume" href={floorHref(d.key, last.floor)}>
        <span class="resume-text">
          <span class="resume-eyebrow">Continue where you left off</span>
          <span class="resume-main">{d.name} · Floor {last.floor}</span>
        </span>
        <span class="resume-go"><Icon name="arrow-right" size={20} /></span>
      </a>
    {/if}
  </section>

  <div class="home-search">
    <SearchBox {sources} {loading} everyDungeon placeholder="Search every dungeon: floor, enemy or boss…" onactivate={loadAll} />
  </div>

  <h2 class="section-title">Choose a deep dungeon</h2>
  <div class="dungeons">
    {#each DUNGEONS as d (d.key)}
      <article class="dcard" style:--dc="var(--d-{d.key})">
        <a class="dcard-main" href="/{d.key}">
          <span class="dcard-exp">{d.expansion}</span>
          <span class="dcard-name">{d.name}</span>
          <span class="dcard-floors">Floors 1–{d.maxFloor} · {d.maxFloor / 10} sets</span>
          <span class="dcard-go"><Icon name="chevron-right" size={20} /></span>
        </a>
        <div class="dcard-sets" aria-label="Jump to a floor set">
          {#each setStarts(d.maxFloor) as s (s)}
            <a href={floorHref(d.key, s)}>{s}–{s + 9}</a>
          {/each}
        </div>
      </article>
    {/each}
  </div>

  <h2 class="section-title">Read it your way</h2>
  <div class="ways">
    <button type="button" class="way" class:active={settings.view === 'floor'} aria-pressed={settings.view === 'floor'} onclick={() => setView('floor')}>
      <span class="way-icon"><Icon name="page" size={22} /></span>
      <span class="way-title">One floor per page</span>
      <span class="way-desc">Just the floor you're on. Swipe or use the arrows at the bottom to move on.</span>
    </button>
    <button type="button" class="way" class:active={settings.view === 'all'} aria-pressed={settings.view === 'all'} onclick={() => setView('all')}>
      <span class="way-icon"><Icon name="layers" size={22} /></span>
      <span class="way-title">All floors</span>
      <span class="way-desc">All 10 floors of a set on one page. Just keep scrolling down.</span>
    </button>
    <button type="button" class="way" onclick={() => (ui.settings = true)}>
      <span class="way-icon"><Icon name="sliders" size={22} /></span>
      <span class="way-title">More options</span>
      <span class="way-desc">Card style, enemy pictures, your job's difficulty ratings, text size, keep screen on.</span>
    </button>
  </div>

  <footer class="foot">
    <p>
      Enemy data from the <a href="https://www.ddcompendium.com" target="_blank" rel="noopener noreferrer">Deep Dungeon Compendium</a>
      by Daleven Vindhler.
    </p>
    <p class="disclaimer">Unofficial fan project. FINAL FANTASY XIV © SQUARE ENIX CO., LTD.</p>
  </footer>
</div>

<style>
  .hero { display: grid; justify-items: center; text-align: center; gap: 16px; padding: 30px 4px 6px; }
  .ff14 { font-size: clamp(1.5rem, 6vw, 2rem); font-weight: 750; letter-spacing: -0.045em; color: var(--accent); line-height: 1; }
  h1 { font-size: clamp(2.2rem, 9vw, 3.4rem); font-weight: 750; letter-spacing: -0.045em; line-height: 1; }
  h1 span { display: block; color: var(--accent); }
  .lede { max-width: 32rem; color: var(--text-2); font-size: 1.02rem; line-height: 1.55; }

  .resume {
    width: 100%; max-width: 460px; margin-top: 6px;
    display: flex; align-items: center; gap: 14px;
    padding: 14px 14px 14px 18px;
    border-radius: var(--radius);
    background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 15%, transparent), color-mix(in srgb, var(--accent) 4%, transparent));
    border: 1px solid var(--accent-line);
    text-align: left; text-decoration: none !important;
    transition: transform 0.15s, border-color 0.15s;
  }
  .resume:hover { transform: translateY(-1px); border-color: var(--accent); }
  .resume-text { flex: 1; display: grid; gap: 2px; }
  .resume-eyebrow { font-size: 0.72rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent); }
  .resume-main { font-size: 1.05rem; font-weight: 650; letter-spacing: -0.01em; color: var(--text); }
  .resume-go { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: var(--accent-fill); color: var(--accent-ink); }

  .home-search { max-width: 560px; margin: 26px auto 0; }
  .dungeons { display: grid; gap: 12px; }
  @media (min-width: 720px) { .dungeons { grid-template-columns: 1fr 1fr; } }
  .dcard {
    position: relative;
    border-radius: var(--radius);
    background:
      radial-gradient(420px 170px at 100% 0%, color-mix(in srgb, var(--dc) 13%, transparent), transparent 70%),
      var(--surface);
    border: 1px solid var(--card-line);
    box-shadow: var(--shadow-card);
    overflow: hidden;
    transition: border-color 0.2s;
  }
  .dcard:hover { border-color: color-mix(in srgb, var(--dc) 45%, transparent); }
  .dcard-main { position: relative; display: grid; gap: 3px; padding: 18px 52px 12px 18px; color: var(--text); text-decoration: none !important; }
  .dcard-exp { display: inline-flex; align-items: center; gap: 7px; font-size: 0.7rem; font-weight: 650; letter-spacing: 0.09em; text-transform: uppercase; color: var(--dc); }
  .dcard-exp::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--dc); box-shadow: 0 0 10px var(--dc); }
  .dcard-name { font-size: 1.4rem; font-weight: 700; letter-spacing: -0.03em; line-height: 1.15; }
  .dcard-floors { font-size: 0.85rem; color: var(--text-3); }
  .dcard-go { position: absolute; right: 16px; top: 50%; translate: 0 -50%; color: var(--text-3); transition: transform 0.2s, color 0.2s; }
  .dcard-main:hover .dcard-go { color: var(--dc); transform: translateX(3px); }
  .dcard-sets {
    display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none;
    padding: 4px 18px 16px; scroll-padding: 0 18px;
    mask-image: linear-gradient(90deg, transparent, #000 14px, #000 calc(100% - 24px), transparent);
  }
  .dcard-sets::-webkit-scrollbar { display: none; }
  .dcard-sets a {
    flex: none; padding: 6px 11px; border-radius: 999px;
    background: rgb(var(--ink) / 0.04); border: 1px solid var(--border-2);
    color: var(--text-2); font-size: 0.8rem; font-weight: 600; font-variant-numeric: tabular-nums;
    text-decoration: none;
  }
  .dcard-sets a:hover { border-color: var(--dc); color: var(--text); }

  .ways { display: grid; gap: 10px; }
  @media (min-width: 720px) { .ways { grid-template-columns: repeat(3, 1fr); } }
  .way {
    display: grid; align-content: start; gap: 4px; text-align: left;
    padding: 16px; border-radius: var(--radius);
    background: var(--surface); border: 1px solid var(--border-2);
    cursor: pointer; transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
  }
  .way:hover { border-color: var(--border-3); }
  .way.active { border-color: var(--accent); background: var(--accent-soft); box-shadow: inset 0 0 0 1px var(--accent); }
  .way-icon { color: var(--text-3); margin-bottom: 4px; }
  .way.active .way-icon, .way.active .way-title { color: var(--accent); }
  .way-title { font-weight: 650; letter-spacing: -0.01em; }
  .way-desc { font-size: 0.85rem; color: var(--text-3); line-height: 1.45; }

  .credit {
    width: 100%; max-width: 460px;
    display: grid; gap: 8px;
    padding: 14px 16px 15px;
    border-radius: var(--radius);
    border: 1px solid var(--accent-line);
    background: var(--surface);
    box-shadow: var(--shadow-card);
    text-align: left; font-size: 0.88rem; line-height: 1.5; color: var(--text-2);
  }
  .credit-eyebrow { font-size: 0.7rem; font-weight: 650; letter-spacing: 0.09em; text-transform: uppercase; color: var(--accent); }
  .credit strong { color: var(--text); font-weight: 650; }
  .credit-links { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; margin-top: 2px; }
  .credit-btn { color: var(--accent); border-color: var(--accent-line); background: var(--accent-soft); }
  .credit-btn:hover { background: var(--accent-soft); border-color: var(--accent); }
  .credit-src { font-size: 0.82rem; color: var(--text-3); text-decoration: underline; text-underline-offset: 3px; }

  .foot { margin-top: 44px; text-align: center; font-size: 0.82rem; color: var(--text-3); }
  .foot p + p { margin-top: 6px; }
  .disclaimer { font-size: 0.75rem; }
</style>
