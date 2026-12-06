<script>
  import Icon from './Icon.svelte';

  /** Fixed bottom bar: ‹ prev · Floor N (tap to pick) · next › */
  let { floor, max, onprev, onnext, onpick } = $props();
  const isBoss = $derived(floor % 10 === 0);
</script>

<nav class="floorbar" aria-label="Floor navigation">
  <div class="fb">
    <button type="button" class="fb-step" disabled={floor <= 1} onclick={onprev} aria-label="Previous floor">
      <Icon name="chevron-left" size={22} />
      <span class="fb-n">{floor > 1 ? floor - 1 : ''}</span>
    </button>
    <button type="button" class="fb-pick" onclick={onpick} aria-label="Floor {floor}. Choose another floor">
      <span class="fb-label">{isBoss ? 'Boss' : 'Floor'}</span>
      <span class="fb-floor" class:boss={isBoss}>{floor}</span>
      <Icon name="grid" size={16} />
    </button>
    <button type="button" class="fb-step next" disabled={floor >= max} onclick={onnext} aria-label="Next floor">
      <span class="fb-n">{floor < max ? floor + 1 : ''}</span>
      <Icon name="chevron-right" size={22} />
    </button>
  </div>
</nav>

<style>
  .floorbar {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 30;
    padding: 8px max(10px, env(safe-area-inset-right)) calc(8px + var(--safe-bottom)) max(10px, env(safe-area-inset-left));
    background: linear-gradient(180deg, transparent, rgb(10 12 17 / 0.9) 30%);
    pointer-events: none;
  }
  .fb {
    pointer-events: auto;
    max-width: 520px; margin: 0 auto;
    display: grid; grid-template-columns: 1fr 1.25fr 1fr; gap: 8px;
    padding: 6px;
    border-radius: 20px;
    background: rgb(22 26 35 / 0.92);
    border: 1px solid var(--border-2);
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.5);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }
  button {
    height: 48px;
    display: flex; align-items: center; justify-content: center; gap: 6px;
    border: 0; border-radius: 14px;
    background: var(--surface-2);
    cursor: pointer;
    transition: background 0.15s, transform 0.1s, color 0.15s;
    touch-action: manipulation;
  }
  button:hover:not(:disabled) { background: var(--surface-3); }
  button:active:not(:disabled) { transform: scale(0.97); }
  button:disabled { opacity: 0.3; cursor: default; }
  .fb-step { color: var(--text-2); }
  .fb-n { font-weight: 700; font-variant-numeric: tabular-nums; font-size: 0.95rem; }
  .fb-pick { background: var(--surface-3); color: var(--text-3); white-space: nowrap; overflow: hidden; }
  .fb-label { font-size: 0.7rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; }
  .fb-floor { font-family: var(--font-display); font-size: 1.45rem; font-weight: 700; color: var(--accent); font-variant-numeric: lining-nums tabular-nums; line-height: 1; }
  .fb-floor.boss { color: var(--boss); }
  /* Narrow phone + big text: drop the word "Floor", keep the number */
  @media (max-width: 430px) {
    :global(html[data-text='l']) .fb-label,
    :global(html[data-text='xl']) .fb-label,
    :global(html[data-text='l']) .fb-pick :global(svg),
    :global(html[data-text='xl']) .fb-pick :global(svg) { display: none; }
  }
  @media (max-width: 340px) { .fb-label { display: none; } }
  /* Desktop: centre on the content column, not the whole window (sidebar is 290px) */
  @media (min-width: 1100px) { .floorbar { left: 290px; } }
</style>
