<script>
  import icons, { AGGRO_LABEL } from '../lib/icons.js';
  let { aggro, compact = false } = $props();
</script>

{#if aggro}
  <span class="aggro aggro-{aggro}" class:compact title="{AGGRO_LABEL[aggro]} aggro">
    <img src={icons.aggro[aggro]} alt={compact ? AGGRO_LABEL[aggro] + ' aggro' : ''} width="18" height="18" />
    {#if !compact}<span>{AGGRO_LABEL[aggro]}</span>{/if}
  </span>
{:else}
  <span class="aggro aggro-unknown" class:compact title="Aggro type unknown">?</span>
{/if}

<style>
  .aggro {
    --c: var(--text-3);
    display: inline-flex; align-items: center; gap: 5px;
    flex: none;
    padding: 3px 9px 3px 6px;
    border-radius: 999px;
    font-size: 0.75rem; font-weight: 700; letter-spacing: 0.02em;
    color: var(--c);
    background: color-mix(in srgb, var(--c) 13%, transparent);
    border: 1px solid color-mix(in srgb, var(--c) 32%, transparent);
    white-space: nowrap;
  }
  .aggro img { width: 18px; height: 18px; display: block; }
  .aggro.compact { padding: 3px; }
  .aggro-sight { --c: var(--sight); }
  .aggro-sound { --c: var(--sound); }
  .aggro-proximity { --c: var(--proximity); }
  .aggro-unknown { min-width: 26px; justify-content: center; }
</style>
