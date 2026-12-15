<script>
  import SetNotes from './SetNotes.svelte';
  import SetChips from './SetChips.svelte';

  /** Top of a floor page. The floor number itself is shown in the top bar. */
  let { data, set, floor } = $props();
  const isBoss = $derived(floor === set.end);
</script>

<header class="floor-head">
  <h1 class="sr-only">Floor {floor}, {data.name}</h1>
  {#if !isBoss}<SetChips {set} />{/if}
  <SetNotes {set} />
</header>

<style>
  .floor-head { display: grid; gap: 10px; margin-bottom: 16px; }
</style>
