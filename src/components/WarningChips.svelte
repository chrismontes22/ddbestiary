<script>
  import icons from '../lib/icons.js';
  import { showTip } from '../lib/tip.svelte.js';

  /** Warning labels on an enemy card. Tap one to see what it means and which ability causes it. */
  let { warnings, enemy = null } = $props();
  const list = $derived([...new Set(warnings)]);
</script>

{#if list.length}
  <ul class="warns" aria-label="Warnings">
    {#each list as w (w)}
      <li>
        <button type="button" class="warn" onclick={(e) => showTip(e.currentTarget, w, enemy)}>
          <img src={icons.warnings[w]} alt="" width="16" height="16" />
          <span>{icons.warningLabels[w] || w}</span>
        </button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .warns { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
  .warn {
    display: inline-flex; align-items: center; gap: 6px;
    min-height: 30px; padding: 3px 11px 3px 8px;
    border-radius: 9px;
    background: var(--warn-bg);
    border: 1px solid var(--warn-border);
    color: var(--warn);
    font-size: 0.8rem; font-weight: 550;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
  }
  .warn:hover { border-color: var(--warn); background: rgb(251 191 36 / 0.14); }
  .warn img { width: 16px; height: 16px; display: block; }
</style>
