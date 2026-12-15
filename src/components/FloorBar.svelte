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
    background: linear-gradient(180deg, transparent, rgb(10 11 15 / 0.85) 40%);
    pointer-events: none;
  }
  .fb {
    pointer-events: auto;
    max-width: 520px; margin: 0 auto;
    display: grid; grid-template-columns: 1fr 1.25fr 1fr; gap: 8px;
    padding: 6px;
    border-radius: 20px;
    background: rgb(28 31 39 / 0.82);
    border: 1px solid var(--border-3);
    box-shadow: 0 16px 40px -8px rgb(0 0 0 / 0.65), inset 0 1px 0 rgb(255 255 255 / 0.05);
    backdrop-filter: blur(18px) saturate(160%);
    -webkit-backdrop-filter: blur(18px) saturate(160%);
  }
  button {
    height: 48px;
    display: flex; align-items: center; justify-content: center; gap: 6px;
    border: 0; border-radius: 14px;
    background: rgb(255 255 255 / 0.05);
    cursor: pointer;
    transition: background 0.15s, transform 0.1s, color 0.15s;
    touch-action: manipulation;
  }
  button:hover:not(:disabled) { background: rgb(255 255 255 / 0.09); }
  button:active:not(:disabled) { transform: scale(0.97); }
  button:disabled { opacity: 0.3; cursor: default; }
  .fb-step { color: var(--text-2); }
  .fb-n { font-weight: 650; font-variant-numeric: tabular-nums; font-size: 0.95rem; }
  .fb-pick { background: rgb(255 255 255 / 0.08); color: var(--text-3); white-space: nowrap; overflow: hidden; }
  .fb-label { font-size: 0.68rem; font-weight: 650; letter-spacing: 0.09em; text-transform: uppercase; }
  .fb-floor { font-size: 1.4rem; font-weight: 700; letter-spacing: -0.03em; color: var(--accent); font-variant-numeric: lining-nums tabular-nums; line-height: 1; }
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
