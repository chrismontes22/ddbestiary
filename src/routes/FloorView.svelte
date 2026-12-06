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
  import { reducedMotion } from '../lib/format.js';

  /** "One floor per page" layout. */
  let { data, floor, go } = $props();

  const set = $derived(setFor(data, floor));
  const isBoss = $derived(floor === set.end);
  const enemies = $derived(enemiesOn(set, floor));
  let list = $state();

  $effect(() => rememberFloor(data.key, floor));

  function onkeydown(e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || anySheetOpen()) return;
    if (e.target.closest?.('input, select, textarea')) return;
    if (e.key === 'ArrowLeft') go(floor - 1);
    else if (e.key === 'ArrowRight') go(floor + 1);
  }

  async function jump(enemy) {
    list?.reveal(enemy.id);
    await tick();
    const el = document.getElementById('e-' + enemy.id);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start' });
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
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
        <EnemyGlance {enemies} {floor} onjump={jump} />
      {/if}
      {#key set.start}
        <EnemyList bind:this={list} {set} {floor} />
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
  .stack { display: grid; gap: 14px; }
  .end-nav { display: flex; justify-content: space-between; gap: 10px; margin-top: 24px; }
</style>
