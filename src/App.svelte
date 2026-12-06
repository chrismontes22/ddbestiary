<script>
  import { untrack } from 'svelte';
  import TopBar from './components/TopBar.svelte';
  import SettingsSheet from './components/SettingsSheet.svelte';
  import LegendSheet from './components/LegendSheet.svelte';
  import Home from './routes/Home.svelte';
  import DungeonOverview from './routes/DungeonOverview.svelte';
  import DungeonShell from './routes/DungeonShell.svelte';
  import NotFound from './routes/NotFound.svelte';
  import { route, parseRoute } from './lib/router.svelte.js';
  import { loadDungeon } from './lib/data.js';
  import { settings } from './lib/settings.svelte.js';
  import './lib/wakelock.svelte.js';

  const r = $derived(parseRoute(route.path));
  const key = $derived(r.dungeon?.key ?? null);

  let data = $state.raw(null);
  let error = $state(null);
  let attempt = $state(0);

  $effect(() => {
    if (!key) return;
    attempt;
    let live = true;
    error = null;
    if (untrack(() => data)?.key !== key) data = null;
    loadDungeon(key).then(
      (d) => { if (live) data = d; },
      (e) => { if (live) error = e; },
    );
    return () => { live = false; };
  });

  // Opening a layout (e.g. via a shared link) makes it the preferred one.
  $effect(() => {
    if (r.name === 'floor' || r.name === 'all') {
      const want = r.name === 'all' ? 'all' : 'floor';
      if (untrack(() => settings.view) !== want) settings.view = want;
    }
  });

  $effect(() => {
    const app = 'DD Floor Guide';
    document.title =
      r.name === 'floor' ? 'Floor ' + r.floor + ' · ' + r.dungeon.short + ' · ' + app
      : r.name === 'all' ? r.dungeon.name + ' (all floors) · ' + app
      : r.name === 'dungeon' ? r.dungeon.name + ' · ' + app
      : r.name === 'notfound' ? 'Not found · ' + app
      : 'Deep Dungeon Floor Guide';
  });
</script>

<TopBar {r} />

{#if r.name === 'home'}
  <Home />
{:else if r.name === 'notfound'}
  <NotFound />
{:else if error}
  <div class="page state">
    <p>Couldn't load {r.dungeon.name}. Check your connection.</p>
    <button class="btn primary" type="button" onclick={() => attempt++}>Try again</button>
  </div>
{:else if !data || data.key !== key}
  <div class="page state" aria-busy="true">
    <div class="spinner" aria-hidden="true"></div>
    <p>Loading {r.dungeon.name}…</p>
  </div>
{:else if r.name === 'dungeon'}
  <DungeonOverview {data} />
{:else}
  {#key data.key}
    <DungeonShell {data} mode={r.name} floor={r.floor} />
  {/key}
{/if}

<SettingsSheet />
<LegendSheet />

<style>
  .state { display: grid; justify-items: center; gap: 14px; padding-top: 90px; color: var(--text-2); text-align: center; }
  .spinner {
    width: 34px; height: 34px; border-radius: 50%;
    border: 3px solid var(--surface-3); border-top-color: var(--accent);
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>
