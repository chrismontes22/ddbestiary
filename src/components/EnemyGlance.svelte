<script>
  import AggroBadge from './AggroBadge.svelte';
  import icons from '../lib/icons.js';
  import { fmtNum } from '../lib/format.js';

  /** Compact "everything on this floor" list — tap a row to jump to its card. */
  let { enemies, floor, onjump } = $props();

  const regular = $derived(enemies.filter((e) => !e.special));
  const special = $derived(enemies.filter((e) => e.special));
  const counts = $derived(
    ['sight', 'sound', 'proximity']
      .map((a) => ({ a, n: regular.filter((e) => e.aggro === a).length }))
      .filter((c) => c.n),
  );
</script>

{#snippet rows(items)}
  {#each items as e (e.id)}
    <li>
      <button type="button" class="g-row" onclick={() => onjump(e)}>
        <AggroBadge aggro={e.aggro} compact />
        <span class="g-name">
          {e.name}
          {#if e.patrol.includes(floor)}<span class="tag tag-patrol g-patrol" title="Patrols">P</span>{/if}
        </span>
        <span class="g-warns">
          {#each e.warnings as w, i (i)}
            <img src={icons.warnings[w]} alt={icons.warningLabels[w]} title={icons.warningLabels[w]} width="16" height="16" />
          {/each}
        </span>
        <span class="g-hp">{fmtNum(e.hp)}</span>
      </button>
    </li>
  {/each}
{/snippet}

<section class="glance" aria-label="Enemies on this floor at a glance">
  <header class="g-head">
    <h2>At a glance</h2>
    <span class="g-count">{regular.length} {regular.length === 1 ? 'enemy' : 'enemies'}</span>
    <span class="g-mix">
      {#each counts as c (c.a)}
        <span class="g-mix-item"><AggroBadge aggro={c.a} compact /><b>{c.n}</b></span>
      {/each}
    </span>
  </header>
  <ol class="g-list">
    {@render rows(regular)}
    {#if special.length}
      <li class="g-sep" role="separator"><span>Mimics &amp; rare</span></li>
      {@render rows(special)}
    {/if}
  </ol>
</section>

<style>
  .glance {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
  }
  .g-head {
    display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
    padding: 10px 14px;
    border-bottom: 1px solid var(--border);
    background: var(--surface-2);
  }
  .g-head h2 { font-size: 0.78rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-2); }
  .g-count { font-size: 0.8rem; color: var(--text-3); }
  .g-mix { margin-left: auto; display: flex; gap: 10px; }
  .g-mix-item { display: inline-flex; align-items: center; gap: 4px; font-size: 0.85rem; }
  .g-list { list-style: none; margin: 0; padding: 4px; }
  .g-row {
    width: 100%;
    display: grid; grid-template-columns: auto 1fr auto auto; align-items: center; gap: 10px;
    min-height: 44px; padding: 6px 10px;
    border: 0; border-radius: 10px; background: none;
    text-align: left; cursor: pointer;
  }
  .g-row:hover { background: var(--surface-2); }
  .g-row:active { background: var(--surface-3); }
  .g-name { font-weight: 600; font-size: 0.92rem; line-height: 1.25; min-width: 0; }
  .g-patrol { margin-left: 4px; padding: 0 6px; font-size: 0.65rem; vertical-align: 1px; }
  .g-warns { display: flex; gap: 3px; }
  .g-warns img { width: 16px; height: 16px; display: block; }
  .g-hp { font-size: 0.8rem; font-weight: 700; color: var(--text-2); font-variant-numeric: tabular-nums; min-width: 3.2em; text-align: right; }
  .g-sep {
    display: flex; align-items: center; gap: 10px;
    padding: 8px 10px 2px;
    font-size: 0.68rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent);
  }
  .g-sep::after { content: ''; flex: 1; height: 1px; background: var(--accent-line); }
</style>
