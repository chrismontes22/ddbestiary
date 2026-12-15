<script>
  import { tick } from 'svelte';
  import Sheet from './Sheet.svelte';
  import { floorsOf, setIndexFor } from '../lib/data.js';

  let { open = $bindable(false), data, current, onpick } = $props();
  let body;

  async function centerCurrent() {
    await tick();
    body?.querySelector('.fp-set.current')?.scrollIntoView({ block: 'center' });
  }
</script>

<Sheet bind:open title="Go to floor · {data.short}" onopen={centerCurrent}>
  <div class="fp" bind:this={body}>
    {#each data.sets as s, i (s.start)}
      <section class="fp-set" class:current={i === setIndexFor(current)}>
        <h3><span>{s.start}–{s.end}</span>{#if s.boss?.name}<small>{s.boss.name}</small>{/if}</h3>
        <div class="fp-grid">
          {#each floorsOf(s) as n (n)}
            <button
              type="button"
              class:active={n === current}
              class:boss={n === s.end}
              aria-current={n === current ? 'true' : undefined}
              onclick={() => { open = false; onpick(n); }}>{n}</button>
          {/each}
        </div>
      </section>
    {/each}
  </div>
</Sheet>

<style>
  .fp { display: grid; gap: 14px; }
  .fp-set { padding: 10px; border-radius: var(--radius-sm); border: 1px solid transparent; }
  .fp-set.current { background: var(--surface); border-color: var(--border-2); }
  h3 { display: flex; align-items: baseline; gap: 10px; font-size: 0.85rem; font-weight: 650; letter-spacing: -0.01em; color: var(--text-2); margin: 0 2px 8px; }
  h3 small { font-weight: 500; color: var(--text-3); font-size: 0.78rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .fp-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
  button {
    height: 44px; border-radius: 10px;
    border: 1px solid var(--border-2); background: rgb(var(--ink) / 0.04);
    font-weight: 650; font-variant-numeric: tabular-nums; cursor: pointer;
    transition: background 0.12s, border-color 0.12s;
  }
  button:hover { background: var(--surface-3); }
  button.boss { color: var(--boss); border-color: var(--boss-line); }
  button.active { background: var(--accent-fill); border-color: var(--accent-fill); color: var(--accent-ink); }
  @media (min-width: 480px) { .fp-grid { grid-template-columns: repeat(10, 1fr); } button { height: 40px; } }
</style>
