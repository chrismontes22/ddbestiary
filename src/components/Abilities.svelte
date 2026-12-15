<script>
  import icons from '../lib/icons.js';
  let { abilities } = $props();
</script>

{#if abilities.length}
  <ul class="abilities">
    {#each abilities as a, i (i)}
      <li class="ability" class:danger={a.warnings.length}>
        <div class="ab-top">
          <span class="ab-name">{a.name}</span>
          {#each a.warnings as w}
            <img class="ab-warn" src={icons.warnings[w]} alt={icons.warningLabels[w]} title={icons.warningDescriptions[w]} width="16" height="16" />
          {/each}
          {#if a.potency && a.potency !== 'n/a'}
            <span class="ab-pot" title="Potency">
              {#if a.damage && icons.damage[a.damage]}
                <img src={icons.damage[a.damage]} alt="{a.damage} damage" title="{a.damage} damage" width="14" height="14" />
              {/if}
              {a.potency}
            </span>
          {/if}
        </div>
        {#if a.effect}<p class="ab-effect">{a.effect}</p>{/if}
      </li>
    {/each}
  </ul>
{/if}

<style>
  .abilities { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .ability {
    padding: 9px 12px;
    border-radius: var(--radius-xs);
    background: rgb(255 255 255 / 0.025);
    border: 1px solid var(--border-2);
    border-left: 3px solid var(--border-3);
  }
  .ability.danger { border-left-color: var(--warn); background: linear-gradient(90deg, var(--warn-bg), rgb(255 255 255 / 0.02) 50%); }
  .ab-top { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .ab-name { font-weight: 600; font-size: 0.9rem; letter-spacing: -0.005em; color: var(--text); }
  .ab-warn { width: 16px; height: 16px; }
  .ab-pot {
    margin-left: auto;
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 0.78rem; font-weight: 600; color: var(--text-2);
    font-variant-numeric: tabular-nums;
    padding: 1px 8px; border-radius: 6px; background: var(--surface-3);
  }
  .ab-pot img { width: 14px; height: 14px; }
  .ab-effect { margin-top: 3px; font-size: 0.85rem; color: var(--text-2); line-height: 1.45; }
</style>
