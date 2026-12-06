<script>
  import EnemyCard from './EnemyCard.svelte';
  import { enemiesOn } from '../lib/data.js';
  import { settings } from '../lib/settings.svelte.js';

  /** All enemy cards for one floor: regular enemies, then mimics & rare spawns. */
  let { set, floor, idPrefix = '' } = $props();

  const list = $derived(enemiesOn(set, floor));
  const regular = $derived(list.filter((e) => !e.special));
  const special = $derived(list.filter((e) => e.special));

  // Cards the player opened/closed by hand. Cleared when the card style changes.
  let overrides = $state({});
  let lastDensity = settings.density;
  $effect.pre(() => {
    if (settings.density !== lastDensity) {
      lastDensity = settings.density;
      overrides = {};
    }
  });

  const isOpen = (id) => overrides[id] ?? settings.density === 'detailed';
  const toggle = (id) => (overrides[id] = !isOpen(id));

  /** Used by "At a glance" to open a card before scrolling to it. */
  export function reveal(id) {
    overrides[id] = true;
  }
</script>

{#snippet cards(items)}
  {#each items as e (e.id)}
    <EnemyCard
      enemy={e}
      {set}
      {floor}
      id="{idPrefix}e-{e.id}"
      open={isOpen(e.id)}
      ontoggle={() => toggle(e.id)}
      showImage={settings.images}
      job={settings.job} />
  {/each}
{/snippet}

<div class="enemy-list">
  {@render cards(regular)}
  {#if special.length}
    <div class="group-sep" role="separator"><span>Mimics &amp; rare spawns</span></div>
    {@render cards(special)}
  {/if}
  {#if !list.length}
    <p class="empty">No enemy data recorded for this floor.</p>
  {/if}
</div>

<style>
  .enemy-list { display: grid; gap: 10px; }
  .group-sep {
    display: flex; align-items: center; gap: 12px;
    margin: 10px 2px 2px;
    color: var(--accent);
    font-size: 0.72rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
  }
  .group-sep::before, .group-sep::after { content: ''; flex: 1; height: 1px; background: var(--accent-line); }
  .group-sep::before { flex: 0 0 14px; }
  .empty { padding: 24px; text-align: center; color: var(--text-3); border: 1px dashed var(--border-2); border-radius: var(--radius); }
</style>
