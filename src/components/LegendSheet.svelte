<script>
  import Sheet from './Sheet.svelte';
  import AggroBadge from './AggroBadge.svelte';
  import { ui } from '../lib/ui.svelte.js';
  import icons, { AGGRO_DESC, STATUSES, VULN_LABEL } from '../lib/icons.js';
</script>

<Sheet bind:open={ui.legend} title="Icon legend">
  <div class="legend">
    <section>
      <h3>Aggro type</h3>
      <ul>
        {#each ['sight', 'sound', 'proximity'] as a (a)}
          <li><AggroBadge aggro={a} /><span>{AGGRO_DESC[a]}</span></li>
        {/each}
        <li><span class="tag tag-patrol"><img src={icons.patrol} alt="" /> Patrol</span><span>Walks a route around the floor instead of standing still.</span></li>
      </ul>
    </section>

    <section>
      <h3>Warnings</h3>
      <p class="p">Tap any warning icon on a floor to see what it means and which ability causes it.</p>
      <ul>
        {#each Object.keys(icons.warningLabels) as w (w)}
          <li><img class="w" src={icons.warnings[w]} alt="" width="22" height="22" /><span><b>{icons.warningLabels[w]}</b> · {icons.warningDescriptions[w]}</span></li>
        {/each}
      </ul>
    </section>

    <section>
      <h3>Status vulnerabilities</h3>
      <p class="p">Coloured shield = the status works on this enemy. Grey shield (crossed-out label) = immune. <b>Resolution</b> shows whether the enemy is weak to the Pomander of Resolution transformation.</p>
      <div class="vgrid">
        {#each STATUSES as s (s)}
          <div class="vcell">
            <div class="vpair">
              {#if icons.vulns[s + ':vulnerable']}<img src={icons.vulns[s + ':vulnerable']} alt="{VULN_LABEL[s]} works" width="22" height="26" />{/if}
              {#if icons.vulns[s + ':immune']}<img class="dim" src={icons.vulns[s + ':immune']} alt="Immune to {VULN_LABEL[s]}" width="22" height="26" />{/if}
            </div>
            <span>{VULN_LABEL[s]}</span>
          </div>
        {/each}
      </div>
    </section>

    <section>
      <h3>HP &amp; auto-attack bars</h3>
      <p class="p">Bars compare enemies within the same floor set; a full bar is the toughest regular enemy there. A <b>striped</b> bar is stronger still, which is usually a mimic.</p>
    </section>

    <section>
      <h3>Damage type</h3>
      <ul>
        <li><img class="w" src={icons.damage.physical} alt="" width="18" height="18" /><span>Physical damage</span></li>
        <li><img class="w" src={icons.damage.magic} alt="" width="18" height="18" /><span>Magic damage</span></li>
        {#if icons.damage.unique}<li><img class="w" src={icons.damage.unique} alt="" width="18" height="18" /><span>Unique / unaspected damage</span></li>{/if}
      </ul>
    </section>
  </div>
</Sheet>

<style>
  .legend { display: grid; gap: 22px; }
  h3 { font-size: 0.72rem; font-weight: 650; letter-spacing: 0.09em; text-transform: uppercase; color: var(--text-3); margin-bottom: 10px; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  li { display: grid; grid-template-columns: 112px 1fr; gap: 12px; align-items: center; font-size: 0.88rem; color: var(--text-2); }
  li > :first-child { justify-self: start; }
  li b { color: var(--text); }
  .w { width: 22px; height: 22px; }
  .tag-patrol img { width: 8px; height: 13px; }
  .p { font-size: 0.88rem; color: var(--text-2); line-height: 1.5; margin-bottom: 10px; }
  .p b { color: var(--text); }
  .vgrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .vcell { display: grid; justify-items: center; gap: 4px; padding: 8px; border-radius: var(--radius-xs); background: var(--surface); border: 1px solid var(--border-2); font-size: 0.8rem; font-weight: 600; }
  .vpair { display: flex; gap: 6px; }
  .dim { opacity: 0.55; }
</style>
