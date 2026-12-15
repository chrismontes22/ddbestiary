<script>
  import AggroBadge from './AggroBadge.svelte';
  import icons from '../lib/icons.js';
  import { fmtNum } from '../lib/format.js';
  import { showTip } from '../lib/tip.svelte.js';

  /**
   * Compact "everything on this floor" table.
   * Tap a name to jump to its card; tap a warning icon to see what it means.
   */
  let { enemies, floor, onjump, id } = $props();

  const warnsOf = (e) => [...new Set(e.warnings)];
  const regular = $derived(enemies.filter((e) => !e.special));
  const special = $derived(enemies.filter((e) => e.special));
  const counts = $derived(
    ['sight', 'sound', 'proximity']
      .map((a) => ({ a, n: regular.filter((e) => e.aggro === a).length }))
      .filter((c) => c.n),
  );
  // Warnings column is as wide as the most-warned enemy needs, so the HP column lines up
  const most = $derived(Math.max(0, ...enemies.map((e) => warnsOf(e).length)));
  const warnWidth = $derived(most ? most * 32 + (most - 1) * 4 : 0);
</script>

{#snippet rows(items)}
  {#each items as e (e.id)}
    <li class="g-row">
      <button type="button" class="g-main" onclick={() => onjump(e)}>
        <AggroBadge aggro={e.aggro} compact />
        <span class="g-name">
          {e.name}
          {#if e.patrol.includes(floor)}<span class="tag tag-patrol g-patrol">Patrol</span>{/if}
        </span>
      </button>
      <span class="g-warns">
        {#each warnsOf(e) as w (w)}
          <button
            type="button"
            class="g-warn"
            aria-label="{icons.warningLabels[w] ?? w}: what does this mean?"
            onclick={(ev) => showTip(ev.currentTarget, w, e)}>
            <img src={icons.warnings[w]} alt="" width="18" height="18" />
          </button>
        {/each}
      </span>
      <span class="g-hp">{fmtNum(e.hp)}</span>
    </li>
  {/each}
{/snippet}

<section class="glance" {id} aria-label="Floor {floor} at a glance" style:--ww="{warnWidth}px">
  <header class="g-head">
    <h2>At a glance</h2>
    <span class="g-count">{regular.length} {regular.length === 1 ? 'enemy' : 'enemies'}</span>
    <span class="g-mix">
      {#each counts as c (c.a)}
        <span class="g-mix-item"><AggroBadge aggro={c.a} compact /><b>{c.n}</b></span>
      {/each}
    </span>
  </header>
  <div class="g-row g-cols" aria-hidden="true">
    <span>Enemy</span>
    <span>{most ? 'Warnings' : ''}</span>
    <span class="g-hp">HP</span>
  </div>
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
    border: 1.5px solid var(--card-edge);
    border-radius: var(--radius);
    overflow: hidden;
    box-shadow: var(--shadow-card);
    scroll-margin-top: var(--jump-offset);
  }
  .g-head {
    display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
    padding: 12px 14px;
    background: rgb(var(--ink) / 0.03);
    border-bottom: 1px solid var(--border-2);
  }
  .g-head h2 { font-size: 0.98rem; font-weight: 650; letter-spacing: -0.01em; }
  .g-count { font-size: 0.82rem; color: var(--text-3); }
  .g-mix { margin-left: auto; display: flex; gap: 10px; }
  .g-mix-item { display: inline-flex; align-items: center; gap: 4px; font-size: 0.85rem; font-variant-numeric: tabular-nums; }
  .g-mix-item b { font-weight: 650; }

  .g-list { list-style: none; margin: 0; padding: 0 0 4px; }
  .g-row {
    position: relative;
    display: grid; grid-template-columns: minmax(0, 1fr) var(--ww) 3.4em; align-items: center; column-gap: 10px;
    min-height: 50px; padding: 4px 14px 4px 12px;
  }
  .g-list .g-row + .g-row { border-top: 1px solid var(--border); }
  .g-list .g-row:hover { background: rgb(var(--ink) / 0.03); }
  .g-list .g-row:has(.g-main:active) { background: rgb(var(--ink) / 0.06); }

  .g-cols {
    min-height: 0; padding-top: 8px; padding-bottom: 6px;
    font-size: 0.68rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-3);
    border-bottom: 1px solid var(--border);
  }
  .g-cols span { white-space: nowrap; }
  .g-cols span:first-child { padding-left: 2px; }
  .g-cols span:nth-child(2) { justify-self: center; } /* may be wider than one icon; spills evenly */

  /* The name button covers the whole row (so the HP column is tappable too); warning buttons sit on top */
  .g-main {
    display: flex; align-items: center; gap: 10px; min-width: 0;
    padding: 6px 0; border: 0; background: none;
    text-align: left; cursor: pointer;
  }
  .g-main::after { content: ''; position: absolute; inset: 0; }
  .g-main:focus-visible { outline: none; }
  .g-main:focus-visible::after { outline: 2px solid var(--accent); outline-offset: -3px; border-radius: 10px; }
  .g-name { font-weight: 600; font-size: 0.95rem; line-height: 1.3; min-width: 0; overflow-wrap: break-word; hyphens: auto; -webkit-hyphens: auto; hyphenate-limit-chars: 10 4 4; }
  .g-row:hover .g-name { color: var(--accent); }
  .g-patrol { margin-left: 4px; padding: 0 6px; font-size: 0.64rem; vertical-align: 2px; }

  .g-warns { position: relative; z-index: 1; display: flex; gap: 4px; }
  .g-warn {
    width: 32px; height: 32px; padding: 0;
    display: grid; place-items: center;
    border-radius: 9px;
    border: 1px solid var(--warn-border);
    background: var(--warn-bg);
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s, transform 0.1s;
  }
  .g-warn:hover { border-color: var(--warn); background: rgb(251 191 36 / 0.14); }
  .g-warn:active { transform: scale(0.94); }
  .g-warn img { width: 18px; height: 18px; display: block; }

  .g-hp { font-size: 0.85rem; font-weight: 650; color: var(--text-2); font-variant-numeric: tabular-nums; text-align: right; }
  .g-cols .g-hp { font-size: inherit; font-weight: inherit; color: inherit; }

  .g-sep {
    display: flex; align-items: center; gap: 10px;
    padding: 12px 14px 4px;
    font-size: 0.68rem; font-weight: 650; letter-spacing: 0.09em; text-transform: uppercase; color: var(--accent);
  }
  .g-sep::after { content: ''; flex: 1; height: 1px; background: var(--accent-line); }
</style>
