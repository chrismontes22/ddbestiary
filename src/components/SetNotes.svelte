<script>
  import Icon from './Icon.svelte';
  /** Floor-set intro text + stats from the compendium, collapsed by default. */
  let { set, open = false } = $props();
</script>

{#if set.intro || set.stats.length}
  <details class="disclosure set-notes" {open}>
    <summary>
      <Icon name="info" size={18} />
      Floor {set.start}–{set.end} notes
      <span class="chev"><Icon name="chevron-down" size={18} /></span>
    </summary>
    <div class="disclosure-body">
      {#if set.intro}<div class="prose">{@html set.intro}</div>{/if}
      {#if set.stats.length}
        <dl class="stat-grid">
          {#each set.stats as s (s.label)}
            <div><dt>{s.label}</dt><dd>{s.value || '—'}</dd></div>
          {/each}
        </dl>
      {/if}
    </div>
  </details>
{/if}

<style>
  .stat-grid {
    margin: 14px 0 0;
    display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 8px;
  }
  .stat-grid div { padding: 8px 10px; border-radius: var(--radius-xs); background: rgb(255 255 255 / 0.03); border: 1px solid var(--border-2); }
  dt { font-size: 0.68rem; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: var(--text-3); }
  dd { margin: 2px 0 0; font-weight: 600; font-size: 0.92rem; }
</style>
