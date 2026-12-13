<script lang="ts">
import { navigate } from 'astro:transitions/client';
import { ArrowUpRight, Menu, X } from '@lucide/svelte';
import { onMount } from 'svelte';
import Swatches from './Swatches.svelte';

let { pathname = '' }: { pathname?: string } = $props();

const links = [
  ['Work', '/#work'],
  ['About', '/#experience'],
  ['Blog', '/blog'],
  ['Case studies', '/case-studies'],
];

let open = $state(false);
let toggle: HTMLButtonElement;
let theme: HTMLButtonElement;
let picker: HTMLDetailsElement;
let currentPath = $state<string | null>(null);
const path = $derived(currentPath ?? pathname);

function isActive(href: string) {
  if (href.startsWith('/#')) return false;
  return path === href || path.startsWith(`${href}/`);
}

function dismiss(event: Event) {
  if (picker && event.target instanceof Node && !picker.contains(event.target))
    picker.open = false;
}

function syncRoute() {
  currentPath = window.location.pathname;
  open = false;
  if (picker) picker.open = false;
}

onMount(() => {
  theme.setAttribute(
    'aria-pressed',
    String(document.documentElement.classList.contains('dark')),
  );
  currentPath = window.location.pathname;
  document.addEventListener('astro:page-load', syncRoute);
  return () => document.removeEventListener('astro:page-load', syncRoute);
});

function shortcuts(event: KeyboardEvent) {
  if (event.key === 'Escape' && picker?.open) {
    picker.open = false;
    picker.querySelector('summary')?.focus();
  }
  if (event.key === 'Escape' && open) {
    open = false;
    toggle.focus();
  }
  if (
    !event.altKey ||
    event.metaKey ||
    event.ctrlKey ||
    (event.target instanceof HTMLElement &&
      event.target.closest('textarea, input, [contenteditable]'))
  )
    return;
  const key = event.key.toLowerCase();
  if (key === 't') theme.click();
  const index = ['w', 'e', 'b', 'c'].indexOf(key);
  if (index >= 0) void navigate(links[index][1]);
}
</script>

<svelte:window onkeydown={shortcuts} onpointerdown={dismiss} onfocusin={dismiss} />

<nav class="wrap" aria-label="Main">
  <a class="mark" href="/" aria-label="Mohd Haroon home">
    <svg viewBox="0 0 92 44" fill="currentColor" aria-hidden="true">
      <path transform="skewX(-9) translate(7 3)" d="M0 38V0H14L20 18 26 0H40V38H29V18L23 38H16L11 18V38ZM43 0H55V13H64V0H76V38H64V23H55V38H43Z"/>
      <circle cx="84" cy="35" r="6.2" fill="var(--primary)" />
    </svg>
  </a>
  <div class="actions">
    <details class="chooser" bind:this={picker}>
      <summary aria-label="Choose a palette" title="Choose a palette" onclick={() => open = false}>
        <span></span>
      </summary>
      <Swatches labels />
    </details>
    <button class="theme" bind:this={theme} data-mode aria-label="Toggle theme" title="Light / dark">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.8" />
        <path d="M12 2a10 10 0 1 1 0 20Z" fill="currentColor"/>
      </svg>
    </button>
    <a class="pill" href="#contact" onclick={() => open = false}>
      Let's talk <ArrowUpRight size={19} strokeWidth={2.2} />
    </a>
    <button class="hamburger" bind:this={toggle} aria-label="Toggle menu" aria-expanded={open} aria-controls="links" onclick={() => open = !open}>
      {#if open}<X />{:else}<Menu />{/if}
    </button>
  </div>
  <div class="links" class:open id="links">
    {#each links as [label, href]}
      <a {href} class="nav-link-hover" class:active={isActive(href)} data-astro-prefetch onclick={() => open = false}>{label}</a>
    {/each}
  </div>
</nav>

<style>
  nav, .actions, .links { display: flex; align-items: center }
  nav {
    height: var(--nav-height);
    justify-content: space-between;
    position: relative;
    z-index: 5;
    font-size: clamp(1rem, 1.18vw, 1.3rem);
    font-weight: 600;
    letter-spacing: -.035em;
  }
  .mark { width: clamp(64px, 5.3vw, 100px) }
  .mark svg { transition: transform .3s }
  .mark:hover svg { transform: rotate(-6deg) }
  .links {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    gap: 3vw;
    white-space: nowrap;
  }
  .links .active::after { transform: scaleX(1); background: var(--primary) }
  .actions { gap: 0 }
  .actions a { margin-left: 1vw }
  .chooser { position: relative }
  summary { display: grid; place-items: center; width: 40px; height: 44px; cursor: pointer; list-style: none }
  summary::-webkit-details-marker { display: none }
  summary span {
    display: block; width: 16px; height: 16px; background: var(--primary); border-radius: 50%;
    outline: 1px solid var(--primary); outline-offset: 2px; transition: transform .25s;
  }
  summary:hover span, .chooser[open] summary span { transform: scale(.72) }
  :global(html:not(.js)) .chooser { display: none }
  button { display: grid; place-items: center; width: 44px; height: 44px }
  .theme svg { transition: transform .35s }
  .theme:hover svg { transform: rotate(180deg) }
  .hamburger { display: none }
  @media (min-width: 901px) and (max-width: 1060px) {
    .links { left: 45%; gap: 2.3vw }
  }
  @media(max-width: 900px) {
    nav { font-size: .92rem }
    .mark { width: 57px }
    .hamburger { display: grid; width: 34px; justify-items: end }
    .actions a { margin-left: 4px }
    .actions a { padding: .61rem .92rem; gap: .45rem }
    .theme svg { width: 19px }
    :global(html.js) .links:not(.open) { display: none }
    .links {
      top: 100%;
      width: calc(100% + var(--gutter) * 2);
      background: var(--background);
      border-bottom: 1px solid var(--line);
      padding: 1.5rem var(--gutter) 2rem;
      flex-direction: column;
      align-items: start;
      font-size: 2rem;
      line-height: 1.25;
      box-shadow: 0 30px 40px -30px #17161140;
    }
    :global(html:not(.js)) .links {
      align-items: center;
      padding-block: .5rem;
      flex-direction: row;
      font-size: .9rem;
      justify-content: space-between;
    }
    :global(html:not(.js)) nav { margin-bottom: 3rem }
  }
  @media(max-width: 360px) {
    .actions a { padding: .58rem .75rem }
    .actions a :global(svg) { display: none }
    .mark { width: 46px }
    .actions button, summary { width: 34px }
    .hamburger { width: 30px }
    :global(html:not(.js)) .links { gap: .3rem; font-size: .78rem }
  }
  :global(html:not(.js)) button { display: none }
</style>
