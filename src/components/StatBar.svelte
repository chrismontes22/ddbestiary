<script>
  import { fmtNum } from '../lib/format.js';
  let { label, kind, text, value, max } = $props();
  const over = $derived(!!value && value > max);
  const pct = $derived(value ? Math.max(4, Math.min(100, (value / max) * 100)) : 0);
</script>

<div class="stat stat-{kind}" class:over title={over ? label + ' is higher than the regular enemies in this set' : undefined}>
  <span class="s-label">{label}</span>
  <span class="s-track"><span class="s-fill" style:width="{pct}%"></span></span>
  <span class="s-val">{fmtNum(text)}</span>
</div>

<style>
  .stat {
    --c: var(--hp);
    display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 8px;
    min-width: 0;
  }
  .stat-aa { --c: var(--aa); }
  .s-label { font-size: 0.68rem; font-weight: 800; letter-spacing: 0.06em; color: var(--text-3); }
  .s-track {
    position: relative; height: 6px; border-radius: 6px; overflow: hidden;
    background: color-mix(in srgb, var(--c) 12%, var(--surface-3));
  }
  .s-fill {
    position: absolute; inset: 0 auto 0 0;
    border-radius: 6px;
    background: linear-gradient(90deg, color-mix(in srgb, var(--c) 55%, transparent), var(--c));
  }
  .over .s-fill {
    background: repeating-linear-gradient(-45deg, var(--c) 0 5px, color-mix(in srgb, var(--c) 55%, transparent) 5px 10px);
  }
  .s-val {
    font-size: 0.85rem; font-weight: 700; color: var(--text);
    font-variant-numeric: tabular-nums;
    min-width: 3.4em; text-align: right;
  }
</style>
