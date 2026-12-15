<script>
  import { untrack } from 'svelte';
  import SideNav from '../components/SideNav.svelte';
  import FloorBar from '../components/FloorBar.svelte';
  import FloorPicker from '../components/FloorPicker.svelte';
  import FloorView from './FloorView.svelte';
  import SetView from './SetView.svelte';
  import { navigate, route, queryFloor } from '../lib/router.svelte.js';
  import { setFor } from '../lib/data.js';
  import { setHref } from '../lib/dungeons.js';
  import { ui, here } from '../lib/ui.svelte.js';

  /**
   * Shared frame for both layouts: desktop sidebar + bottom floor bar + floor picker.
   * mode 'floor' = one floor per page · mode 'set' = all ten floors of a set on one page
   */
  let { data, mode, floor = 1, start = 1 } = $props();

  const set = $derived(setFor(data, mode === 'set' ? start : floor));
  let scroller = $state();
  let visibleFloor = $state(untrack(() => queryFloor() || start));
  const current = $derived(mode === 'floor' ? floor : Math.max(set.start, Math.min(set.end, visibleFloor)));
  $effect(() => {
    here.floor = current;
  });
  $effect(() => () => (here.floor = 0));

  function go(n) {
    if (n < 1 || n > data.maxFloor) return;
    if (mode === 'floor') navigate('/' + data.key + '/' + n, { replace: true });
    else if (n >= set.start && n <= set.end) scroller?.scrollToFloor(n);
    else navigate(setHref(data.key, n), { replace: true });
  }
</script>

<div class="shell">
  <SideNav {data} {mode} floor={current} />
  <div class="page has-floorbar shell-main">
    {#if mode === 'floor'}
      <FloorView {data} {floor} {go} />
    {:else}
      {#key set.start}
        <SetView bind:this={scroller} {data} {set} target={queryFloor()} jumpKey={route.key} oncurrent={(n) => (visibleFloor = n)} />
      {/key}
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
