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

  /** pictures: 'none' · 'small' (thumbnail next to the name) · 'large' (full-width picture on top) */
  let { enemy, set, floor, open = false, ontoggle, pictures = 'none', job = '' } = $props();

  const patrol = $derived(enemy.patrol.includes(floor));
  const myDiff = $derived(job ? enemy.difficulty[job] : '');
  const ratings = $derived(Object.entries(enemy.difficulty));
  const img = $derived(pictures !== 'none' ? enemy.image : null);
  const isMimic = $derived(enemy.special && /mimic/i.test(enemy.name));
  const duration = reducedMotion() ? 0 : 180;
</script>

<article class="enemy" class:special={enemy.special} class:open>
  {#if img && pictures === 'large'}
    <img class="banner" src={img.src} alt={enemy.name} width={img.w} height={img.h} loading="lazy" decoding="async" />
  {/if}

  <h3 class="enemy-h">
    <button class="enemy-head" type="button" aria-expanded={open} onclick={ontoggle}>
      {#if img && pictures === 'small'}
        <img class="thumb" src={img.src} alt="" width="72" height="48" loading="lazy" decoding="async" />
      {/if}
      <span class="head-main">
        <span class="enemy-name">{enemy.name}</span>
        {#if patrol || myDiff || isMimic}
          <span class="head-tags">
            {#if patrol}<span class="tag tag-patrol"><img src={icons.patrol} alt="" /> Patrol</span>{/if}
            {#if myDiff}<span class="tag diff-{diffClass(myDiff)}" title="Community difficulty rating for {job}">{job} · {myDiff}</span>{/if}
            {#if isMimic}<span class="tag tag-muted">Chest</span>{/if}
          </span>
        {/if}
      </span>
      <AggroBadge aggro={enemy.aggro} />
      <span class="chev"><Icon name="chevron-down" size={18} /></span>
    </button>
  </h3>

  <div class="enemy-body">
    <WarningChips warnings={enemy.warnings} {enemy} />
    <div class="stats">
      <StatBar label="HP" kind="hp" text={enemy.hp} value={enemy.hpValue} max={set.maxHp} />
      <StatBar label="AA" kind="aa" text={enemy.aa} value={enemy.aaValue} max={set.maxAa} />
    </div>
    <VulnRow vulns={enemy.vulns} />
  </div>

  {#if open}
    <div class="enemy-detail" transition:slide={{ duration }}>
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
          <div class="sub-title">Notes</div>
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
    border: 1px solid var(--card-line);
    border-radius: var(--radius);
    overflow: clip;
    box-shadow: var(--shadow-card);
    transition: border-color 0.2s;
  }
  .enemy.special {
    border-style: dashed;
    border-color: rgb(232 195 107 / 0.4);
    background: linear-gradient(180deg, rgb(232 195 107 / 0.05), var(--surface) 55%);
  }

  .banner {
    display: block; width: 100%; height: auto;
    aspect-ratio: 407 / 250; max-height: 300px;
    object-fit: cover; object-position: 50% 35%;
    background: #000;
    border-bottom: 1px solid var(--border-2);
  }

  .enemy-h { margin: 0; font-size: inherit; letter-spacing: normal; }
  .enemy-head {
    width: 100%;
    display: flex; align-items: center; gap: 12px;
    padding: 12px 12px 12px 14px;
    border: 0;
    border-bottom: 1px solid var(--border-2);
    background: rgb(255 255 255 / 0.035);
    text-align: left; cursor: pointer;
  }
  .enemy-head:hover .enemy-name { color: var(--accent); }
  .thumb {
    width: 72px; height: 48px; flex: none;
    object-fit: cover; object-position: 50% 30%;
    border-radius: 9px;
    background: var(--surface-3);
    box-shadow: inset 0 0 0 1px var(--border-2);
  }
  .head-main { flex: 1; min-width: 0; display: grid; gap: 5px; }
  .enemy-name { font-size: 1.06rem; font-weight: 650; letter-spacing: -0.015em; line-height: 1.25; color: var(--text); transition: color 0.15s; overflow-wrap: break-word; hyphens: auto; -webkit-hyphens: auto; }
  .head-tags { display: flex; flex-wrap: wrap; gap: 4px; }
  .tag-patrol img { width: 8px; height: 13px; }
  .chev { color: var(--text-3); transition: transform 0.2s var(--ease); margin-left: -4px; }
  .open .chev { transform: rotate(180deg); }

  .enemy-body { display: grid; gap: 12px; padding: 14px 14px 14px; }
  .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 18px; }

  .enemy-detail {
    display: grid; gap: 12px;
    padding: 14px;
    border-top: 1px solid var(--border-2);
    background: rgb(0 0 0 / 0.16);
  }
  .aa-line { display: flex; align-items: center; gap: 6px; font-size: 0.86rem; }
  .aa-line b { text-transform: capitalize; font-weight: 600; }
  .aa-line img { width: 14px; height: 14px; }
  .muted { color: var(--text-3); }
  .small { font-size: 0.82rem; }
  .sub-title { font-size: 0.7rem; font-weight: 650; letter-spacing: 0.09em; text-transform: uppercase; color: var(--text-3); margin-bottom: 4px; }
  .ratings { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
  .ratings .muted { margin-right: 4px; }
  .ratings .mine { outline: 1.5px solid currentColor; }

  @media (min-width: 640px) {
    .enemy-head { padding: 14px 16px; gap: 14px; }
    .enemy-body { padding: 14px 16px 16px; }
    .enemy-detail { padding: 16px; }
    .thumb { width: 88px; height: 56px; }
  }
</style>
