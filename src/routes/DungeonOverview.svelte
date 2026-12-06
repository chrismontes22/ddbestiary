<script>
  import Icon from '../components/Icon.svelte';
  import AggroBadge from '../components/AggroBadge.svelte';
  import { searchDungeon, setSummary, floorsOf } from '../lib/data.js';
  import { settings, progress, floorHref, setView } from '../lib/settings.svelte.js';
  import { dungeonByKey } from '../lib/dungeons.js';
  import { floorRanges } from '../lib/format.js';

  let { data } = $props();
  let query = $state('');

  const meta = $derived(dungeonByKey(data.key));
  const last = $derived(progress.floors[data.key] || 0);
  const results = $derived(searchDungeon(data, query));
</script>

<div class="page">
  <section class="dn-hero" style:--dc="var(--d-{data.key})">
    <div class="eyebrow">{meta.expansion} · Floors 1–{data.maxFloor}</div>
    <h1>{data.name}</h1>
    <div class="dn-actions">
      {#if last > 1}
        <a class="btn primary" href={floorHref(data.key, last)}>Continue at floor {last} <Icon name="arrow-right" size={18} /></a>
        <a class="btn" href={floorHref(data.key, 1)}>Start at floor 1</a>
      {:else}
        <a class="btn primary" href={floorHref(data.key, 1)}>Start at floor 1 <Icon name="arrow-right" size={18} /></a>
      {/if}
    </div>
    <div class="layout-pick" role="group" aria-label="Open floors as">
      <span>Open floors as</span>
      <button type="button" class:active={settings.view === 'floor'} aria-pressed={settings.view === 'floor'} onclick={() => setView('floor')}><Icon name="page" size={16} /> One per page</button>
      <button type="button" class:active={settings.view === 'all'} aria-pressed={settings.view === 'all'} onclick={() => setView('all')}><Icon name="layers" size={16} /> All on one page</button>
    </div>
  </section>

  <div class="search">
    <label class="search-box">
      <Icon name="search" size={18} />
      <span class="sr-only">Find an enemy or boss</span>
      <input type="search" placeholder="Find an enemy or boss…" bind:value={query} autocomplete="off" spellcheck="false" />
    </label>
    {#if query.trim().length >= 2}
      {#if results.length}
        <ul class="results">
          {#each results as res, i (i)}
            <li>
              <a href={floorHref(data.key, res.floor)}>
                {#if res.kind === 'boss'}
                  <span class="r-boss"><Icon name="skull" size={16} /></span>
                  <span class="r-main"><b>{res.set.boss.name}</b><small>Boss · floor {res.set.end}</small></span>
                {:else}
                  <AggroBadge aggro={res.enemy.aggro} compact />
                  <span class="r-main"><b>{res.enemy.name}</b><small>Floors {floorRanges(res.enemy.floors)}</small></span>
                {/if}
                <Icon name="chevron-right" size={18} />
              </a>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="no-results">No enemies match “{query.trim()}”.</p>
      {/if}
    {/if}
  </div>

  <h2 class="section-title">Floor sets</h2>
  <ol class="sets">
    {#each data.sets as s (s.start)}
      <li class="set-card" class:current={last >= s.start && last <= s.end}>
        <a class="sc-main" href={floorHref(data.key, s.start)}>
          <span class="sc-range">{s.start}<span>–</span>{s.end}</span>
          <span class="sc-info">
            <span class="sc-boss"><Icon name="skull" size={14} /> {s.boss?.name ?? 'No boss'}</span>
            <span class="sc-meta">{setSummary(s)}</span>
          </span>
        </a>
        <div class="sc-floors">
          {#each floorsOf(s) as n (n)}
            <a href={floorHref(data.key, n)} class:boss={n === s.end} class:here={n === last}>{n}</a>
          {/each}
        </div>
      </li>
    {/each}
  </ol>
</div>

<style>
  .dn-hero {
    display: grid; gap: 12px;
    padding: 22px 18px 18px;
    border-radius: calc(var(--radius) + 4px);
    border: 1px solid var(--border);
    background:
      radial-gradient(500px 200px at 100% 0%, color-mix(in srgb, var(--dc) 16%, transparent), transparent 70%),
      var(--surface);
  }
  .dn-hero .eyebrow { color: var(--dc); }
  h1 { font-family: var(--font-display); font-size: clamp(1.9rem, 6vw, 2.6rem); font-weight: 700; }
  .dn-actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .layout-pick { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 0.82rem; color: var(--text-3); }
  .layout-pick span { margin-right: 4px; }
  .layout-pick button {
    display: inline-flex; align-items: center; gap: 6px;
    height: 34px; padding: 0 12px; border-radius: 999px;
    border: 1px solid var(--border-2); background: var(--surface-2);
    color: var(--text-2); font-size: 0.82rem; font-weight: 600; cursor: pointer;
  }
  .layout-pick button.active { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }

  .search { margin-top: 18px; }
  .search-box {
    display: flex; align-items: center; gap: 10px;
    padding-left: 14px;
    border-radius: var(--radius-sm);
    background: var(--surface-2); border: 1px solid var(--border-2);
    color: var(--text-3);
  }
  .search-box:focus-within { border-color: var(--accent-2); outline: 2px solid var(--accent-line); }
  .search-box input { flex: 1; border: 0; background: none; outline: none; padding-left: 0; min-width: 0; }
  .results { list-style: none; margin: 8px 0 0; padding: 4px; border-radius: var(--radius-sm); background: var(--surface); border: 1px solid var(--border); }
  .results a {
    display: flex; align-items: center; gap: 12px;
    padding: 8px 10px; border-radius: 10px; color: var(--text-3); text-decoration: none;
  }
  .results a:hover { background: var(--surface-2); }
  .r-main { flex: 1; display: grid; line-height: 1.3; }
  .r-main b { color: var(--text); font-weight: 650; }
  .r-main small { font-size: 0.78rem; }
  .r-boss { width: 26px; display: grid; place-items: center; color: var(--boss); }
  .no-results { margin-top: 10px; color: var(--text-3); font-size: 0.9rem; }

  .sets { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  @media (min-width: 720px) { .sets { grid-template-columns: 1fr 1fr; } }
  .set-card { border-radius: var(--radius); background: var(--surface); border: 1px solid var(--border); overflow: hidden; transition: border-color 0.15s; }
  .set-card:hover { border-color: var(--border-2); }
  .set-card.current { border-color: var(--accent-line); }
  .sc-main { display: flex; align-items: center; gap: 14px; padding: 14px 16px 10px; color: var(--text); text-decoration: none !important; }
  .sc-range {
    flex: none; min-width: 4.6em;
    font-family: var(--font-display); font-size: 1.45rem; font-weight: 700; font-variant-numeric: lining-nums tabular-nums;
    color: var(--accent);
  }
  .sc-range span { color: var(--text-3); margin: 0 1px; }
  .sc-info { display: grid; gap: 2px; min-width: 0; }
  .sc-boss { display: flex; align-items: center; gap: 6px; font-weight: 650; font-size: 0.92rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sc-boss :global(svg) { color: var(--boss); }
  .sc-meta { font-size: 0.78rem; color: var(--text-3); }
  .sc-floors { display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px; padding: 0 12px 12px; }
  .sc-floors a {
    display: grid; place-items: center; height: 34px; border-radius: 8px;
    background: var(--surface-2); color: var(--text-2);
    font-size: 0.78rem; font-weight: 700; font-variant-numeric: tabular-nums; text-decoration: none;
  }
  .sc-floors a:hover { background: var(--surface-3); color: var(--text); }
  .sc-floors a.boss { color: var(--boss); }
  .sc-floors a.here { outline: 1.5px solid var(--accent); color: var(--accent); }
</style>
