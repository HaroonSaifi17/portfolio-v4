<script lang="ts">
import { onMount } from 'svelte';

let visible = $state(false);

onMount(() => {
  const footer = document.querySelector('#contact');
  const sync = () => {
    visible =
      window.scrollY > window.innerHeight * 0.75 &&
      (!footer || footer.getBoundingClientRect().top > window.innerHeight);
  };

  sync();
  window.addEventListener('scroll', sync, { passive: true });
  return () => window.removeEventListener('scroll', sync);
});

function scrollToTop() {
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
}
</script>

<button
  type="button"
  class:visible
  onclick={scrollToTop}
  aria-label="Back to top"
  title="Back to top"
>
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <path d="M12 21V4m-8 8 8-8 8 8" />
  </svg>
</button>

<style>
  button {
    position: fixed;
    right: clamp(0.8rem, 2vw, 2rem);
    bottom: max(1.25rem, env(safe-area-inset-bottom));
    display: grid;
    place-items: center;
    border-radius: 50%;
    width: 2.85rem;
    aspect-ratio: 1;
    background: var(--foreground);
    color: var(--background);
    z-index: 5;
    visibility: hidden;
    opacity: 0;
    transform: translateY(0.5rem);
    transition: opacity 180ms ease, transform 180ms ease, background 180ms ease;
    cursor: pointer;
  }

  button.visible {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  button:hover {
    background: var(--primary);
    color: var(--primary-foreground);
  }

  @media (prefers-reduced-motion: reduce) {
    button {
      transition: none;
    }
  }
</style>
