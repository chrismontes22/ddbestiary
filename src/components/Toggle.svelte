<script>
  let { checked = $bindable(false), label, desc = '' } = $props();
</script>

<label class="toggle">
  <span class="t-text">
    <span class="t-label">{label}</span>
    {#if desc}<span class="t-desc">{desc}</span>{/if}
  </span>
  <input type="checkbox" role="switch" bind:checked />
  <span class="t-switch" aria-hidden="true"></span>
</label>

<style>
  .toggle {
    position: relative;
    display: flex; align-items: center; gap: 14px;
    padding: 12px 0; min-height: 56px;
    cursor: pointer;
  }
  .toggle + :global(.toggle) { border-top: 1px solid var(--border); }
  .t-text { flex: 1; display: grid; gap: 2px; }
  .t-label { font-weight: 550; font-size: 0.95rem; letter-spacing: -0.01em; }
  .t-desc { font-size: 0.8rem; color: var(--text-3); line-height: 1.4; }
  input { position: absolute; opacity: 0; pointer-events: none; }
  .t-switch {
    flex: none; position: relative;
    width: 48px; height: 28px; border-radius: 999px;
    background: var(--surface-3); border: 1px solid var(--border-3);
    transition: background 0.2s, border-color 0.2s;
  }
  .t-switch::after {
    content: ''; position: absolute; top: 3px; left: 3px;
    width: 20px; height: 20px; border-radius: 50%;
    background: var(--text-2);
    transition: transform 0.2s var(--ease), background 0.2s;
  }
  input:checked + .t-switch { background: var(--accent-fill); border-color: var(--accent-fill); }
  input:checked + .t-switch::after { transform: translateX(20px); background: var(--accent-ink); }
  input:focus-visible + .t-switch { outline: 2px solid var(--accent); outline-offset: 2px; }
</style>
