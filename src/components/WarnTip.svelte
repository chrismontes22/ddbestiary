<script>
  import { tick } from 'svelte';
  import icons from '../lib/icons.js';
  import { tip, hideTip } from '../lib/tip.svelte.js';

  /** Bubble that explains a warning icon, placed under (or above) the icon that was tapped. */
  let el = $state();
  let x = $state(0);
  let y = $state(0);
  let arrow = $state(0);
  let above = $state(false);
  let ready = $state(false);

  const label = $derived(icons.warningLabels[tip.warning] ?? tip.warning);
  const desc = $derived(icons.warningDescriptions[tip.warning] ?? '');

  function place() {
    const a = tip.anchor;
    if (!el || !a?.isConnected) return hideTip();
    const r = a.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const cx = r.left + r.width / 2;
    x = Math.round(Math.max(10, Math.min(vw - w - 10, cx - w / 2)));
    // Below the icon unless that would run under the floor bar
    above = r.bottom + 10 + h > vh - 96 && r.top - 10 - h > 70;
    y = Math.round(above ? r.top - 10 - h : r.bottom + 10);
    arrow = Math.round(Math.max(16, Math.min(w - 16, cx - x)));
    ready = true;
  }

  $effect(() => {
    if (!tip.open) return;
    tip.n;
    ready = false;
    tick().then(place);
    const onDown = (e) => {
      if (!el?.contains(e.target) && !tip.anchor?.contains(e.target)) hideTip();
    };
    const onKey = (e) => { if (e.key === 'Escape') hideTip(); };
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('scroll', hideTip, { passive: true });
    window.addEventListener('resize', hideTip);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('scroll', hideTip);
      window.removeEventListener('resize', hideTip);
      window.removeEventListener('keydown', onKey);
    };
  });
</script>

{#if tip.open}
  <div
    class="tip"
    class:above
    class:ready
    bind:this={el}
    role="tooltip"
    style:left="{x}px"
    style:top="{y}px"
    style:--arrow="{arrow}px">
    <div class="tip-head">
      {#if icons.warnings[tip.warning]}<img src={icons.warnings[tip.warning]} alt="" width="20" height="20" />{/if}
      <b>{label}</b>
    </div>
    {#if desc}<p>{desc}.</p>{/if}
    {#if tip.abilities.length}
      <p class="from"><span>{tip.enemy}:</span> {tip.abilities.join(', ')}</p>
    {/if}
  </div>
{/if}
<div class="sr-only" aria-live="polite">{tip.open ? label + '. ' + desc : ''}</div>

<style>
  .tip {
    position: fixed; z-index: 60;
    width: max-content; max-width: min(320px, calc(100vw - 20px));
    display: grid; gap: 6px;
    padding: 12px 14px 13px;
    border-radius: 14px;
    background: var(--popover);
    border: 1px solid var(--border-3);
    box-shadow: var(--shadow);
    font-size: 0.88rem; line-height: 1.45; color: var(--text-2);
    visibility: hidden;
  }
  .tip.ready { visibility: visible; animation: tip-in 0.16s var(--ease); }
  .tip::before {
    content: '';
    position: absolute; left: var(--arrow); top: -6px;
    width: 11px; height: 11px; margin-left: -5.5px;
    background: inherit;
    border: inherit; border-right: 0; border-bottom: 0;
    border-radius: 2px 0 0 0;
    transform: rotate(45deg);
  }
  .tip.above::before { top: auto; bottom: -6px; transform: rotate(225deg); }
  .tip-head { display: flex; align-items: center; gap: 8px; }
  .tip-head img { width: 20px; height: 20px; }
  .tip-head b { color: var(--warn); font-weight: 650; font-size: 0.95rem; }
  .from { padding-top: 6px; border-top: 1px solid var(--border-2); font-size: 0.82rem; }
  .from span { color: var(--text-3); }
  @keyframes tip-in { from { opacity: 0; transform: translateY(-4px); } }
  .above.ready { animation-name: tip-in-up; }
  @keyframes tip-in-up { from { opacity: 0; transform: translateY(4px); } }
</style>
