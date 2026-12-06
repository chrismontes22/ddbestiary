<script>
  import Icon from '../components/Icon.svelte';
  import Logo from '../components/Logo.svelte';
  import { DUNGEONS, dungeonByKey, setStarts } from '../lib/dungeons.js';
  import { settings, progress, floorHref, setView } from '../lib/settings.svelte.js';
  import { ui } from '../lib/ui.svelte.js';

  const last = $derived(progress.last && dungeonByKey(progress.last.dungeon) ? progress.last : null);
</script>

<div class="page home">
  <section class="hero">
    <Logo size={64} />
    <h1>Deep Dungeon <span>Floor Guide</span></h1>
    <p class="lede">Every enemy, floor by floor: aggro type, dangerous abilities and what they're weak to, readable at a glance on your phone in the middle of a run.</p>
    {#if last}
      {@const d = dungeonByKey(last.dungeon)}
      <a class="resume" href={floorHref(d.key, last.floor)}>
        <span class="resume-text">
          <span class="eyebrow">Continue where you left off</span>
          <span class="resume-main">{d.name} · Floor {last.floor}</span>
        </span>
        <Icon name="arrow-right" size={22} />
      </a>
    {/if}
  </section>

  <h2 class="section-title">Choose a deep dungeon</h2>
  <div class="dungeons">
    {#each DUNGEONS as d (d.key)}
      <article class="dcard" style:--dc="var(--d-{d.key})">
        <a class="dcard-main" href="/{d.key}">
          <span class="dcard-exp">{d.expansion}</span>
          <span class="dcard-name">{d.name}</span>
          <span class="dcard-floors">Floors 1–{d.maxFloor} · {d.maxFloor / 10} sets</span>
          <span class="dcard-go"><Icon name="chevron-right" size={22} /></span>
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
      <span class="way-desc">Just the floor you're on. Swipe or use the arrows at the bottom to move up a floor.</span>
    </button>
    <button type="button" class="way" class:active={settings.view === 'all'} aria-pressed={settings.view === 'all'} onclick={() => setView('all')}>
      <span class="way-icon"><Icon name="layers" size={22} /></span>
      <span class="way-title">All floors on one page</span>
      <span class="way-desc">Scroll through every floor. Sticky dividers show which floor you're reading.</span>
    </button>
    <button type="button" class="way" onclick={() => (ui.settings = true)}>
      <span class="way-icon"><Icon name="sliders" size={22} /></span>
      <span class="way-title">More options</span>
      <span class="way-desc">Compact or detailed cards, your job's difficulty ratings, text size, keep screen on.</span>
    </button>
  </div>

  <footer class="credits">
    <h2>Credits</h2>
    <p>
      All enemy data, stats, images and research come from the
      <a href="https://www.ddcompendium.com" target="_blank" rel="noopener noreferrer">Deep Dungeon Compendium</a>.
      Huge thanks to <strong>Daleven Vindhler</strong> for creating and maintaining it. Source on
      <a href="https://github.com/djcooke/compendium" target="_blank" rel="noopener noreferrer">GitHub</a>.
    </p>
    <p class="disclaimer">Unofficial fan project. FINAL FANTASY XIV © SQUARE ENIX CO., LTD.</p>
  </footer>
</div>

<style>
  .hero { display: grid; justify-items: center; text-align: center; gap: 14px; padding: 22px 4px 8px; }
  h1 { font-family: var(--font-display); font-size: clamp(2rem, 7vw, 3rem); font-weight: 700; letter-spacing: 0.005em; line-height: 1.05; }
  h1 span { display: block; background: linear-gradient(180deg, #fde68a, var(--accent-2)); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .lede { max-width: 34rem; color: var(--text-2); font-size: 1rem; }

  .resume {
    width: 100%; max-width: 480px; margin-top: 6px;
    display: flex; align-items: center; gap: 14px;
    padding: 14px 18px;
    border-radius: var(--radius);
    background: linear-gradient(135deg, rgb(243 201 79 / 0.18), rgb(243 201 79 / 0.05));
    border: 1px solid var(--accent-line);
    color: var(--accent); text-align: left; text-decoration: none !important;
    transition: transform 0.15s, border-color 0.15s;
  }
  .resume:hover { transform: translateY(-1px); border-color: var(--accent); }
  .resume-text { flex: 1; display: grid; gap: 2px; }
  .resume .eyebrow { color: rgb(243 201 79 / 0.7); }
  .resume-main { font-size: 1.05rem; font-weight: 700; color: var(--text); }

  .dungeons { display: grid; gap: 12px; }
  @media (min-width: 720px) { .dungeons { grid-template-columns: 1fr 1fr; } }
  .dcard {
    position: relative;
    border-radius: var(--radius);
    background:
      radial-gradient(400px 160px at 100% 0%, color-mix(in srgb, var(--dc) 14%, transparent), transparent 70%),
      var(--surface);
    border: 1px solid var(--border);
    overflow: hidden;
    transition: border-color 0.2s, transform 0.2s;
  }
  .dcard::before { content: ''; position: absolute; inset: 0 0 auto 0; height: 3px; background: linear-gradient(90deg, var(--dc), transparent); }
  .dcard:hover { border-color: color-mix(in srgb, var(--dc) 45%, var(--border)); }
  .dcard-main { position: relative; display: grid; gap: 2px; padding: 18px 52px 12px 18px; color: var(--text); text-decoration: none !important; }
  .dcard-exp { font-size: 0.72rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dc); }
  .dcard-name { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; line-height: 1.15; }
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
    background: var(--surface-2); border: 1px solid var(--border);
    color: var(--text-2); font-size: 0.8rem; font-weight: 650; font-variant-numeric: tabular-nums;
    text-decoration: none;
  }
  .dcard-sets a:hover { border-color: var(--dc); color: var(--text); }

  .ways { display: grid; gap: 10px; }
  @media (min-width: 720px) { .ways { grid-template-columns: repeat(3, 1fr); } }
  .way {
    display: grid; align-content: start; gap: 4px; text-align: left;
    padding: 16px; border-radius: var(--radius);
    background: var(--surface); border: 1.5px solid var(--border);
    cursor: pointer; transition: border-color 0.15s, background 0.15s;
  }
  .way:hover { border-color: var(--border-2); }
  .way.active { border-color: var(--accent); background: var(--accent-soft); }
  .way-icon { color: var(--text-3); margin-bottom: 4px; }
  .way.active .way-icon, .way.active .way-title { color: var(--accent); }
  .way-title { font-weight: 700; }
  .way-desc { font-size: 0.85rem; color: var(--text-3); line-height: 1.45; }

  .credits { margin-top: 40px; padding: 20px; border-radius: var(--radius); border: 1px solid var(--border); background: var(--bg-2); text-align: center; font-size: 0.88rem; color: var(--text-2); }
  .credits h2 { font-size: 0.75rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent); margin-bottom: 8px; }
  .credits p + p { margin-top: 8px; }
  .disclaimer { font-size: 0.75rem; color: var(--text-3); }
</style>
