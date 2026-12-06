<script>
  import icons, { STATUSES, VULN_SHORT, vulnText } from '../lib/icons.js';
  let { vulns } = $props();
  const entries = $derived(STATUSES.filter((s) => vulns[s]).map((s) => ({ s, st: vulns[s] })));
</script>

{#if entries.length}
  <ul class="vulns" aria-label="Status vulnerabilities">
    {#each entries as { s, st } (s)}
      {@const src = icons.vulns[s + ':' + st]}
      <li class="v v-{st}" title={vulnText(s, st)}>
        {#if src}<img {src} alt="" width="22" height="26" loading="lazy" />{:else}<span class="v-q">?</span>{/if}
        <span class="v-label">{VULN_SHORT[s]}</span>
        <span class="sr-only">{vulnText(s, st)}</span>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .vulns {
    list-style: none; margin: 0; padding: 0;
    display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 4px;
    max-width: 360px;
  }
  .v { display: grid; justify-items: center; gap: 2px; }
  .v img { width: 22px; height: 26px; display: block; }
  .v-q { width: 22px; height: 26px; display: grid; place-items: center; color: var(--text-3); }
  .v-label { font-size: 0.66rem; font-weight: 650; letter-spacing: 0.02em; line-height: 1.1; }
  .v-vulnerable .v-label { color: var(--good); }
  .v-immune img { opacity: 0.55; }
  .v-immune .v-label { color: var(--text-3); text-decoration: line-through; text-decoration-color: rgb(252 165 165 / 0.7); }
  .v-unknown .v-label { color: var(--text-3); }
</style>
