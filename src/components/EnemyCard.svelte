<script>
  import { slide } from 'svelte/transition';
  import AggroBadge from './AggroBadge.svelte';
  import StatBar from './StatBar.svelte';
  import VulnRow from './VulnRow.svelte';
  import WarningChips from './WarningChips.svelte';
  import Abilities from './Abilities.svelte';
  import Icon from './Icon.svelte';
  import icons from '../lib/icons.js';
  import { diffClass, reducedMotion } from '../lib/format.js';

  let { enemy, set, floor, open = false, ontoggle, showImage = true, job = '', id } = $props();

  const patrol = $derived(enemy.patrol.includes(floor));
  const myDiff = $derived(job ? enemy.difficulty[job] : '');
  const ratings = $derived(Object.entries(enemy.difficulty));
  const duration = reducedMotion() ? 0 : 180;
</script>

<article class="enemy" class:special={enemy.special} class:open {id}>
  <h3 class="enemy-h">
    <button class="enemy-head" type="button" aria-expanded={open} onclick={ontoggle}>
      {#if showImage && enemy.image}
        <img class="thumb" src={enemy.image.src} alt="" width="76" height="48" loading="lazy" decoding="async" />
      {/if}
      <span class="head-main">
        <span class="enemy-name">{enemy.name}</span>
        <span class="head-tags">
          {#if patrol}<span class="tag tag-patrol"><img src={icons.patrol} alt="" /> Patrol</span>{/if}
          {#if myDiff}<span class="tag diff-{diffClass(myDiff)}" title="Community difficulty rating for {job}">{job} · {myDiff}</span>{/if}
          {#if enemy.special && /mimic/i.test(enemy.name)}<span class="tag tag-muted">Chest</span>{/if}
        </span>
      </span>
      <AggroBadge aggro={enemy.aggro} />
      <span class="chev"><Icon name="chevron-down" size={18} /></span>
    </button>
  </h3>

  <div class="enemy-body">
    <WarningChips warnings={enemy.warnings} />
    <div class="stats">
      <StatBar label="HP" kind="hp" text={enemy.hp} value={enemy.hpValue} max={set.maxHp} />
      <StatBar label="AA" kind="aa" text={enemy.aa} value={enemy.aaValue} max={set.maxAa} />
    </div>
    <VulnRow vulns={enemy.vulns} />
  </div>

  {#if open}
    <div class="enemy-detail" transition:slide={{ duration }}>
      {#if showImage && enemy.image}
        <img class="hero" src={enemy.image.src} alt={enemy.name} width={enemy.image.w} height={enemy.image.h} loading="lazy" decoding="async" />
      {/if}
      {#if enemy.aaType || enemy.aaNote}
        <p class="aa-line">
          <span class="muted">Auto-attack</span>
          {#if enemy.aaType && icons.damage[enemy.aaType]}<img src={icons.damage[enemy.aaType]} alt="" width="14" height="14" />{/if}
          <b>{enemy.aaType ?? ''}</b>{#if enemy.aaNote}&nbsp;· {enemy.aaNote}{/if}
        </p>
      {/if}
      {#if enemy.abilities.length}
        <Abilities abilities={enemy.abilities} />
      {:else}
        <p class="muted small">No abilities recorded.</p>
      {/if}
      {#if enemy.notes}
        <div class="notes">
          <div class="notes-title">Notes</div>
          <div class="prose">{@html enemy.notes}</div>
        </div>
      {/if}
      {#if ratings.length}
        <div class="ratings">
          <span class="muted small">Difficulty by job</span>
          {#each ratings as [j, d] (j)}
            <span class="tag diff-{diffClass(d)}" class:mine={j === job}>{j} · {d}</span>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</article>

<style>
  .enemy {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: clip;
    scroll-margin-top: calc(var(--sticky-top) + 56px);
    transition: border-color 0.2s;
  }
  .enemy.open { border-color: var(--border-2); }
  .enemy.special { background: linear-gradient(180deg, rgb(243 201 79 / 0.05), var(--surface) 60%); border-style: dashed; border-color: rgb(243 201 79 / 0.3); }
  .enemy:global(.flash) { animation: flash 1.2s ease; }
  @keyframes flash { 0%, 40% { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); } }

  .enemy-h { margin: 0; font-size: inherit; }
  .enemy-head {
    width: 100%;
    display: flex; align-items: center; gap: 12px;
    padding: 12px 12px 8px 12px;
    border: 0; background: none; text-align: left; cursor: pointer;
  }
  .enemy-head:hover .enemy-name { color: var(--accent); }
  .thumb {
    width: 76px; height: 48px; flex: none;
    object-fit: cover; object-position: 50% 30%;
    border-radius: 9px;
    background: var(--surface-3);
    border: 1px solid var(--border);
  }
  .head-main { flex: 1; min-width: 0; display: grid; gap: 4px; }
  .enemy-name { font-size: 1.02rem; font-weight: 700; line-height: 1.25; color: var(--text); transition: color 0.15s; }
  .head-tags { display: flex; flex-wrap: wrap; gap: 4px; }
  .head-tags:empty { display: none; }
  .tag-patrol img { width: 8px; height: 13px; }
  .chev { color: var(--text-3); transition: transform 0.2s var(--ease); margin-left: -4px; }
  .open .chev { transform: rotate(180deg); }

  .enemy-body { display: grid; gap: 10px; padding: 0 12px 12px; }
  .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; }

  .enemy-detail {
    display: grid; gap: 12px;
    padding: 12px;
    border-top: 1px solid var(--border);
    background: rgb(0 0 0 / 0.12);
  }
  .hero {
    width: 100%; height: auto; max-height: 280px;
    object-fit: contain;
    border-radius: var(--radius-sm);
    background: #000;
  }
  .aa-line { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; }
  .aa-line b { text-transform: capitalize; }
  .aa-line img { width: 14px; height: 14px; }
  .muted { color: var(--text-3); }
  .small { font-size: 0.82rem; }
  .notes-title { font-size: 0.72rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-3); margin-bottom: 4px; }
  .ratings { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
  .ratings .muted { margin-right: 4px; }
  .ratings .mine { outline: 1.5px solid currentColor; }

  @media (min-width: 640px) {
    .enemy-head { padding: 14px 16px 8px; gap: 14px; }
    .enemy-body { padding: 0 16px 14px; }
    .enemy-detail { padding: 14px 16px 16px; }
    .thumb { width: 92px; height: 58px; }
  }
</style>
