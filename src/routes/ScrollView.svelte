<script>
  import { tick, untrack } from 'svelte';
  import EnemyList from '../components/EnemyList.svelte';
  import BossCard from '../components/BossCard.svelte';
  import SetNotes from '../components/SetNotes.svelte';
  import AggroBadge from '../components/AggroBadge.svelte';
  import Icon from '../components/Icon.svelte';
  import { floorsOf, enemiesOn, setIndexFor, setSummary } from '../lib/data.js';
  import { progress, rememberFloor } from '../lib/settings.svelte.js';
  import { reducedMotion } from '../lib/format.js';

  /** "All floors on one page" layout. Floor sets are collapsible so the page stays fast. */
  let { data, target = 0, jumpKey = 0, oncurrent } = $props();

  let expanded = $state({});
  let current = 0;

  // Track which floor is at the top of the screen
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

  export async function scrollToFloor(n, smooth = true) {
    n = Math.max(1, Math.min(data.maxFloor, n));
    const idx = setIndexFor(n);
    // Only animate short hops; long jumps are instant (and reliable).
    if (Math.abs(n - current) > 2) smooth = false;
    if (!expanded[idx]) {
      expanded[idx] = true;
      smooth = false;
      await tick();
    }
    const el = document.getElementById('f-' + n);
    el?.scrollIntoView({ behavior: smooth && !reducedMotion() ? 'smooth' : 'instant', block: 'start' });
    setCurrent(n);
  }

  // Initial position, and again whenever the URL changes (sidebar links, back button)
  $effect(() => {
    jumpKey;
    const n = untrack(() => target || progress.floors[data.key] || 1);
    scrollToFloor(n, false);
  });

  function toggleSet(i) {
    expanded[i] = !expanded[i];
  }
  const expandAll = () => data.sets.forEach((_, i) => (expanded[i] = true));
  const collapseAll = () => {
    const keep = setIndexFor(current || 1);
    expanded = { [keep]: true };
    tick().then(() => document.getElementById('set-' + data.sets[keep].start)?.scrollIntoView({ block: 'start' }));
  };

  async function continueTo(i) {
    expanded[i] = true;
    await tick();
    scrollToFloor(data.sets[i].start);
  }

  const aggroMix = (list) =>
    ['sight', 'sound', 'proximity']
      .map((a) => ({ a, n: list.filter((e) => !e.special && e.aggro === a).length }))
      .filter((x) => x.n);
</script>

