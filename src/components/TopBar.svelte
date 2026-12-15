<script>
  import Icon from './Icon.svelte';
  import { ui, here } from '../lib/ui.svelte.js';
  import { settings, setView } from '../lib/settings.svelte.js';
  import { setStartFor } from '../lib/dungeons.js';

  /**
   * One bar for everything. On floor pages it shows the floor you're on (following your scroll in
   * "All floors"). Layout and theme switches only appear on wide screens; on phones they live in
   * Display options.
   */
  let { r } = $props();

  const layoutRoute = $derived(r.name === 'floor' || r.name === 'set');
  const floor = $derived(r.name === 'floor' ? r.floor : r.name === 'set' ? Math.max(r.start, Math.min(r.end, here.floor || r.start)) : 0);
  const setStart = $derived(layoutRoute ? setStartFor(floor) : 1);
  const isBoss = $derived(layoutRoute && floor % 10 === 0);
  const backHref = $derived(layoutRoute ? '/' + r.dungeon.key : '/');
</script>

<header class="topbar">
  <div class="tb">
    {#if r.name === 'home'}
      <a class="brand" href="/" aria-label="Deep Dungeon Floor Guide home">
        <span class="brand-ff">FF14</span>
        <span class="brand-text">Deep Dungeon <b>Floor Guide</b></span>
      </a>
    {:else}
      <a class="icon-btn back" href={backHref} aria-label={layoutRoute ? 'Back to floor sets' : 'Home'}>
        <Icon name="chevron-left" size={22} />
      </a>
      {#if layoutRoute}
        <div class="tb-floor" aria-live="polite">
          <span class="tb-floor-main" class:boss={isBoss}>
            <span class="tb-word">{isBoss ? 'Boss' : 'Floor'}</span>
            <span class="tb-num">{floor}</span>
          </span>
          <span class="tb-sub"><span class="long">{r.dungeon.name}</span><span class="short">{r.dungeon.short}</span> · Floors {setStart}–{setStart + 9}</span>
        </div>
      {:else}
        <div class="tb-title">
          {#if r.dungeon}
            <span class="tb-main"><span class="long">{r.dungeon.name}</span><span class="short">{r.dungeon.short}</span></span>
            <span class="tb-sub">Floors 1–{r.dungeon.maxFloor}</span>
          {:else}
            <span class="tb-main">Deep Dungeon Floor Guide</span>
          {/if}
        </div>
      {/if}
    {/if}

    <div class="tb-actions">
      {#if layoutRoute}
        <div class="seg wide-only" role="group" aria-label="Layout">
          <button type="button" class:active={settings.view === 'floor'} aria-pressed={settings.view === 'floor'} onclick={() => setView('floor')} title="One floor per page">
            <Icon name="page" size={17} /><span>Floor</span>
          </button>
          <button type="button" class:active={settings.view === 'all'} aria-pressed={settings.view === 'all'} onclick={() => setView('all')} title="All 10 floors of the set on one page">
            <Icon name="layers" size={17} /><span>All</span>
          </button>
        </div>
      {/if}
      <button
        type="button"
        class="icon-btn wide-only"
        aria-label={settings.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        title={settings.theme === 'light' ? 'Dark mode' : 'Light mode'}
        onclick={() => (settings.theme = settings.theme === 'light' ? 'dark' : 'light')}>
        <Icon name={settings.theme === 'light' ? 'moon' : 'sun'} />
      </button>
      <button type="button" class="icon-btn wide-only" aria-label="Icon legend" title="Icon legend" onclick={() => (ui.legend = true)}>
        <Icon name="help" />
      </button>
      <button type="button" class="icon-btn opts" aria-label="Display options" title="Display options" onclick={() => (ui.settings = true)}>
        <Icon name="sliders" />
      </button>
    </div>
  </div>
</header>

<style>
  .topbar {
    position: sticky; top: 0; z-index: 40;
    padding-top: var(--safe-top);
    background: var(--surface);
    border-bottom: 1px solid var(--border-3);
    box-shadow: 0 6px 18px -14px rgb(0 0 0 / 0.6);
  }
  .tb {
    height: var(--topbar-h);
    display: flex; align-items: center; gap: 4px;
    padding: 0 max(6px, env(safe-area-inset-right)) 0 max(4px, env(safe-area-inset-left));
  }
  .brand { display: flex; align-items: center; gap: 10px; padding: 0 8px; color: var(--text); text-decoration: none !important; min-width: 0; }
  .brand-ff { flex: none; font-weight: 650; font-size: 0.98rem; letter-spacing: -0.01em; color: var(--accent); }
  @media (max-width: 400px) { .brand-ff { font-size: 0.9rem; } }
  .brand-text { font-weight: 550; font-size: 0.98rem; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .brand-text b { color: var(--accent); font-weight: 650; }

  .tb-title, .tb-floor { flex: 1; min-width: 0; display: grid; line-height: 1.2; padding-left: 2px; }
  .tb-main { font-weight: 650; font-size: 0.96rem; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tb-sub { font-size: 0.75rem; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }

  .tb-floor-main { display: flex; align-items: baseline; gap: 8px; line-height: 1.05; }
  .tb-word { font-size: 1rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text); }
  .tb-num { font-size: 1.9rem; font-weight: 850; letter-spacing: -0.03em; color: var(--accent); font-variant-numeric: tabular-nums; }
  .boss .tb-word, .boss .tb-num { color: var(--boss); }

  .short { display: none; }
  .tb-actions { margin-left: auto; display: flex; align-items: center; gap: 2px; }
  .opts { color: var(--text); }

  .seg {
    display: flex; padding: 3px; gap: 2px; margin-right: 4px;
    border-radius: 12px; background: rgb(var(--ink) / 0.04); border: 1px solid var(--border-2);
  }
  .seg button {
    display: inline-flex; align-items: center; gap: 6px;
    height: 32px; padding: 0 12px;
    border: 0; border-radius: 9px; background: none;
    color: var(--text-3); font-weight: 600; font-size: 0.84rem; cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }
  .seg button:hover { color: var(--text); }
  .seg button.active { background: var(--surface-3); color: var(--accent); box-shadow: var(--shadow-sm), inset 0 1px 0 rgb(var(--ink) / 0.05); }

  /* Phones: just back · floor · options. Layout, theme and legend are in Display options. */
  @media (max-width: 719px) {
    .wide-only { display: none; }
  }
  @media (max-width: 520px) {
    .long { display: none; }
    .short { display: inline; }
  }
  @media (max-width: 400px) {
    .brand-text { font-size: 0.9rem; }
  }
</style>
