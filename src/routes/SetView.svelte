<script>
  import { tick, untrack } from 'svelte';
  import EnemyGlance from '../components/EnemyGlance.svelte';
  import EnemyList from '../components/EnemyList.svelte';
  import BossCard from '../components/BossCard.svelte';
  import SetNotes from '../components/SetNotes.svelte';
  import SetChips from '../components/SetChips.svelte';
  import AggroBadge from '../components/AggroBadge.svelte';
  import Icon from '../components/Icon.svelte';
  import { floorsOf, enemiesOn, setIndexFor } from '../lib/data.js';
  import { setHref } from '../lib/dungeons.js';
  import { settings, rememberFloor } from '../lib/settings.svelte.js';
  import { bringToTop, flash } from '../lib/scroll.js';

  /** "All floors" layout: the ten floors of one set on a single page. Scroll down to continue. */
  let { data, set, target = 0, jumpKey = 0, oncurrent } = $props();

  const floors = $derived(floorsOf(set));
  const next = $derived(data.sets[setIndexFor(set.start) + 1]);
  const prev = $derived(data.sets[setIndexFor(set.start) - 1]);

  // The card picked in "At a glance" (gets a "Back to At a glance" button above it)
  let jump = $state({ floor: 0, id: null });

  // Track which floor is at the top of the screen (floor bar, sidebar, "continue where you left off")
  let current = 0;
  const visible = new Set();
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        const n = +en.target.dataset.floor;
        if (en.isIntersecting) visible.add(n);
        else visible.delete(n);
      }
      if (visible.size) setCurrent(Math.min(...visible));
    },
    { rootMargin: '-120px 0px -55% 0px' },
  );
  $effect(() => () => io.disconnect());

  function observe(node) {
    io.observe(node);
    return {
      destroy() {
        io.unobserve(node);
        visible.delete(+node.dataset.floor);
      },
    };
  }

  function setCurrent(n) {
    if (n === current) return;
    current = n;
    oncurrent?.(n);
    rememberFloor(data.key, n);
  }

  export function scrollToFloor(n, smooth = true) {
    n = Math.max(set.start, Math.min(set.end, n));
    bringToTop(document.getElementById('f-' + n), smooth);
    setCurrent(n);
  }

  // Land on ?f=N when opened, and again when a sidebar / floor-picker link changes it
  $effect(() => {
    jumpKey;
    untrack(() => {
      if (target > set.start && target <= set.end) tick().then(() => scrollToFloor(target, false));
      else setCurrent(set.start);
    });
  });

  async function onjump(n, enemy) {
    jump = { floor: n, id: enemy.id };
    await tick();
    const slot = document.getElementById('f' + n + '-e-' + enemy.id);
    bringToTop(slot);
    flash(slot?.querySelector('.enemy'));
  }

  function back(n) {
    bringToTop(document.getElementById('glance-' + n));
    jump = { floor: 0, id: null };
  }

  const aggroMix = (list) =>
    ['sight', 'sound', 'proximity']
      .map((a) => ({ a, n: list.filter((e) => !e.special && e.aggro === a).length }))
      .filter((x) => x.n);
</script>

