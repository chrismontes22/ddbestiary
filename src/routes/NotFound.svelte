<script>
  import Icon from '../components/Icon.svelte';
</script>

<div class="page nf">
  <div class="eyebrow">404</div>
  <h1>This floor doesn't exist</h1>
  <p>Maybe a trap teleported you somewhere odd.</p>
  <a class="btn primary" href="/"><Icon name="home" size={18} /> Back to the start</a>
</div>

<style>
  .nf { display: grid; justify-items: center; text-align: center; gap: 12px; padding-top: 80px; }
  h1 { font-size: 2rem; font-weight: 700; letter-spacing: -0.03em; }
  p { color: var(--text-2); }
</style>
