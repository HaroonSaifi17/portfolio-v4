<script lang="ts">
import type { MarkdownHeading } from 'astro';
import { Check, ChevronDown, Link, SquarePen } from '@lucide/svelte';
import { onMount } from 'svelte';
import { tagSlug } from '../../lib/tagSlug';

let {
  sections,
  tags,
  editUrl,
}: {
  sections: MarkdownHeading[];
  tags: string[];
  editUrl?: string;
} = $props();
let progress = $state(0);
let active = $state('story');
let expanded = $state(false);
let feedback = $state('');
let timeout: ReturnType<typeof setTimeout>;

async function copyLink() {
  const url = new URL(window.location.href);
  url.hash = '';
  try {
    await navigator.clipboard.writeText(url.href);
    feedback = 'Copied';
  } catch {
    feedback = 'Select the address in your browser to copy';
  }
  clearTimeout(timeout);
  timeout = setTimeout(() => (feedback = ''), 2500);
}

onMount(() => {
  const story = document.getElementById('story');
  if (!story) return;
  const targets = sections.map((s) => document.getElementById(s.slug));
  let frame = 0;
  const update = () => {
    frame = 0;
    const { top, height } = story.getBoundingClientRect();
    const fraction = (24 - top) / Math.max(1, height - innerHeight + 48);
    progress = Math.round(100 * Math.min(1, Math.max(fraction, 0)));
    const current = targets.findLast(
      (el) => el && el.getBoundingClientRect().top < innerHeight * 0.28,
    );
    active = current?.id ?? 'story';
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const observer = new ResizeObserver(schedule);
  observer.observe(story);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    observer.disconnect();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
  };
});
</script>

<nav class:expanded aria-label="On this page">
  <div class="meter" aria-hidden="true"><div style:transform={'scaleX('+progress/100+')'}></div></div>
  <div class="heading eyebrow">
    <span>On this page</span>
    <span class="percent">
      {#if progress === 100}
        <svg viewBox="0 0 32 24" width="24" fill="var(--primary)" aria-hidden="true">
          <rect width="32" height="24" rx="6" />
          <path d="M9 6v5m14-5v5m-12 4q5 6 10 0" fill="none" stroke="var(--primary-foreground)" stroke-width="2.7" stroke-linecap="round"/>
        </svg>
        <span class="sr-only">Finished reading (100%)</span>
      {:else}{progress}%{/if}
    </span>
    <button class="fold" aria-controls="outline" aria-expanded={expanded} onclick={() => expanded = !expanded}>
      <span>On this page</span>
      <span class="fold-meta">
        <span class="percent">
          {#if progress === 100}
            <svg viewBox="0 0 32 24" width="24" fill="var(--primary)" aria-hidden="true">
              <rect width="32" height="24" rx="6" />
              <path d="M9 6v5m14-5v5m-12 4q5 6 10 0" fill="none" stroke="var(--primary-foreground)" stroke-width="2.7" stroke-linecap="round"/>
            </svg>
            <span class="sr-only">Finished reading (100%)</span>
          {:else}{progress}%{/if}
        </span>
        <ChevronDown size={17} />
      </span>
    </button>
  </div>

  <div id="outline">
    <ol>
      {#each [{slug: 'story', text:'Introduction'}, ...sections] as section, index}
        <li>
          <a href={'#' + section.slug} aria-current={active === section.slug ? 'location' : undefined}
            onclick={() => expanded = false}>
            <span aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
            {section.text}
          </a>
        </li>
      {/each}
    </ol>
    {#if tags.length}
      <div class="tags">
        {#each tags as tag}
          <a href={'/blog/topics/' + tagSlug(tag)}>{tag}</a>
        {/each}
      </div>
    {/if}
    <div class="actions">
      <button onclick={copyLink} aria-live="polite">
        {#if feedback === "Copied"}<Check size={16} />{feedback}{:else}<Link size={16} />Copy link{/if}
      </button>
      {#if editUrl}
        <a href={editUrl} rel="noopener noreferrer" target="_blank" title="Suggest an edit on GitHub">
          <SquarePen size={16} />Edit post
        </a>
      {/if}
    </div>
    {#if feedback && feedback !== 'Copied'}<p role="status">{feedback}.</p>{/if}
  </div>
</nav>

<style>
  nav { font-weight: 540; line-height: 1.32; font-size: .97rem }
  .heading, .actions, .actions a, button { display: flex; gap: .5rem; align-items: center }
  .heading { justify-content: space-between; margin: 1.2rem 0 .85rem }
  .percent { color: var(--ink); display: grid; align-content: center; height: 20px }
  .meter { height: 3px; background: var(--line) }
  .meter div { background: var(--primary); height: 100%; transform-origin: left }
  .fold { display: none; text-transform: inherit }
  .fold-meta { display: flex; align-items: center; gap: .6rem }
  ol { margin-left: -.65rem }
  li a {
    display: grid;
    grid-template-columns: 2rem 1fr;
    padding: .68rem .65rem;
    color: var(--muted-foreground);
    border-radius: .38rem;
    align-items: baseline;
    transition: background .18s ease;
  }
  li span { font: .75rem var(--font-mono) }
  li a:hover { background: var(--secondary); color: var(--foreground) }
  li a[aria-current] { background: var(--accent); color: var(--foreground); font-weight: 660 }
  li a[aria-current] span, .actions :is(a,button):hover { color: var(--ink) }
  .tags { display: flex; flex-wrap: wrap; gap: .45rem; padding-block: 1.35rem; border-top: 1px solid var(--line); margin-top: 1rem }
  .tags a { font-size: .85rem; font-weight: 540; line-height: 1.3; background: var(--secondary); border-radius: .25rem; padding: .36rem .55rem }
  .tags a:hover { color: var(--ink); background: var(--accent) }
  .actions { flex-wrap: wrap; gap: 0 1.25rem; border-top: 1px solid var(--line); padding-top: .75rem; font-size: .91rem; font-weight: 600 }
  .actions > * { min-height: 38px }
  .actions :global(svg) { flex: none }
  :global(html:not(.js)) :is(.percent, button, .meter) { display:none }
  @media (max-width: 61rem) {
    .heading { margin: 0 }
    .meter { position: fixed; inset: 0 0 auto; z-index: 9; background: transparent }
    :global(.js) .fold { display: flex; padding-block: 1rem; width: 100%; justify-content: space-between }
    :global(.js) .heading > span, :global(.js) nav:not(.expanded) #outline { display: none }
    .expanded .fold :global(svg) { transform: rotate(180deg) }
    #outline { padding: 0 .65rem 1rem }
    :global(html:not(.js)) .heading { padding-block: 1rem }
  }
</style>
