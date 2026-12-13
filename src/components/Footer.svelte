<script lang="ts">
import Swatches from './Swatches.svelte';
import { ArrowUpRight, ArrowUp } from '@lucide/svelte';

const socials = [
  ['GitHub', 'https://github.com/HaroonSaifi17'],
  ['LinkedIn', 'https://linkedin.com/in/haroonsaifi17'],
  ['X', 'https://x.com/HaroonSaifi17_'],
  ['LeetCode', 'https://leetcode.com/u/HaroonSaifi17/'],
];
</script>

<footer id="contact">
  <div class="wrap">
    <div class="cap">
      <span class="eyebrow">Contact</span>
      <a href="#top" aria-label="Back to top"><ArrowUp size={23}/></a>
    </div>
    <a class="email" href="mailto:me@haroonsaifi.dev">me@haroonsaifi.dev<ArrowUpRight size="1em" strokeWidth={1.7}/></a>
    <div class="bottom">
      <span>© {new Date().getFullYear()} Mohd Haroon</span>
      <div class="socials">
        {#each socials as [name, url]}
          <a href={url} target="_blank" rel="noopener noreferrer" class="nav-link-hover">{name} ↗</a>
        {/each}
      </div>
      <Swatches />
    </div>
  </div>
</footer>

<style>
  footer {
    --ink: var(--primary);
    margin-top: clamp(90px, 11vw, 200px);
    background: var(--footer);
    color: var(--paper);
    padding-block: clamp(30px, 3vw, 60px);
    font-weight: 550;
  }
  .cap, .bottom, .email, .socials { display:flex; align-items:center; justify-content:space-between }
  .cap a { padding: .5rem 0 .5rem .75rem; margin: -.5rem 0 }
  .cap a:hover, .email :global(svg) { color: var(--primary) }
  .email {
    font-size: min(9.1vw, 164px);
    font-weight: 600;
    letter-spacing: -.075em;
    line-height: 1.1;
    margin-block: clamp(40px, 6vw, 110px);
  }
  .email :global(svg) { transition: transform .3s }
  .email:hover :global(svg) { transform: rotate(45deg) }
  .bottom { border-top: 1px solid var(--line); border-color: color-mix(in srgb, currentColor 25%, transparent); padding-top: 2rem; font-size: clamp(.85rem, 1.1vw, 1.15rem); gap: 1.5rem; flex-wrap: wrap }
  .socials { gap: 2vw }
  @media(max-width: 750px) {
    .socials { width:100%; order: -1; flex-wrap: wrap; gap: .85rem; font-size: clamp(.75rem, 3.55vw, 1rem) }
    .bottom { gap: 1rem; padding-top: 1.5rem }
  }
</style>
