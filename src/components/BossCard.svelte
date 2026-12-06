<script>
  import Abilities from './Abilities.svelte';
  import Icon from './Icon.svelte';
  import icons, { JOB_NAMES } from '../lib/icons.js';
  import { fmtNum } from '../lib/format.js';
  import { settings } from '../lib/settings.svelte.js';

  let { boss, floor } = $props();

  const job = $derived(settings.job);
  const mine = $derived(job && boss?.jobs?.[job]);
  const others = $derived(Object.entries(boss?.jobs ?? {}).filter(([j]) => j !== job));
</script>

{#if boss}
  <article class="boss" class:final={!boss.name}>
    <div class="boss-hero">
      {#if settings.images && boss.image}
        <img src={boss.image.src} alt={boss.name ?? 'Final floor'} width={boss.image.w} height={boss.image.h} loading="lazy" decoding="async" />
      {/if}
      <div class="boss-title">
        <span class="b-eyebrow"><Icon name="skull" size={15} /> {boss.name ? 'Boss' : 'Final floor'} · Floor {floor}</span>
        <h2>{boss.name ?? 'No boss here'}</h2>
      </div>
    </div>

    <div class="boss-body">
      {#if boss.name}
        <div class="b-stats">
          <span class="chip"><b>HP</b> {fmtNum(boss.hp)}</span>
          <span class="chip">
            <b>Auto-attack</b>
            {#if boss.aaType && icons.damage[boss.aaType]}<img src={icons.damage[boss.aaType]} alt="{boss.aaType} damage" width="14" height="14" />{/if}
            {fmtNum(boss.aa)}
          </span>
        </div>
      {/if}

      {#if boss.abilities.length}
        <section>
          <h3 class="b-h">Abilities</h3>
          <Abilities abilities={boss.abilities} />
        </section>
      {/if}

      {#if boss.notes}
        <section>
          <h3 class="b-h">Strategy notes</h3>
          <div class="prose">{@html boss.notes}</div>
        </section>
      {/if}

      {#if mine}
        <section class="b-mine">
          <h3 class="b-h"><Icon name="star" size={14} /> {JOB_NAMES[job]} tips</h3>
          {#if mine.notes}<div class="prose">{@html mine.notes}</div>{/if}
          {#if mine.times.length}
            <div class="b-times"><span class="b-sub">Kill times</span><ul>{#each mine.times as t}<li>{t}</li>{/each}</ul></div>
          {/if}
        </section>
      {/if}

      {#if others.length}
        <details class="disclosure">
          <summary>
            <Icon name="swords" size={16} />
            {mine ? 'Other jobs' : 'Job-specific tips & kill times'} ({others.length})
            <span class="chev"><Icon name="chevron-down" size={18} /></span>
          </summary>
          <div class="disclosure-body jobs">
            {#each others as [j, info] (j)}
              <div class="job">
                <div class="job-name">{j} <span>{JOB_NAMES[j]}</span></div>
                {#if info.notes}<div class="prose">{@html info.notes}</div>{/if}
                {#if info.times.length}
                  <div class="b-times"><span class="b-sub">Kill times</span><ul>{#each info.times as t}<li>{t}</li>{/each}</ul></div>
                {/if}
              </div>
            {/each}
          </div>
        </details>
      {:else if !mine && job && boss.name}
        <p class="b-none">No {job}-specific notes for this boss yet.</p>
      {/if}
    </div>
  </article>
{:else}
  <p class="b-none">No boss data recorded for this floor.</p>
{/if}

<style>
  .boss {
    border-radius: calc(var(--radius) + 2px);
    border: 1px solid rgb(248 113 113 / 0.35);
    background: linear-gradient(180deg, rgb(248 113 113 / 0.07), var(--surface) 240px);
    overflow: hidden;
    box-shadow: 0 0 0 1px rgb(0 0 0 / 0.2), 0 18px 40px rgb(0 0 0 / 0.3);
  }
  .boss.final { border-color: var(--accent-line); background: linear-gradient(180deg, var(--accent-soft), var(--surface) 240px); }
  .boss-hero { position: relative; background: #000; }
  .boss-hero img { display: block; width: 100%; height: auto; max-height: 320px; object-fit: cover; object-position: 50% 35%; opacity: 0.92; }
  .boss-title {
    position: relative;
    padding: 14px 16px 12px;
    background: linear-gradient(180deg, transparent, rgb(10 12 17 / 0.9) 40%, var(--surface));
    margin-top: -64px;
  }
  .boss-hero:not(:has(img)) .boss-title { margin-top: 0; background: none; }
  .b-eyebrow {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 0.72rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
    color: var(--boss);
  }
  .final .b-eyebrow { color: var(--accent); }
  .boss-title h2 { margin-top: 4px; font-family: var(--font-display); font-size: 1.7rem; font-weight: 700; letter-spacing: 0.01em; }
  .boss-body { display: grid; gap: 18px; padding: 6px 16px 18px; }
  .b-stats { display: flex; flex-wrap: wrap; gap: 8px; }
  .b-stats img { width: 14px; height: 14px; }
  .b-h {
    display: flex; align-items: center; gap: 6px;
    font-size: 0.75rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
    color: var(--text-3); margin-bottom: 8px;
  }
  .b-mine { padding: 12px 14px; border-radius: var(--radius-sm); background: var(--accent-soft); border: 1px solid var(--accent-line); }
  .b-mine .b-h { color: var(--accent); }
  .b-times { margin-top: 8px; font-size: 0.88rem; color: var(--text-2); }
  .b-times ul { margin: 4px 0 0; padding-left: 1.2em; }
  .b-sub { font-size: 0.72rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-3); }
  .jobs { display: grid; gap: 12px; }
  .job { padding-top: 10px; border-top: 1px solid var(--border); }
  .job:first-child { border-top: 0; padding-top: 0; }
  .job-name { font-weight: 800; color: var(--accent); margin-bottom: 2px; }
  .job-name span { font-weight: 500; color: var(--text-3); font-size: 0.85rem; margin-left: 4px; }
  .b-none { color: var(--text-3); font-size: 0.88rem; }
  @media (min-width: 640px) {
    .boss-body { padding: 6px 22px 22px; }
    .boss-title { padding: 16px 22px 12px; }
    .boss-title h2 { font-size: 2rem; }
  }
</style>
