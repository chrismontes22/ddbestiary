<script>
  import Icon from './Icon.svelte';
  import AggroBadge from './AggroBadge.svelte';
  import { searchDungeon, setSummary, enemiesOn, normalizeQuery, isFloorWord, splitDungeonPrefix } from '../lib/data.js';
  import { floorHref } from '../lib/settings.svelte.js';
  import { floorRanges, reducedMotion } from '../lib/format.js';

  /**
   * Floor ("45"), floor set ("41-50"), enemy and boss search.
   * sources: the loaded dungeon(s) to search. With several (home page), every result names its dungeon,
   * and "potd 85" / "hoh mimic" limits the search to one of them.
   * onactivate: called on first focus, so the home page can load the data only when needed.
   */
  let { sources = [], loading = false, everyDungeon = false, placeholder = 'Find a floor, enemy or boss…', onactivate } = $props();
  let query = $state('');
  let wrap;

  const multi = $derived(everyDungeon || sources.length > 1);
  const q = $derived(normalizeQuery(query));
  const results = $derived.by(() => {
    if (!q) return [];
    const { q: rest, only } = splitDungeonPrefix(q, sources);
    const out = [];
    for (const data of sources) {
      if (only && data.key !== only) continue;
      // With every dungeon, cap each one so a single dungeon can't crowd out the others
      for (const res of searchDungeon(data, rest).slice(0, multi && !only ? 10 : 40)) out.push({ ...res, data });
    }
    // Floors first, then the best name matches; dungeons stay in order within each group
    return out.sort((a, b) => a.score - b.score);
  });

  /** "9 enemies" or "Boss: Edda Blackbosom" */
  function floorInfo(set, n) {
    if (n === set.end) return set.boss?.name ? 'Boss: ' + set.boss.name : 'Final floor';
    const count = enemiesOn(set, n).filter((e) => !e.special).length;
    return count + (count === 1 ? ' enemy' : ' enemies');
  }

  // Phones: move the box to the top of the screen so the keyboard doesn't hide the results
  function bringIntoView() {
    onactivate?.();
    if (!matchMedia('(max-width: 719px)').matches) return;
    setTimeout(() => wrap?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' }), 300);
  }
</script>

<div class="search" bind:this={wrap}>
  <label class="search-box">
    <Icon name="search" size={18} />
    <span class="sr-only">{placeholder}</span>
    <input
      type="search"
      {placeholder}
      bind:value={query}
      onfocus={bringIntoView}
      oninput={() => onactivate?.()}
      onkeydown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); /* hide the keyboard to see every result */ }}
      autocomplete="off"
      spellcheck="false"
      enterkeyhint="search" />
  </label>
  {#if q}
    {#if isFloorWord(q)}
      <p class="hint">Add a floor number, like <b>floor 85</b>{#if multi}, or <b>potd 85</b> for one dungeon{/if}.</p>
    {/if}
    {#if results.length}
      <ul class="results">
        {#each results as res, i (i)}
          <li style:--dc="var(--d-{res.data.key})">
            <a href={floorHref(res.data.key, res.floor)}>
              {#if res.kind === 'floor'}
                <span class="r-num" class:dg={multi} class:boss={res.floor === res.set.end}>{res.floor}</span>
                {#if multi}
                  <span class="r-main"><b>{res.data.name}</b><small>Floor {res.floor} · {floorInfo(res.set, res.floor)}</small></span>
                {:else}
                  <span class="r-main"><b>Floor {res.floor}</b><small>{floorInfo(res.set, res.floor)} · floors {res.set.start}–{res.set.end}</small></span>
                {/if}
              {:else if res.kind === 'set'}
                <span class="r-num wide" class:dg={multi}>{res.set.start}–{res.set.end}</span>
                {#if multi}
                  <span class="r-main"><b>{res.data.name}</b><small>Floors {res.set.start}–{res.set.end} · {setSummary(res.set)}</small></span>
                {:else}
                  <span class="r-main"><b>Floors {res.set.start}–{res.set.end}</b><small>{setSummary(res.set)}</small></span>
                {/if}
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
    {:else if q.length >= 2 && !isFloorWord(q)}
      <p class="no-results">Nothing matches “{query.trim()}”. Try a floor number like 85, or part of an enemy's name.</p>
    {/if}
  {/if}
</div>

{#snippet where(data)}
  {#if multi}<span class="r-dg">{data.name}</span>{/if}
{/snippet}

<style>
  .search { scroll-margin-top: calc(var(--sticky-top) + 12px); }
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
  .r-dg { display: inline-flex; align-items: center; gap: 5px; margin-right: 6px; font-weight: 650; color: var(--dc); }
  .r-dg::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--dc); }
  .r-dg::after { content: '·'; margin-left: 1px; color: var(--text-3); font-weight: 400; }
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
  /* Every-dungeon search: the number takes the dungeon's colour */
  .r-num.dg {
    background: color-mix(in srgb, var(--dc) 13%, transparent); color: var(--dc);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dc) 40%, transparent);
  }
  .r-num.boss { background: var(--boss-soft); color: var(--boss); box-shadow: inset 0 0 0 1px var(--boss-line); }
  .r-num.wide { font-size: 0.75rem; }
  .hint { margin-top: 10px; color: var(--text-3); font-size: 0.9rem; }
  .hint b { color: var(--text); font-weight: 600; }
  .no-results { margin-top: 10px; color: var(--text-3); font-size: 0.9rem; }
</style>
