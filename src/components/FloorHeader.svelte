<script>
  import SetNotes from './SetNotes.svelte';
  import Icon from './Icon.svelte';
  import { statValue } from '../lib/data.js';

  let { data, set, floor } = $props();
  const isBoss = $derived(floor === set.end);
  const mimics = $derived(statValue(set, 'Mimics'));
  const respawn = $derived(statValue(set, 'Respawns'));
  const passage = $derived(statValue(set, 'Kills/passage'));
</script>

<header class="floor-head">
  <div class="eyebrow">{data.name} · Floors {set.start}–{set.end}</div>
  <div class="title-row">
    <h1 class="floor-title">Floor <span class="num">{floor}</span></h1>
    {#if isBoss}
      <span class="boss-pill"><Icon name="skull" size={15} /> {set.boss?.name ? 'Boss floor' : 'Final floor'}</span>
    {/if}
  </div>
  {#if !isBoss}
    <div class="chips">
      {#if mimics}<span class="chip"><b>Mimics</b> {mimics}</span>{/if}
      {#if respawn}<span class="chip"><b>Respawn</b> {respawn}</span>{/if}
      {#if passage}<span class="chip"><b>Passage</b> {passage} kills</span>{/if}
    </div>
  {/if}
  <SetNotes {set} />
</header>

<style>
  .floor-head { display: grid; gap: 10px; margin-bottom: 16px; }
  .title-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .floor-title {
    font-family: var(--font-display);
    font-size: 2.1rem; font-weight: 700; letter-spacing: 0.01em;
    line-height: 1.05;
  }
  .num {
    background: linear-gradient(180deg, #fde68a, var(--accent-2));
    -webkit-background-clip: text; background-clip: text; color: transparent;
    font-variant-numeric: lining-nums tabular-nums;
  }
  .boss-pill {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 4px 12px; border-radius: 999px;
    background: var(--boss-soft); color: var(--boss);
    border: 1px solid rgb(248 113 113 / 0.35);
    font-size: 0.78rem; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;
  }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  @media (min-width: 640px) { .floor-title { font-size: 2.6rem; } }
</style>