<div class="scroll-view">
  <header class="sv-head">
    <div class="eyebrow">All floors · {data.maxFloor / 10} sets</div>
    <h1>{data.name}</h1>
    <div class="sv-actions">
      <button type="button" class="btn sm" onclick={expandAll}><Icon name="expand" size={16} /> Expand all</button>
      <button type="button" class="btn sm ghost" onclick={collapseAll}><Icon name="collapse" size={16} /> Collapse others</button>
    </div>
  </header>

  {#each data.sets as set, i (set.start)}
    {@const open = !!expanded[i]}
    <section class="set-block" class:open id="set-{set.start}">
      <button type="button" class="set-divider" aria-expanded={open} onclick={() => toggleSet(i)}>
        <span class="sd-range"><small>Floors</small>{set.start}–{set.end}</span>
        <span class="sd-info">
          <span class="sd-boss"><Icon name="skull" size={14} /> {set.boss?.name ?? 'No boss'}</span>
          <span class="sd-meta">{setSummary(set)}</span>
        </span>
        <span class="sd-chev"><Icon name="chevron-down" size={20} /></span>
      </button>

      {#if open}
        <div class="set-content">
          <SetNotes {set} />
          {#each floorsOf(set) as n (n)}
            {@const isBoss = n === set.end}
            {@const list = isBoss ? [] : enemiesOn(set, n)}
            <section class="floor-section" id="f-{n}" data-floor={n} use:observe>
              <div class="floor-divider" class:boss={isBoss}>
                <span class="fd-pill">{#if isBoss}<Icon name="skull" size={15} />{/if}Floor {n}</span>
                <span class="fd-line"></span>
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
                <EnemyList {set} floor={n} idPrefix="f{n}-" />
              {/if}
            </section>
          {/each}
          {#if i < data.sets.length - 1}
            <button type="button" class="continue" onclick={() => continueTo(i + 1)}>
              Continue to floors {data.sets[i + 1].start}–{data.sets[i + 1].end}
              <Icon name="arrow-down" size={18} />
            </button>
          {:else}
            <p class="the-end">That's the bottom of {data.name}. Good luck!</p>
          {/if}
        </div>
      {/if}
    </section>
  {/each}
  <div class="tail-space" aria-hidden="true"></div>
</div>

<style>
  .sv-head { display: grid; gap: 8px; margin-bottom: 16px; }
  .sv-head h1 { font-family: var(--font-display); font-size: clamp(1.8rem, 6vw, 2.4rem); font-weight: 700; }
  .sv-actions { display: flex; flex-wrap: wrap; gap: 8px; }

  .set-block { margin-bottom: 10px; scroll-margin-top: calc(var(--sticky-top) + 8px); }
  .set-divider {
    width: 100%;
    display: flex; align-items: center; gap: 14px;
    padding: 14px 16px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: linear-gradient(135deg, var(--surface-2), var(--surface));
    text-align: left; cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
  }
  .set-divider:hover { border-color: var(--border-2); }
  .open .set-divider { border-color: var(--accent-line); background: linear-gradient(135deg, rgb(243 201 79 / 0.1), var(--surface)); }
  .sd-range {
    flex: none; display: grid; min-width: 4.8em;
    font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; line-height: 1.05;
    color: var(--accent); font-variant-numeric: lining-nums tabular-nums;
  }
  .sd-range small { font-family: var(--font); font-size: 0.62rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-3); }
  .sd-info { flex: 1; display: grid; gap: 2px; min-width: 0; }
  .sd-boss { display: flex; align-items: center; gap: 6px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sd-boss :global(svg) { color: var(--boss); }
  .sd-meta { font-size: 0.78rem; color: var(--text-3); }
  .sd-chev { color: var(--text-3); transition: transform 0.2s var(--ease); }
  .open .sd-chev { transform: rotate(180deg); color: var(--accent); }

  .set-content { display: grid; gap: 10px; padding: 12px 0 8px; }

  .floor-section { scroll-margin-top: var(--sticky-top); display: grid; gap: 10px; padding-bottom: 14px; }
  .floor-divider {
    position: sticky; top: var(--sticky-top); z-index: 10;
    display: flex; align-items: center; gap: 10px;
    margin: 0 -14px; padding: 10px 14px;
    background: linear-gradient(180deg, var(--bg) 70%, rgb(10 12 17 / 0));
  }
  .fd-pill {
    flex: none;
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 14px; border-radius: 999px;
    background: var(--accent); color: var(--accent-ink);
    font-weight: 800; font-size: 0.92rem; letter-spacing: 0.02em;
    font-variant-numeric: tabular-nums;
    box-shadow: 0 4px 14px rgb(243 201 79 / 0.18);
  }
  .boss .fd-pill { background: var(--boss); color: #2a0a0a; box-shadow: 0 4px 14px rgb(248 113 113 / 0.22); }
  .fd-line { flex: 1; height: 1px; background: linear-gradient(90deg, var(--accent-line), transparent); }
  .boss .fd-line { background: linear-gradient(90deg, rgb(248 113 113 / 0.4), transparent); }
  .fd-meta { display: flex; gap: 8px; font-size: 0.82rem; font-weight: 700; color: var(--text-2); }
  .fd-mix { display: inline-flex; align-items: center; gap: 3px; }
  .boss-name { color: var(--boss); font-weight: 700; max-width: 50%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .continue {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    min-height: 52px; margin-top: 4px;
    border-radius: var(--radius);
    border: 1.5px dashed var(--accent-line);
    background: var(--accent-soft); color: var(--accent);
    font-weight: 700; cursor: pointer;
  }
  .continue:hover { border-style: solid; }
  .the-end { text-align: center; color: var(--text-3); padding: 16px; }
  .tail-space { height: 40dvh; }

  @media (min-width: 640px) {
    .floor-divider { margin: 0 -24px; padding: 10px 24px; }
  }
</style>
