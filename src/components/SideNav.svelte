<script>
  import { DUNGEONS, setHref } from '../lib/dungeons.js';
  import { floorsOf, setIndexFor } from '../lib/data.js';
  import { progress } from '../lib/settings.svelte.js';

  /** Desktop-only sidebar: dungeon tabs + floor sets, current set expanded. */
  let { data, mode, floor } = $props();
  const cur = $derived(setIndexFor(floor));
  const href = (key, n) => (mode === 'set' ? setHref(key, n) : '/' + key + '/' + n);
</script>

<aside class="sidenav" aria-label="Floor sets">
  <div class="sn-dungeons">
    {#each DUNGEONS as d (d.key)}
      <a href={href(d.key, progress.floors[d.key] || 1)} class:active={d.key === data.key} title={d.name}>{d.short}</a>
    {/each}
  </div>
  <ol class="sn-sets">
    {#each data.sets as s, i (s.start)}
      <li class:current={i === cur}>
        <a class="sn-set" href={href(data.key, s.start)}>
          <span class="sn-range">{s.start}–{s.end}</span>
          <span class="sn-boss">{s.boss?.name ?? '—'}</span>
        </a>
        {#if i === cur}
          <div class="sn-floors">
            {#each floorsOf(s) as n (n)}
              <a href={href(data.key, n)} class:active={n === floor} class:boss={n === s.end} aria-current={n === floor ? 'page' : undefined}>{n}</a>
            {/each}
          </div>
        {/if}
      </li>
    {/each}
  </ol>
</aside>

<style>
  .sidenav { display: none; }
  @media (min-width: 1100px) {
    .sidenav {
      display: block;
      position: sticky; top: var(--sticky-top);
      height: calc(100dvh - var(--sticky-top));
      overflow-y: auto; overscroll-behavior: contain;
      padding: 18px 12px 120px 16px;
      border-right: 1px solid var(--border);
      scrollbar-width: thin;
    }
  }
  .sn-dungeons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3px; padding: 3px; border-radius: 12px; background: rgb(var(--ink) / 0.03); border: 1px solid var(--border-2); margin-bottom: 16px; }
  .sn-dungeons a { text-align: center; padding: 7px 0; border-radius: 9px; font-size: 0.82rem; font-weight: 600; color: var(--text-3); text-decoration: none; }
  .sn-dungeons a:hover { color: var(--text); background: var(--surface-2); }
  .sn-dungeons a.active { background: var(--surface-3); color: var(--accent); }
  .sn-sets { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
  .sn-set { display: grid; gap: 1px; padding: 8px 12px; border-radius: 10px; color: var(--text-2); text-decoration: none !important; }
  .sn-set:hover { background: rgb(var(--ink) / 0.04); color: var(--text); }
  .sn-range { font-weight: 650; font-size: 0.9rem; font-variant-numeric: tabular-nums; }
  .sn-boss { font-size: 0.75rem; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .current .sn-set { background: rgb(var(--ink) / 0.05); color: var(--accent); }
  .sn-floors { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; padding: 8px 4px 10px; }
  .sn-floors a {
    display: grid; place-items: center; height: 34px; border-radius: 8px;
    background: var(--surface-2); color: var(--text-2);
    font-weight: 600; font-size: 0.85rem; font-variant-numeric: tabular-nums; text-decoration: none;
  }
  .sn-floors a:hover { background: var(--surface-3); color: var(--text); }
  .sn-floors a.boss { color: var(--boss); }
  .sn-floors a.active { background: var(--accent-fill); color: var(--accent-ink); }
</style>
