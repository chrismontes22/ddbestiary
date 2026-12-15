<script>
  import Sheet from './Sheet.svelte';
  import Toggle from './Toggle.svelte';
  import Icon from './Icon.svelte';
  import { ui } from '../lib/ui.svelte.js';
  import { settings, resetSettings, setView } from '../lib/settings.svelte.js';
  import { wake } from '../lib/wakelock.svelte.js';
  import { JOB_GROUPS, JOB_NAMES } from '../lib/icons.js';

  const densities = [
    ['detailed', 'Detailed', 'Abilities and notes always open.'],
    ['compact', 'Compact', 'Aggro, warnings, HP and weaknesses. Tap a card for abilities.'],
  ];
  const pictures = [
    ['none', 'No pictures'],
    ['small', 'Small'],
    ['large', 'Large'],
  ];
  const sizes = [['s', 'Small'], ['m', 'Normal'], ['l', 'Large'], ['xl', 'Huge']];
  const themes = [['dark', 'Dark', 'moon'], ['light', 'Light', 'sun']];
</script>

<!-- Little sketches of an enemy card, used as option previews -->
{#snippet sketch(kind)}
  <svg class="sketch" viewBox="0 0 48 32" aria-hidden="true">
    <rect class="frame" x="0.75" y="0.75" width="46.5" height="30.5" rx="5" />
    {#if kind === 'large'}
      <path class="pic" d="M5.75.75h36.5a5 5 0 0 1 5 5V14H.75V5.75a5 5 0 0 1 5-5z" />
      <rect class="ln strong" x="6" y="18" width="20" height="3" rx="1.5" />
      <rect class="ln" x="6" y="24" width="30" height="2.5" rx="1.25" />
    {:else if kind === 'small'}
      <rect class="pic" x="5" y="5" width="12" height="9" rx="2" />
      <rect class="ln strong" x="20" y="8" width="18" height="3" rx="1.5" />
      <rect class="ln" x="5" y="19" width="34" height="2.5" rx="1.25" />
      <rect class="ln" x="5" y="24" width="26" height="2.5" rx="1.25" />
    {:else if kind === 'compact'}
      <rect class="ln strong" x="6" y="7" width="22" height="3" rx="1.5" />
      <rect class="ln" x="6" y="14" width="34" height="2.5" rx="1.25" />
      <rect class="ln" x="6" y="19" width="28" height="2.5" rx="1.25" />
    {:else}
      <rect class="ln strong" x="6" y="5" width="22" height="3" rx="1.5" />
      <rect class="ln" x="6" y="11" width="34" height="2.5" rx="1.25" />
      <rect class="ln" x="6" y="15.5" width="30" height="2.5" rx="1.25" />
      <rect class="ln" x="6" y="20" width="35" height="2.5" rx="1.25" />
      <rect class="ln" x="6" y="24.5" width="24" height="2.5" rx="1.25" />
    {/if}
  </svg>
{/snippet}

<Sheet bind:open={ui.settings} title="Display options" swipeClose>
  <div class="opts">
    <fieldset>
      <legend>Appearance</legend>
      <div class="themes" role="radiogroup" aria-label="Theme">
        {#each themes as [v, label, icon] (v)}
          <button type="button" role="radio" aria-checked={settings.theme === v} class:active={settings.theme === v} onclick={() => (settings.theme = v)}>
            <Icon name={icon} size={18} /> {label}
          </button>
        {/each}
      </div>
    </fieldset>

    <fieldset>
      <legend>Layout</legend>
      <div class="cards two">
        <button type="button" class="opt" class:active={settings.view === 'floor'} aria-pressed={settings.view === 'floor'} onclick={() => setView('floor')}>
          <span class="opt-icon"><Icon name="page" size={22} /></span>
          <span class="opt-title">One floor per page</span>
          <span class="opt-desc">Swipe or tap the arrows to change floor.</span>
        </button>
        <button type="button" class="opt" class:active={settings.view === 'all'} aria-pressed={settings.view === 'all'} onclick={() => setView('all')}>
          <span class="opt-icon"><Icon name="layers" size={22} /></span>
          <span class="opt-title">All floors</span>
          <span class="opt-desc">All 10 floors of a set on one page. Just keep scrolling.</span>
        </button>
      </div>
    </fieldset>

    <fieldset>
      <legend>Enemy cards</legend>
      <div class="cards two">
        {#each densities as [v, title, desc] (v)}
          <button type="button" class="opt" class:active={settings.density === v} aria-pressed={settings.density === v} onclick={() => (settings.density = v)}>
            {@render sketch(v)}
            <span class="opt-title">{title}</span>
            <span class="opt-desc">{desc}</span>
          </button>
        {/each}
      </div>
      <div class="sub-legend" id="pictures-label">Pictures</div>
      <div class="cards three" role="radiogroup" aria-labelledby="pictures-label">
        {#each pictures as [v, title] (v)}
          <button type="button" class="opt pic-opt" role="radio" aria-checked={settings.pictures === v} class:active={settings.pictures === v} onclick={() => (settings.pictures = v)}>
            {@render sketch(v === 'none' ? 'compact' : v)}
            <span class="opt-title">{title}</span>
          </button>
        {/each}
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
      <legend>Show</legend>
      <div class="toggles">
        <Toggle bind:checked={settings.summary} label="“At a glance” table" desc="A one-line-per-enemy table at the top of every floor." />
        <Toggle bind:checked={settings.swipe} label="Swipe to change floor" desc="Swipe left or right on a floor page." />
        {#if wake.supported}
          <Toggle bind:checked={settings.keepAwake} label="Keep screen on" desc="Stops your phone sleeping while the guide is open." />
        {/if}
      </div>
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
  .opts { display: grid; gap: 26px; }
  fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
  legend, .sub-legend { padding: 0; margin-bottom: 10px; font-size: 0.72rem; font-weight: 650; letter-spacing: 0.09em; text-transform: uppercase; color: var(--text-3); }
  .sub-legend { margin: 14px 0 8px; letter-spacing: 0.06em; text-transform: none; font-size: 0.82rem; font-weight: 600; color: var(--text-2); }
  .cards { display: grid; gap: 10px; }
  .two { grid-template-columns: 1fr 1fr; }
  .three { grid-template-columns: repeat(3, 1fr); }
  .opt {
    display: grid; align-content: start; gap: 4px;
    padding: 12px; text-align: left;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-2);
    background: var(--surface);
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
  }
  .opt:hover { border-color: var(--border-3); }
  .opt.active { border-color: var(--accent); background: var(--accent-soft); box-shadow: inset 0 0 0 1px var(--accent); }
  .opt-icon { color: var(--text-3); margin-bottom: 2px; }
  .opt.active .opt-icon, .opt.active .opt-title { color: var(--accent); }
  .opt-title { font-weight: 600; font-size: 0.92rem; letter-spacing: -0.01em; }
  .opt-desc { font-size: 0.78rem; color: var(--text-3); line-height: 1.4; }
  .pic-opt { justify-items: center; text-align: center; padding: 12px 6px 10px; }

  .sketch { width: 48px; height: 32px; margin-bottom: 4px; display: block; }
  .sketch .frame { fill: var(--surface-2); stroke: var(--border-3); stroke-width: 1.5; }
  .sketch .pic { fill: color-mix(in srgb, var(--text-3) 55%, transparent); }
  .sketch .ln { fill: var(--border-3); }
  .sketch .ln.strong { fill: var(--text-3); }
  .opt.active .sketch .frame { stroke: var(--accent-line); }
  .opt.active .sketch .pic { fill: color-mix(in srgb, var(--accent) 55%, transparent); }
  .opt.active .sketch .ln.strong { fill: var(--accent); }

  .toggles { padding: 0 14px; border-radius: var(--radius-sm); background: var(--surface); border: 1px solid var(--border-2); }
  select { width: 100%; }
  .hint { margin-top: 8px; font-size: 0.8rem; color: var(--text-3); line-height: 1.45; }
  .themes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .themes button {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    min-height: 46px; border-radius: var(--radius-sm);
    border: 1px solid var(--border-2); background: var(--surface);
    font-weight: 600; cursor: pointer;
  }
  .themes button.active { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
  .sizes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .sizes button {
    display: grid; justify-items: center; gap: 2px;
    padding: 8px 0; border-radius: var(--radius-sm);
    border: 1px solid var(--border-2); background: var(--surface); cursor: pointer;
  }
  .sizes button span { font-weight: 650; line-height: 1.2; }
  .sizes button small { font-size: 0.7rem; color: var(--text-3); }
  .sizes button.active { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
  .foot { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding-top: 10px; border-top: 1px solid var(--border); }
  .foot .btn { padding-left: 10px; padding-right: 10px; }
</style>
