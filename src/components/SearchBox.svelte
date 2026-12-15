<script>
  import Icon from './Icon.svelte';
  import AggroBadge from './AggroBadge.svelte';
  import { searchDungeon, setSummary, enemiesOn } from '../lib/data.js';
  import { floorHref } from '../lib/settings.svelte.js';
  import { floorRanges } from '../lib/format.js';

  /**
   * Floor ("45"), floor set ("41-50"), enemy and boss search.
   * sources: the loaded dungeon(s) to search. With several (home page), each result says which dungeon.
   * onactivate: called on first focus, so the home page can load the data only when needed.
   */
  let { sources = [], loading = false, placeholder = 'Find a floor, enemy or boss…', onactivate } = $props();
  let query = $state('');

  const multi = $derived(sources.length > 1);
  const results = $derived.by(() => {
    if (!query.trim()) return [];
    const out = [];
    for (const data of sources) {
      // On the home page cap each dungeon, so one dungeon can't crowd out the others
      for (const res of searchDungeon(data, query).slice(0, multi ? 12 : 40)) out.push({ ...res, data });
    }
    return out;
  });

  /** "6 enemies · floors 41–50" or "Boss floor · Edda Blackbosom" */
  function floorInfo(set, n) {
    if (n === set.end) return set.boss?.name ? 'Boss floor · ' + set.boss.name : 'Final floor';
    const count = enemiesOn(set, n).filter((e) => !e.special).length;
    return count + (count === 1 ? ' enemy' : ' enemies') + ' · floors ' + set.start + '–' + set.end;
  }
</script>

<div class="search">
  <label class="search-box">
    <Icon name="search" size={18} />
    <span class="sr-only">{placeholder}</span>
    <input
      type="search"
      {placeholder}
      bind:value={query}
      onfocus={() => onactivate?.()}
      oninput={() => onactivate?.()}
      autocomplete="off"
      spellcheck="false"
      enterkeyhint="search" />
  </label>
  {#if query.trim()}
    {#if results.length}
      <ul class="results">
        {#each results as res, i (i)}
          <li>
            <a href={floorHref(res.data.key, res.floor)}>
              {#if res.kind === 'floor'}
                <span class="r-num" class:boss={res.floor === res.set.end}>{res.floor}</span>
                <span class="r-main"><b>Floor {res.floor}</b><small>{@render where(res.data)}{floorInfo(res.set, res.floor)}</small></span>
              {:else if res.kind === 'set'}
                <span class="r-num wide">{res.set.start}–{res.set.end}</span>
                <span class="r-main"><b>Floors {res.set.start}–{res.set.end}</b><small>{@render where(res.data)}{setSummary(res.set)}</small></span>
              {:else if res.kind === 'boss'}
                <span class="r-icon boss"><Icon name="skull" size={16} /></span>
                <span class="r-main"><b>{res.set.boss.name}</b><small>{@render where(res.data)}Boss · floor {res.set.end}</small></span>
              {:else}
                <span class="r-icon"><AggroBadge aggro={res.enemy.aggro} compact /></span>
                <span class="r-main"><b>{res.enemy.name}</b><small>{@render where(res.data)}Floors {floorRanges(res.enemy.floors)}</small></span>
              {/if}
              <Icon name="chevron-right" size={18} />
            </a>
          </li>
        {/each}
      </ul>
    {:else if loading}
      <p class="no-results">Loading the dungeons…</p>
    {:else if query.trim().length >= 2}
      <p class="no-results">Nothing matches “{query.trim()}”. Try a floor number like 45, or part of an enemy's name.</p>
    {/if}
  {/if}
</div>

{#snippet where(data)}
  {#if multi}<span class="r-dg" style:--dc="var(--d-{data.key})">{data.short}</span>{/if}
{/snippet}

<style>
  .search-box {
    display: flex; align-items: center; gap: 10px;
    padding-left: 14px;
    border-radius: 14px;
    background: var(--surface); border: 1px solid var(--border-3);
    color: var(--text-3);
    box-shadow: var(--shadow-card);
    transition: border-color 0.15s;
  }
  .search-box:focus-within { border-color: var(--accent-2); outline: 2px solid var(--accent-line); }
  .search-box input { flex: 1; border: 0; background: none; outline: none; padding-left: 0; min-width: 0; min-height: 50px; }
  .results { list-style: none; margin: 8px 0 0; padding: 4px; border-radius: 14px; background: var(--surface); border: 1px solid var(--border-2); box-shadow: var(--shadow-card); }
  .results a {
    display: flex; align-items: center; gap: 12px;
    padding: 8px 10px; border-radius: 10px; color: var(--text-3); text-decoration: none;
  }
  .results a:hover { background: rgb(var(--ink) / 0.04); }
  .r-main { flex: 1; display: grid; line-height: 1.3; min-width: 0; }
  .r-main b { color: var(--text); font-weight: 600; }
  .r-main small { font-size: 0.8rem; }
  .r-dg { display: inline-flex; align-items: center; gap: 4px; margin-right: 6px; font-weight: 650; color: var(--dc); }
  .r-dg::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--dc); }
  .r-icon { width: 34px; display: grid; place-items: center; }
  .r-icon.boss { color: var(--boss); }
  .r-num {
    min-width: 34px; height: 34px; padding: 0 6px;
    display: grid; place-items: center;
    border-radius: 9px;
    background: var(--accent-soft); color: var(--accent);
    box-shadow: inset 0 0 0 1px var(--accent-line);
    font-weight: 700; font-size: 0.85rem; font-variant-numeric: tabular-nums;
  }
  .r-num.boss { background: var(--boss-soft); color: var(--boss); box-shadow: inset 0 0 0 1px var(--boss-line); }
  .r-num.wide { font-size: 0.75rem; }
  .no-results { margin-top: 10px; color: var(--text-3); font-size: 0.9rem; }
</style>
