<script lang="ts">
import { onMount } from 'svelte';
import { Search } from '@lucide/svelte';

let {
  categories,
  total,
}: {
  categories: { name: string; count: number }[];
  total: number;
} = $props();
let query = $state('');
let category = $state('');
let count = $state(0);

onMount(() => {
  const params = new URLSearchParams(window.location.search);
  query = params.get('q') ?? '';
  category =
    categories.find((c) => c.name === params.get('category'))?.name ?? '';
  filter();
});

function filter() {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  count = 0;
  const rows = document.querySelectorAll<HTMLElement>('[data-post]');
  for (const row of rows) {
    row.hidden =
      Boolean(category && row.dataset.category !== category) ||
      !terms.every((term) => row.dataset.post?.includes(term));
    if (!row.hidden) count++;
  }
}

function update(value: string, name: string) {
  query = value;
  category = name;
  filter();
  const url = new URL(window.location.href);
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  if (category) url.searchParams.set('category', category);
  else url.searchParams.delete('category');
  history.replaceState(history.state, '', url);
  const journal = document.querySelector('.journal');
  if (journal && journal.getBoundingClientRect().top < 0) {
    const firstVisible = document.querySelector<HTMLElement>(
      '[data-post]:not([hidden])',
    );
    if (!firstVisible || firstVisible.getBoundingClientRect().top < 0) {
      journal.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
</script>

<aside aria-label="Filter posts">
  <label>
    <Search size={20} />
    <input type="search" placeholder="Search posts" aria-label="Search posts" value={query} oninput={e => update(e.currentTarget.value,category)} />
  </label>
  <div class="filters">
    {#each [{name:'',count:total}, ...categories] as item}
      <button aria-pressed={category === item.name} onclick={() => update(query, item.name)}>
        {item.name || 'All posts'}<span class="eyebrow">{item.count}</span>
      </button>
    {/each}
  </div>
  <div class="status" role="status">
    {#if query || category}
      <span>
        {count === 0 ? 'No matching posts.' : count === 1 ? '1 matching post' : count + ' matching posts'}
      </span>
      <button class="clear" onclick={() => update('', '')}>Reset</button>
    {/if}
  </div>
</aside>

<style>
  aside { position: sticky; top: 2rem; align-self: start; min-width: 0 }
  label { display: flex; align-items: center; gap: .8rem; padding: .72rem 1rem; border-radius: .55rem; background: var(--secondary) }
  label:focus-within { outline: 2px solid var(--ink); outline-offset: 2px }
  input { min-width: 0; width: 100%; outline: none; letter-spacing: -.025em; font-size: 1.07rem }
  input::placeholder { color: var(--muted-foreground) }
  .filters { margin-block: 1.65rem }
  .filters button { display: flex; justify-content: space-between; align-items: center; font-size: 1.07rem; letter-spacing: -.02em; font-weight: 550; color: var(--muted-foreground); width: 100%; padding: .77rem 0; border-bottom: 1px solid var(--line) }
  .filters button:hover { color: var(--ink) }
  .filters button[aria-pressed=true] { font-weight: 700; color: var(--ink); border-color: var(--primary) }
  .clear { text-decoration: underline; text-underline-offset: .23em; font-weight: 620; color: var(--ink) }
  .status { display: flex; flex-wrap: wrap; align-items: baseline; gap: .5rem; font-size: .92rem; color: var(--muted-foreground) }
  :global(.posts:not(:has(a:not([hidden])))) { border-top-color: transparent }
  :global(html:not(.js)) aside { display: none }
  @media(max-width: 820px) {
    aside { position: static; margin-bottom: 1.75rem }
    .filters { display: flex; flex-wrap: wrap; margin-block: 1rem; gap: .2rem 1.15rem }
    .filters button { width: auto; font-size: .94rem; border-color: transparent; padding-block: .45rem }
    .filters span { display: none }
  }
</style>
