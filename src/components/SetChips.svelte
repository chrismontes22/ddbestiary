<script>
  import { statValue } from '../lib/data.js';

  /** Quick floor-set facts: mimic type, respawn timer, kills needed to open the passage. */
  let { set } = $props();
  const mimics = $derived(statValue(set, 'Mimics'));
  const respawn = $derived(statValue(set, 'Respawns'));
  const passage = $derived(statValue(set, 'Kills/passage'));
</script>

{#if mimics || respawn || passage}
  <div class="chips">
    {#if mimics}<span class="chip">Mimics <b>{mimics}</b></span>{/if}
    {#if respawn}<span class="chip">Respawn <b>{respawn}</b></span>{/if}
    {#if passage}<span class="chip">Passage <b>{passage} kills</b></span>{/if}
  </div>
{/if}

<style>
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
</style>
