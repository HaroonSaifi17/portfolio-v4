<script lang="ts">
let { labels = false }: { labels?: boolean } = $props();
const palettes = [
  ['default', 'Tangerine'],
  ['cobalt', 'Cobalt'],
  ['forest', 'Forest'],
  ['amber', 'Amber'],
];
</script>

<div class="colors" class:labels role="group" aria-label="Color palette">
  {#each palettes as [name, label]}
    <button aria-label={'Use ' + label + ' palette'} data-palette={name} title={label}>
      {#if labels}{label}{/if}
    </button>
  {/each}
</div>

<style>
  .colors {
    display: flex;
    align-items: center;
  }
  .labels {
    position: absolute; inset: calc(100% + .45rem) auto auto 50%;
    transform: translateX(-50%); margin: 0;
    flex-direction: column; padding: .6rem; border: 1px solid var(--line);
    background: var(--card); border-radius: 1.1rem; box-shadow: 0 10px 25px #0002;
  }
  button {
    width: 1.95rem;
    height: 2.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.85rem;
    font-size: 0.96rem;
    letter-spacing: -0.02em;
  }
  .labels button {
    width: 100%;
    padding-inline: 0.8rem;
    justify-content: start;
    border-radius: 0.6rem;
  }
  .labels button:is(:hover, :focus-visible) {
    background: var(--secondary);
  }
  button::before {
    content: "";
    width: 15px;
    height: 15px;
    background: var(--swatch);
    border-radius: 50%;
    transition: transform 0.2s;
  }
  button:global([aria-pressed="true"])::before {
    outline: 1.5px solid currentColor;
    outline-offset: 3px;
  }
  button:hover::before {
    transform: scale(1.12);
  }
  :global(html:not(.js)) .colors { display: none }
</style>
