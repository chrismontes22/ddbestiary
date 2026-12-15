<script>
  import SetNotes from './SetNotes.svelte';
  import SetChips from './SetChips.svelte';
  import Icon from './Icon.svelte';

  let { data, set, floor } = $props();
  const isBoss = $derived(floor === set.end);
</script>

<header class="floor-head">
  <div class="eyebrow">{data.name} · Floors {set.start}–{set.end}</div>
  <div class="title-row">
    <h1 class="floor-title"><span class="lbl">Floor</span> <span class="num">{floor}</span></h1>
    {#if isBoss}
      <span class="boss-pill"><Icon name="skull" size={15} /> {set.boss?.name ? 'Boss floor' : 'Final floor'}</span>
    {/if}
  </div>
  {#if !isBoss}<SetChips {set} />{/if}
  <SetNotes {set} />
</header>

<style>
  .floor-head { display: grid; gap: 12px; margin-bottom: 18px; }
  .title-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .floor-title { font-size: 2.5rem; font-weight: 700; letter-spacing: -0.04em; line-height: 1; }
  .lbl { color: var(--text-3); font-weight: 600; }
  .num { color: var(--accent); font-variant-numeric: tabular-nums; }
  .boss-pill {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 4px 12px; border-radius: 999px;
    background: var(--boss-soft); color: var(--boss);
    box-shadow: inset 0 0 0 1px var(--boss-line);
    font-size: 0.75rem; font-weight: 650; letter-spacing: 0.06em; text-transform: uppercase;
  }
  @media (min-width: 640px) { .floor-title { font-size: 3rem; } }
</style>
