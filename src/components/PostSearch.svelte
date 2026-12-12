<script lang="ts">
import { onMount } from 'svelte';
import { Search } from '@lucide/svelte';

let query = $state('');
let count = $state(0);

onMount(() => {
  query = new URLSearchParams(window.location.search).get('q') ?? '';
  filter(query);
});

function filter(value: string) {
  const terms = value.toLowerCase().trim().split(/\s+/);
  count = 0;
  const rows = document.querySelectorAll<HTMLElement>('[data-post]');
  for (const row of rows) {
    row.hidden = !terms.every((term) => row.dataset.post?.includes(term));
    if (!row.hidden) count++;
  }
}

function update(event: Event) {
  query = (event.target as HTMLInputElement).value;
  filter(query);
  const url = new URL(window.location.href);
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  history.replaceState(history.state, '', url);
}
</script>

<div class="search">
  <label>
    <Search size={22} />
    <input type="search" placeholder="Search posts" aria-label="Search posts" value={query} oninput={update} />
  </label>
  <p role="status" class="eyebrow">
    {#if query}{count === 0 ? 'No posts found' : count === 1 ? '1 post' : count + ' posts'}{/if}
  </p>
</div>

<style>
  label { display:flex; align-items:center; gap: .85em; padding-block:.7rem; border-bottom: 1px solid currentColor }
  label:focus-within { box-shadow: 0 2px var(--foreground) }
  input { width: 100%; outline: none; letter-spacing: -.035em; font-size: 1.2rem }
  input::placeholder { color: var(--muted-foreground) }
  .search { width: min(26rem, 100%); position: relative }
  p { position: absolute; top: 115%; left: 0 }
  :global(html:not(.js)) .search { display: none }
</style>
