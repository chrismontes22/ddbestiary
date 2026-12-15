<script>
  import Icon from './Icon.svelte';

  /** Bottom bar, docked edge to edge: ‹ prev · floor picker · next › */
  let { floor, max, onprev, onnext, onpick } = $props();
  const isBoss = $derived(floor % 10 === 0);
</script>

<nav class="floorbar" aria-label="Floor navigation">
  <div class="fb">
    <button type="button" class="fb-step" disabled={floor <= 1} onclick={onprev} aria-label="Previous floor">
      <Icon name="chevron-left" size={20} />
      <span class="fb-n">{floor > 1 ? floor - 1 : ''}</span>
    </button>
    <button type="button" class="fb-pick" onclick={onpick} aria-label="Floor {floor}. Choose another floor">
      <Icon name="grid" size={16} />
      <span class="fb-floor" class:boss={isBoss}>{floor}</span>
    </button>
    <button type="button" class="fb-step next" disabled={floor >= max} onclick={onnext} aria-label="Next floor">
      <span class="fb-n">{floor < max ? floor + 1 : ''}</span>
      <Icon name="chevron-right" size={20} />
    </button>
  </div>
</nav>

<style>
  .floorbar {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 30;
    padding: 0 env(safe-area-inset-right) var(--safe-bottom) env(safe-area-inset-left);
    background: var(--surface);
    border-top: 1px solid var(--border-3);
    box-shadow: 0 -6px 18px -14px rgb(0 0 0 / 0.6);
  }
  .fb { display: grid; grid-template-columns: 1fr 1fr 1fr; height: var(--floorbar-h); }
  button {
    display: flex; align-items: center; justify-content: center; gap: 6px;
    border: 0; border-radius: 0;
    background: none;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
    touch-action: manipulation;
  }
  button + button { border-left: 1px solid var(--border-2); }
  button:hover:not(:disabled) { background: rgb(var(--ink) / 0.05); }
  button:active:not(:disabled) { background: rgb(var(--ink) / 0.09); }
  button:disabled { opacity: 0.3; cursor: default; }
  .fb-step { color: var(--text-2); }
  .fb-n { font-weight: 650; font-variant-numeric: tabular-nums; font-size: 0.95rem; }
  .fb-pick { color: var(--text-3); }
  .fb-floor { font-size: 1.15rem; font-weight: 750; letter-spacing: -0.02em; color: var(--accent); font-variant-numeric: tabular-nums; }
  .fb-floor.boss { color: var(--boss); }
  /* Desktop: sits under the content column, not the sidebar (290px) */
  @media (min-width: 1100px) { .floorbar { left: 290px; } }
</style>
