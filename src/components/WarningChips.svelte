<script>
  import icons from '../lib/icons.js';
  let { warnings, iconsOnly = false } = $props();
</script>

{#if warnings.length}
  <ul class="warns" class:icons-only={iconsOnly} aria-label="Warnings">
    {#each warnings as w, i (i)}
      <li class="warn" title={icons.warningDescriptions[w] || icons.warningLabels[w]}>
        <img src={icons.warnings[w]} alt={iconsOnly ? icons.warningLabels[w] : ''} width="16" height="16" />
        {#if !iconsOnly}<span>{icons.warningLabels[w] || w}</span>{/if}
      </li>
    {/each}
  </ul>
{/if}

<style>
  .warns { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
  .warn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 3px 10px 3px 7px;
    border-radius: 8px;
    background: var(--warn-bg);
    border: 1px solid var(--warn-border);
    color: var(--warn);
    font-size: 0.78rem; font-weight: 600;
  }
  .warn img { width: 16px; height: 16px; display: block; }
  .icons-only { gap: 3px; }
  .icons-only .warn { padding: 2px; border-radius: 6px; }
</style>
