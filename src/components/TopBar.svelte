<script>
  import Icon from './Icon.svelte';
  import Logo from './Logo.svelte';
  import { ui } from '../lib/ui.svelte.js';
  import { settings, setView } from '../lib/settings.svelte.js';
  import { setStartFor } from '../lib/dungeons.js';
  import { wake } from '../lib/wakelock.svelte.js';

  let { r } = $props();

  const layoutRoute = $derived(r.name === 'floor' || r.name === 'set');
  const inDungeon = $derived(layoutRoute || r.name === 'dungeon');
  const setStart = $derived(r.name === 'set' ? r.start : r.name === 'floor' ? setStartFor(r.floor) : 1);
  const backHref = $derived(layoutRoute ? '/' + r.dungeon.key : '/');
</script>

<header class="topbar">
  <div class="tb">
    {#if r.name === 'home'}
      <a class="brand" href="/" aria-label="Deep Dungeon Floor Guide home">
        <Logo size={30} />
        <span class="brand-text">Deep Dungeon <b>Floor Guide</b></span>
      </a>
    {:else}
      <a class="icon-btn" href={backHref} aria-label={layoutRoute ? 'Back to floor sets' : 'Home'}>
        <Icon name="chevron-left" size={22} />
      </a>
      <div class="tb-title">
        {#if inDungeon}
          <span class="tb-main"><span class="long">{r.dungeon.name}</span><span class="short">{r.dungeon.short}</span></span>
          {#if layoutRoute}
            <span class="tb-sub">Floors {setStart}–{setStart + 9}</span>
          {:else}
            <span class="tb-sub">Floors 1–{r.dungeon.maxFloor}</span>
          {/if}
        {:else}
          <span class="tb-main">Deep Dungeon Floor Guide</span>
        {/if}
      </div>
    {/if}

    <div class="tb-actions">
      {#if layoutRoute}
        <div class="seg" role="group" aria-label="Layout">
          <button type="button" class:active={settings.view === 'floor'} aria-pressed={settings.view === 'floor'} onclick={() => setView('floor')} title="One floor per page">
            <Icon name="page" size={17} /><span>Floor</span>
          </button>
          <button type="button" class:active={settings.view === 'all'} aria-pressed={settings.view === 'all'} onclick={() => setView('all')} title="All 10 floors of the set on one page">
            <Icon name="layers" size={17} /><span>All</span>
          </button>
        </div>
      {/if}
      {#if wake.supported}
        <button
          type="button"
          class="icon-btn"
          class:on={settings.keepAwake}
          aria-pressed={settings.keepAwake}
          aria-label="Keep screen on"
          title={settings.keepAwake ? 'Screen will stay on (tap to turn off)' : 'Keep screen on'}
          onclick={() => (settings.keepAwake = !settings.keepAwake)}>
          <Icon name="sun" />
        </button>
      {/if}
      <button type="button" class="icon-btn hide-xs" aria-label="Icon legend" title="Icon legend" onclick={() => (ui.legend = true)}>
        <Icon name="help" />
      </button>
      <button type="button" class="icon-btn" aria-label="Display options" title="Display options" onclick={() => (ui.settings = true)}>
        <Icon name="sliders" />
      </button>
    </div>
  </div>
</header>

<style>
  .topbar {
    position: sticky; top: 0; z-index: 40;
    padding-top: var(--safe-top);
    background: rgb(10 11 15 / 0.9);
    backdrop-filter: blur(18px) saturate(160%);
    -webkit-backdrop-filter: blur(18px) saturate(160%);
    border-bottom: 1px solid var(--border-2);
  }
  .tb {
    height: var(--topbar-h);
    display: flex; align-items: center; gap: 4px;
    padding: 0 max(6px, env(safe-area-inset-right)) 0 max(6px, env(safe-area-inset-left));
  }
  .brand { display: flex; align-items: center; gap: 10px; padding: 0 6px; color: var(--text); text-decoration: none !important; min-width: 0; }
  .brand-text { font-weight: 550; font-size: 0.98rem; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .brand-text b { color: var(--accent); font-weight: 650; }
  .tb-title { flex: 1; min-width: 0; display: grid; line-height: 1.2; padding-left: 2px; }
  .tb-main { font-weight: 650; font-size: 0.96rem; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tb-sub { font-size: 0.75rem; color: var(--text-3); white-space: nowrap; font-variant-numeric: tabular-nums; }
  .short { display: none; }
  .tb-actions { margin-left: auto; display: flex; align-items: center; gap: 2px; }

  .seg {
    display: flex; padding: 3px; gap: 2px; margin-right: 4px;
    border-radius: 12px; background: rgb(255 255 255 / 0.04); border: 1px solid var(--border-2);
  }
  .seg button {
    display: inline-flex; align-items: center; gap: 6px;
    height: 32px; padding: 0 12px;
    border: 0; border-radius: 9px; background: none;
    color: var(--text-3); font-weight: 600; font-size: 0.84rem; cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }
  .seg button:hover { color: var(--text); }
  .seg button.active { background: var(--surface-3); color: var(--accent); box-shadow: var(--shadow-sm), inset 0 1px 0 rgb(255 255 255 / 0.05); }

  @media (max-width: 520px) {
    .long { display: none; }
    .short { display: inline; }
    .hide-xs { display: none; }
    .seg button { padding: 0 9px; }
  }
  @media (max-width: 400px) {
    .seg button span { display: none; }
    .brand-text { font-size: 0.9rem; }
  }
</style>
