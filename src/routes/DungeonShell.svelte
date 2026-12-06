<script>
  import { untrack } from 'svelte';
  import SideNav from '../components/SideNav.svelte';
  import FloorBar from '../components/FloorBar.svelte';
  import FloorPicker from '../components/FloorPicker.svelte';
  import FloorView from './FloorView.svelte';
  import ScrollView from './ScrollView.svelte';
  import { navigate, route, queryFloor } from '../lib/router.svelte.js';
  import { progress } from '../lib/settings.svelte.js';
  import { ui } from '../lib/ui.svelte.js';

  /** Shared frame for both layouts: desktop sidebar + bottom floor bar + floor picker. */
  let { data, mode, floor } = $props();

  let scroller = $state();
  let visibleFloor = $state(untrack(() => queryFloor() || progress.floors[data.key] || 1));
  const current = $derived(mode === 'floor' ? floor : visibleFloor);

  function go(n) {
    if (n < 1 || n > data.maxFloor) return;
    if (mode === 'floor') navigate('/' + data.key + '/' + n, { replace: true });
    else scroller?.scrollToFloor(n);
  }
</script>

<div class="shell">
  <SideNav {data} {mode} floor={current} />
  <div class="page has-floorbar shell-main">
    {#if mode === 'floor'}
      <FloorView {data} {floor} {go} />
    {:else}
      <ScrollView bind:this={scroller} {data} target={queryFloor()} jumpKey={route.key} oncurrent={(n) => (visibleFloor = n)} />
    {/if}
  </div>
</div>

<FloorBar floor={current} max={data.maxFloor} onprev={() => go(current - 1)} onnext={() => go(current + 1)} onpick={() => (ui.picker = true)} />
<FloorPicker bind:open={ui.picker} {data} {current} onpick={go} />

<style>
  .shell { display: grid; grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 1100px) {
    .shell { grid-template-columns: 290px minmax(0, 1fr); }
  }
</style>
