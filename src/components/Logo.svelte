<script>
  let { size = 32 } = $props();
</script>

<svg class="logo" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
  <defs>
    <linearGradient id="lg-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbe38e" />
      <stop offset="1" stop-color="#c9952a" />
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="62" height="62" rx="16" fill="#12151d" stroke="#2a3142" stroke-width="2" />
  <path d="M32 9 55 32 32 55 9 32Z" fill="none" stroke="url(#lg-gold)" stroke-width="3.5" stroke-linejoin="round" />
  <path d="M21 28h7.5v6H35v6h7.5" fill="none" stroke="url(#lg-gold)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
</svg>

<style>
  .logo { display: block; flex: none; }
</style>
