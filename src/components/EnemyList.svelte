<script>
  import EnemyCard from './EnemyCard.svelte';
  import Icon from './Icon.svelte';
  import { enemiesOn } from '../lib/data.js';
  import { settings } from '../lib/settings.svelte.js';

  /**
   * All enemy cards for one floor: regular enemies, then mimics & rare spawns.
   * jumped = the card picked in "At a glance": it opens and gets a "Back to At a glance" button.
   */
  let { set, floor, idPrefix = '', jumped = null, onback } = $props();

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

  const isOpen = (id) => overrides[id] ?? (id === jumped || settings.density === 'detailed');
  const toggle = (id) => (overrides[id] = !isOpen(id));
</script>

{#snippet cards(items)}
  {#each items as e (e.id)}
    <div class="slot" id="{idPrefix}e-{e.id}">
      {#if jumped === e.id && onback}
        <button type="button" class="to-glance" onclick={onback}>
          <Icon name="arrow-up" size={16} /> Back to At a glance
        </button>
      {/if}
      <EnemyCard
        enemy={e}
        {set}
        {floor}
        open={isOpen(e.id)}
        ontoggle={() => toggle(e.id)}
        pictures={settings.pictures}
        job={settings.job} />
    </div>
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
  .enemy-list { display: grid; gap: 18px; }
  .slot { display: grid; gap: 8px; scroll-margin-top: var(--jump-offset); }
  .to-glance {
    justify-self: start;
    display: inline-flex; align-items: center; gap: 6px;
    min-height: 36px; padding: 0 14px 0 10px;
    border-radius: 999px;
    border: 1px solid var(--accent-line);
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 0.85rem; font-weight: 600;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
  }
  .to-glance:hover { background: color-mix(in srgb, var(--accent) 16%, transparent); border-color: var(--accent); }
  .group-sep {
    display: flex; align-items: center; gap: 12px;
    margin: 8px 2px 0;
    color: var(--accent);
    font-size: 0.7rem; font-weight: 650; letter-spacing: 0.09em; text-transform: uppercase;
  }
  .group-sep::before, .group-sep::after { content: ''; flex: 1; height: 1px; background: var(--accent-line); }
  .group-sep::before { flex: 0 0 14px; }
  .empty { padding: 24px; text-align: center; color: var(--text-3); border: 1px dashed var(--border-3); border-radius: var(--radius); }
</style>
