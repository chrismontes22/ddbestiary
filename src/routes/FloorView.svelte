<script>
  import { tick } from 'svelte';
  import FloorHeader from '../components/FloorHeader.svelte';
  import EnemyGlance from '../components/EnemyGlance.svelte';
  import EnemyList from '../components/EnemyList.svelte';
  import BossCard from '../components/BossCard.svelte';
  import Icon from '../components/Icon.svelte';
  import { setFor, enemiesOn } from '../lib/data.js';
  import { settings, rememberFloor } from '../lib/settings.svelte.js';
  import { anySheetOpen } from '../lib/ui.svelte.js';
  import { swipe } from '../lib/swipe.js';
  import { bringToTop, flash } from '../lib/scroll.js';

  /** "One floor per page" layout. */
  let { data, floor, go } = $props();

  const set = $derived(setFor(data, floor));
  const isBoss = $derived(floor === set.end);
  const enemies = $derived(enemiesOn(set, floor));

  // The card picked in "At a glance" (gets a "Back to At a glance" button above it)
  let jump = $state({ floor: 0, id: null });
  const jumped = $derived(jump.floor === floor ? jump.id : null);

  $effect(() => rememberFloor(data.key, floor));

  function onkeydown(e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || anySheetOpen()) return;
    if (e.target.closest?.('input, select, textarea')) return;
    if (e.key === 'ArrowLeft') go(floor - 1);
    else if (e.key === 'ArrowRight') go(floor + 1);
  }

  async function onjump(enemy) {
    jump = { floor, id: enemy.id };
    await tick();
    const slot = document.getElementById('e-' + enemy.id);
    bringToTop(slot);
    flash(slot?.querySelector('.enemy'));
  }

  function back() {
    bringToTop(document.getElementById('glance-' + floor));
    jump = { floor: 0, id: null };
  }
</script>

<svelte:window {onkeydown} />

<div
  class="floor-view"
  use:swipe={{ enabled: settings.swipe, onnext: () => go(floor + 1), onprev: () => go(floor - 1) }}>
  <FloorHeader {data} {set} {floor} />

  {#if isBoss}
    <BossCard boss={set.boss} {floor} />
  {:else}
    <div class="stack">
      {#if settings.summary && enemies.length > 1}
        <EnemyGlance {enemies} {floor} id="glance-{floor}" {onjump} />
      {/if}
      {#key set.start}
        <EnemyList {set} {floor} {jumped} onback={back} />
      {/key}
    </div>
  {/if}

  <nav class="end-nav" aria-label="Previous and next floor">
    {#if floor > 1}
      <button type="button" class="btn" onclick={() => go(floor - 1)}><Icon name="chevron-left" size={18} /> Floor {floor - 1}</button>
    {:else}<span></span>{/if}
    {#if floor < data.maxFloor}
      <button type="button" class="btn primary" onclick={() => go(floor + 1)}>Floor {floor + 1} <Icon name="chevron-right" size={18} /></button>
    {/if}
  </nav>
</div>

<style>
  .floor-view { min-height: 60dvh; }
  .stack { display: grid; gap: 16px; }
  .end-nav { display: flex; justify-content: space-between; gap: 10px; margin-top: 28px; }
</style>
