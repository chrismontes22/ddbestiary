<script>
  import Sheet from './Sheet.svelte';
  import Toggle from './Toggle.svelte';
  import Icon from './Icon.svelte';
  import { ui } from '../lib/ui.svelte.js';
  import { settings, resetSettings, setView } from '../lib/settings.svelte.js';
  import { wake } from '../lib/wakelock.svelte.js';
  import { JOB_GROUPS, JOB_NAMES } from '../lib/icons.js';

  const sizes = [['s', 'Small'], ['m', 'Normal'], ['l', 'Large'], ['xl', 'Huge']];
</script>

<Sheet bind:open={ui.settings} title="Display options">
  <div class="opts">
    <fieldset>
      <legend>Layout</legend>
      <div class="cards">
        <button type="button" class="opt" class:active={settings.view === 'floor'} aria-pressed={settings.view === 'floor'} onclick={() => setView('floor')}>
          <span class="opt-icon"><Icon name="page" size={22} /></span>
          <span class="opt-title">One floor per page</span>
          <span class="opt-desc">Big floor number, swipe or tap the arrows to change floor.</span>
        </button>
        <button type="button" class="opt" class:active={settings.view === 'all'} aria-pressed={settings.view === 'all'} onclick={() => setView('all')}>
          <span class="opt-icon"><Icon name="layers" size={22} /></span>
          <span class="opt-title">All floors on one page</span>
          <span class="opt-desc">Every floor in one scroll, split by floor dividers.</span>
        </button>
      </div>
    </fieldset>

    <fieldset>
      <legend>Enemy cards</legend>
      <div class="cards">
        <button type="button" class="opt" class:active={settings.density === 'compact'} aria-pressed={settings.density === 'compact'} onclick={() => (settings.density = 'compact')}>
          <span class="opt-title">Compact</span>
          <span class="opt-desc">Aggro, warnings, HP and weaknesses. Tap a card for abilities.</span>
        </button>
        <button type="button" class="opt" class:active={settings.density === 'detailed'} aria-pressed={settings.density === 'detailed'} onclick={() => (settings.density = 'detailed')}>
          <span class="opt-title">Detailed</span>
          <span class="opt-desc">Abilities, notes and picture always open.</span>
        </button>
      </div>
    </fieldset>

    <fieldset>
      <legend>Show</legend>
      <div class="toggles">
      <Toggle bind:checked={settings.images} label="Enemy pictures" desc="Turn off to save mobile data and fit more on screen." />
      <Toggle bind:checked={settings.summary} label="“At a glance” list" desc="A one-line-per-enemy list at the top of each floor page." />
      <Toggle bind:checked={settings.swipe} label="Swipe to change floor" desc="Swipe left or right on a floor page." />
      {#if wake.supported}
        <Toggle bind:checked={settings.keepAwake} label="Keep screen on" desc="Stops your phone sleeping while the guide is open." />
      {/if}
      </div>
    </fieldset>

    <fieldset>
      <legend><label for="job-select">Your job</label></legend>
      <select id="job-select" bind:value={settings.job}>
        <option value="">None selected</option>
        {#each JOB_GROUPS as [group, jobs] (group)}
          <optgroup label={group}>
            {#each jobs as j (j)}<option value={j}>{j} · {JOB_NAMES[j]}</option>{/each}
          </optgroup>
        {/each}
      </select>
      <p class="hint">Adds the community's difficulty rating for your job to enemy cards and puts your job's boss tips first.</p>
    </fieldset>

    <fieldset>
      <legend>Text size</legend>
      <div class="sizes" role="radiogroup" aria-label="Text size">
        {#each sizes as [v, label] (v)}
          <button type="button" role="radio" aria-checked={settings.textSize === v} class:active={settings.textSize === v} onclick={() => (settings.textSize = v)}>
            <span style:font-size={{ s: '0.85rem', m: '1rem', l: '1.15rem', xl: '1.3rem' }[v]}>Aa</span>
            <small>{label}</small>
          </button>
        {/each}
      </div>
    </fieldset>

    <div class="foot">
      <button type="button" class="btn sm ghost" onclick={() => { ui.settings = false; ui.legend = true; }}><Icon name="help" size={16} /> Icon legend</button>
      <button type="button" class="btn sm ghost" onclick={resetSettings}>Reset to defaults</button>
    </div>
  </div>
</Sheet>

<style>
  .opts { display: grid; gap: 22px; }
  fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
  legend { padding: 0; margin-bottom: 10px; font-size: 0.75rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-3); }
  .cards { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .opt {
    display: grid; align-content: start; gap: 4px;
    padding: 12px; text-align: left;
    border-radius: var(--radius-sm);
    border: 1.5px solid var(--border);
    background: var(--surface);
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
  }
  .opt:hover { border-color: var(--border-2); }
  .opt.active { border-color: var(--accent); background: var(--accent-soft); }
  .opt-icon { color: var(--text-3); margin-bottom: 2px; }
  .opt.active .opt-icon, .opt.active .opt-title { color: var(--accent); }
  .opt-title { font-weight: 700; font-size: 0.92rem; }
  .opt-desc { font-size: 0.78rem; color: var(--text-3); line-height: 1.4; }
  .toggles { padding: 0 14px; border-radius: var(--radius-sm); background: var(--surface); border: 1px solid var(--border); }
  select { width: 100%; }
  .hint { margin-top: 8px; font-size: 0.8rem; color: var(--text-3); line-height: 1.45; }
  .sizes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .sizes button {
    display: grid; justify-items: center; gap: 2px;
    padding: 8px 0; border-radius: var(--radius-sm);
    border: 1.5px solid var(--border); background: var(--surface); cursor: pointer;
  }
  .sizes button span { font-weight: 700; line-height: 1.2; }
  .sizes button small { font-size: 0.7rem; color: var(--text-3); }
  .sizes button.active { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); }
  .foot { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding-top: 6px; border-top: 1px solid var(--border); }
  .foot .btn { padding-left: 10px; padding-right: 10px; }
</style>