<div class="set-view">
  <header class="set-head">
    <div class="eyebrow">{data.name} · All floors</div>
    <h1>Floors <span class="num">{set.start}–{set.end}</span></h1>
    {#if set.boss?.name}
      <p class="boss-line"><Icon name="skull" size={16} /> Boss on floor {set.end}: <b>{set.boss.name}</b></p>
    {/if}
    <SetChips {set} />
    <SetNotes {set} />
  </header>

  {#each floors as n (n)}
    {@const isBoss = n === set.end}
    {@const list = isBoss ? [] : enemiesOn(set, n)}
    <section class="floor-section" id="f-{n}" data-floor={n} use:observe aria-label="Floor {n}">
      <div class="floor-divider" class:boss={isBoss}>
        <h2 class="fd-title">
          <span class="fd-word">Floor</span>
          <span class="fd-num">{#if isBoss}<Icon name="skull" size={16} />{/if}{n}</span>
        </h2>
        {#if isBoss}
          <span class="fd-meta boss-name">{set.boss?.name ?? 'Final floor'}</span>
        {:else}
          <span class="fd-meta">
            {#each aggroMix(list) as m (m.a)}<span class="fd-mix"><AggroBadge aggro={m.a} compact />{m.n}</span>{/each}
          </span>
        {/if}
      </div>

      {#if isBoss}
        <BossCard boss={set.boss} floor={n} />
      {:else}
        {#if settings.summary && list.length > 1}
          <EnemyGlance enemies={list} floor={n} id="glance-{n}" onjump={(e) => onjump(n, e)} />
        {/if}
        <EnemyList {set} floor={n} idPrefix="f{n}-" jumped={jump.floor === n ? jump.id : null} onback={() => back(n)} />
      {/if}
    </section>
  {/each}

  <nav class="set-end" aria-label="Other floor sets">
    {#if next}
      <a class="continue" href={setHref(data.key, next.start)}>
        <span class="c-text">
          <span class="c-eyebrow">Continue</span>
          <span class="c-main">Floors {next.start}–{next.end}</span>
          {#if next.boss?.name}<span class="c-sub">Boss: {next.boss.name}</span>{/if}
        </span>
        <span class="c-go"><Icon name="arrow-down" size={20} /></span>
      </a>
    {:else}
      <p class="the-end">That's the bottom of {data.name}. Good luck!</p>
    {/if}
    {#if prev}
      <a class="btn ghost sm" href={setHref(data.key, prev.start)}><Icon name="chevron-left" size={16} /> Floors {prev.start}–{prev.end}</a>
    {/if}
  </nav>
</div>

<style>
  .set-view { --jump-offset: calc(var(--sticky-top) + var(--divider-h) + 10px); }

  .set-head { display: grid; gap: 12px; margin-bottom: 18px; }
  h1 { font-size: 2.3rem; font-weight: 700; letter-spacing: -0.035em; line-height: 1.05; color: var(--text-2); }
  .num { color: var(--text); font-variant-numeric: tabular-nums; }
  .boss-line { display: flex; align-items: center; gap: 7px; font-size: 0.92rem; color: var(--text-2); }
  .boss-line :global(svg) { color: var(--boss); }
  .boss-line b { color: var(--text); font-weight: 600; }

  .floor-section { scroll-margin-top: var(--sticky-top); display: grid; gap: 16px; padding-bottom: 30px; }
  .floor-section + .floor-section { margin-top: 14px; }
  /* Full-width band that marks where each floor starts (and stays pinned while you read it) */
  .floor-divider {
    position: sticky; top: var(--sticky-top); z-index: 10;
    height: var(--divider-h);
    display: flex; align-items: center; gap: 12px;
    margin: 0 -14px; padding: 0 14px;
    background: var(--surface-2);
    border-top: 3px solid var(--accent-fill);
    border-bottom: 1px solid var(--border-3);
    box-shadow: 0 10px 20px -14px rgb(0 0 0 / 0.55);
  }
  .floor-divider.boss { border-top-color: var(--boss); }
  .fd-title { display: flex; align-items: center; gap: 10px; white-space: nowrap; }
  .fd-word { font-size: 0.78rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--text-2); }
  .fd-num {
    display: inline-flex; align-items: center; justify-content: center; gap: 5px;
    min-width: 48px; height: 34px; padding: 0 10px;
    border-radius: 10px;
    background: var(--accent-fill); color: var(--accent-ink);
    font-size: 1.2rem; font-weight: 800; letter-spacing: -0.02em; font-variant-numeric: tabular-nums;
  }
  .boss .fd-word { color: var(--boss); }
  .boss .fd-num { background: var(--boss); color: #fff; }
  .fd-meta { margin-left: auto; display: flex; gap: 10px; font-size: 0.85rem; font-weight: 650; color: var(--text-2); }
  .fd-mix { display: inline-flex; align-items: center; gap: 4px; font-variant-numeric: tabular-nums; }
  .boss-name { color: var(--boss); font-weight: 600; max-width: 55%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }

  .set-end { display: grid; justify-items: start; gap: 14px; margin-top: 8px; }
  .continue {
    width: 100%;
    display: flex; align-items: center; gap: 14px;
    padding: 18px 20px;
    border-radius: var(--radius);
    border: 1px solid var(--accent-line);
    background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 14%, transparent), color-mix(in srgb, var(--accent) 3%, transparent) 70%);
    color: var(--text); text-decoration: none !important;
    transition: border-color 0.15s, transform 0.15s;
  }
  .continue:hover { border-color: var(--accent); }
  .continue:active { transform: scale(0.99); }
  .c-text { flex: 1; display: grid; gap: 2px; }
  .c-eyebrow { font-size: 0.72rem; font-weight: 600; letter-spacing: 0.09em; text-transform: uppercase; color: var(--accent); }
  .c-main { font-size: 1.25rem; font-weight: 700; letter-spacing: -0.02em; }
  .c-sub { font-size: 0.85rem; color: var(--text-3); }
  .c-go { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--accent-fill); color: var(--accent-ink); }
  .the-end { width: 100%; text-align: center; color: var(--text-3); padding: 16px; }

  @media (min-width: 640px) {
    .floor-divider { margin: 0 -24px; padding: 0 24px; }
    h1 { font-size: 2.7rem; }
  }
</style>
