<script>
  import Icon from './Icon.svelte';
  import { dragToClose } from '../lib/swipe.js';

  /**
   * Bottom sheet on phones, centred dialog on larger screens. Uses native <dialog>.
   * swipeClose: on phones the sheet can be pulled down to close it.
   */
  let { open = $bindable(false), title, children, footer, onopen, swipeClose = false } = $props();
  let dlg;

  $effect(() => {
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
      onopen?.();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  });
</script>

<dialog
  bind:this={dlg}
  class="sheet"
  aria-label={title}
  onclose={() => (open = false)}
  onclick={(e) => { if (e.target === dlg) open = false; }}>
  {#if open}
    <div class="sheet-panel" use:dragToClose={{ enabled: swipeClose, onclose: () => (open = false) }}>
      <div class="grabber" aria-hidden="true"></div>
      <header class="sheet-head">
        <h2>{title}</h2>
        <button class="icon-btn" type="button" aria-label="Close" onclick={() => (open = false)}>
          <Icon name="x" />
        </button>
      </header>
      <div class="sheet-body">{@render children?.()}</div>
      {#if footer}<footer class="sheet-foot">{@render footer()}</footer>{/if}
    </div>
  {/if}
</dialog>

<style>
  .sheet {
    padding: 0; border: 0; margin: 0;
    margin-top: auto;
    width: 100%; max-width: 100%;
    max-height: 88dvh;
    background: transparent;
    color: var(--text);
    overflow: visible;
  }
  .sheet::backdrop { background: var(--scrim); backdrop-filter: blur(4px); opacity: calc(1 - var(--sheet-pull, 0)); }
  .sheet[open] { animation: sheet-in 0.26s var(--ease); }
  .sheet[open]::backdrop { animation: fade-in 0.2s ease; }

  .sheet-panel {
    display: flex; flex-direction: column;
    max-height: 88dvh;
    background: var(--bg-2);
    border: 1px solid var(--border-3);
    border-bottom: 0;
    border-radius: 24px 24px 0 0;
    box-shadow: var(--shadow);
    padding-bottom: var(--safe-bottom);
  }
  .grabber { width: 38px; height: 4px; border-radius: 4px; background: var(--border-3); margin: 8px auto 0; }
  .sheet-head {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 6px 8px 6px 20px;
  }
  .sheet-head h2 { font-size: 1.15rem; font-weight: 650; letter-spacing: -0.02em; }
  .sheet-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 4px 20px 20px; }
  .sheet-foot {
    display: flex; gap: 10px; flex-wrap: wrap; justify-content: space-between;
    padding: 12px 20px 16px; border-top: 1px solid var(--border);
  }

  @media (min-width: 720px) {
    .sheet { margin: auto; width: min(560px, calc(100% - 48px)); max-height: 84dvh; }
    .sheet[open] { animation: pop-in 0.2s var(--ease); }
    .sheet-panel { border-radius: 24px; border-bottom: 1px solid var(--border-3); max-height: 84dvh; padding-bottom: 0; }
    .grabber { display: none; }
    .sheet-head { padding-top: 12px; }
  }

  @keyframes sheet-in { from { transform: translateY(40px); opacity: 0.4; } }
  @keyframes pop-in { from { transform: translateY(10px) scale(0.98); opacity: 0; } }
  @keyframes fade-in { from { opacity: 0; } }
</style>
