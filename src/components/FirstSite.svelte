<script lang="ts">
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
} from '@lucide/svelte';
import { onMount } from 'svelte';

let preview = $state(false);
let time = $state('');
const links = [
  { name: 'Work', url: '#work' },
  { name: 'Blog', url: '/blog' },
  { name: 'Contact', url: '#contact' },
];
const lines = [
  '<main>',
  '  <h1>Hi, I’m Haroon.</h1>',
  '  <p>Software engineer</p>',
  '',
  '  <nav>',
  ...links.flatMap(({ name, url }) => [
    `    <a href="${url}">`,
    `      ${name}`,
    '    </a>',
  ]),
  '  </nav>',
  '</main>',
];
const keys = [
  'ESC',
  '/',
  '−',
  'HOME',
  '↑',
  'END',
  'PGUP',
  'TAB',
  'CTRL',
  'ALT',
  '←',
  '↓',
  '→',
  'PGDN',
];
const arrows = new Set(['↑', '←', '↓', '→']);
const keyNames: Record<string, string> = {
  '↑': 'Up',
  '←': 'Left',
  '↓': 'Down',
  '→': 'Right',
  '/': 'Search links',
  '−': 'Previous line start',
  PGUP: 'Page up',
  PGDN: 'Page down',
};
let row = $state(5);
let column = $state(4);
let command = $state('');

let focused = $state(4);
const movementKeys: Record<string, string> = {
  ArrowUp: '↑',
  k: '↑',
  ArrowRight: '→',
  l: '→',
  ArrowDown: '↓',
  j: '↓',
  ArrowLeft: '←',
  h: '←',
  Home: 'HOME',
  End: 'END',
  PageUp: 'PGUP',
  PageDown: 'PGDN',
  Escape: 'ESC',
  '/': '/',
};
function type(event: KeyboardEvent) {
  const key = movementKeys[event.key];
  if (!key || event.metaKey || event.altKey || event.ctrlKey) return;
  event.preventDefault();
  focused = keys.indexOf(key);
  const button = event.currentTarget as HTMLButtonElement;
  button.parentElement?.querySelectorAll('button')[focused]?.focus();
  move(key);
}

function move(key: string) {
  command = '';
  switch (key) {
    case 'PGUP':
      row = 0;
      break;
    case 'PGDN':
      row = lines.length - 1;
      break;
    case '↑':
      row = Math.max(row - 1, 0);
      break;
    case '↓':
      row = Math.min(row + 1, lines.length - 1);
      break;
    case '←':
      column--;
      break;
    case '→':
      column++;
      break;
    case 'HOME':
      column = 0;
      break;
    case 'END':
      column = lines[row].length - 1;
      break;
    case '−':
      row = Math.max(0, row - 1);
      column = lines[row].search(/\S/);
      break;
    case '/':
      row = [5, 8, 11].find((i) => i > row) ?? 5;
      column = 7;
      command = '/href';
      break;
    case 'TAB':
      row = row < 5 ? 5 : row < 8 ? 8 : row < 11 ? 11 : 0;
      column = lines[row].search(/\S/);
      break;
    case 'CTRL':
    case 'ALT':
      command = key;
      break;
    case 'ESC':
      break;
  }
  column = Math.max(0, Math.min(column, lines[row].length - 1));
}

onMount(() => {
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
  });
  const tick = () => (time = clock.format(Date.now()));
  tick();
  const timer = setInterval(tick, 10000);
  return () => clearInterval(timer);
});
</script>

<div class="phone">
  <img width="1024" height="1536" alt="A hand holding an Android phone running Neovim in Termux" loading="lazy" src="/images/handset.webp"/>
  <div class="toolbar">
    <button onclick={() => preview = !preview} aria-controls="miniature" aria-expanded={preview}>
      {preview ? 'Back to code' : 'Run code'}
      <svg viewBox="0 0 78 42" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
        <path d="M74 4C64 28 34 32 5 20M16 11L4 20 12 35"/>
      </svg>
    </button>
  </div>
  <div class="screen">
    <div class="status" aria-hidden="true">
      <span>{time}</span>
      <svg viewBox="0 0 66 15" fill="currentColor">
        <path d="M1 4Q10 -2 19 4L10 14ZM22 14H36V1Z"/>
        <rect x="42" y="2" width="21" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/>
        <rect x="44" y="4" width="12" height="7" rx="1"/><path d="M65 6v3" stroke="currentColor" stroke-width="2"/>
      </svg>
    </div>
    <div id="miniature" class:preview>
      {#if preview}
        <div class="tiny" aria-hidden="true">
          <img class="radio-art" width="1254" height="1254" alt="" src="/images/radio.webp" />
          <svg viewBox="0 0 50 42" fill="none" stroke="var(--phosphor)" stroke-width="5" stroke-linecap="round">
            <path d="M12 6v11m26-11v11M14 27q11 14 22 0"/>
          </svg>
        </div>
        <h3>Hi, I’m<br/>Haroon<span>.</span></h3>
        <p>Software engineer</p>
        {#each links as link}
          <a href={link.url}>
            {link.name}
            {#if link.url.startsWith('#')}
              <ArrowRight size="1.2em" />
            {:else}
              <ArrowUpRight size="1.2em" />
            {/if}
          </a>
        {/each}
      {:else}
        <button class="editor" tabindex="-1" aria-label="Run the portfolio preview" onclick={() => preview = true}>
          {#each lines as line, i}
            <span class:active={row === i} class="line" aria-hidden="true">
              <span class="number">{i+1}</span>
              <span class="source">{#each line.split(/(<\/?\w+|>|"[^"]+"|href)/g) as token}<span class:tag={token.startsWith('<') || token === '>'} class:value={token.startsWith('"')} class:attr={token === 'href'}>{token}</span>{/each}{#if row === i}<i style:left={column+'ch'}></i>{/if}</span>
            </span>
          {/each}
          <span class="filler" aria-hidden="true">~<br/>~</span>
        </button>
        <div class="mode" aria-hidden="true">
          <b>NORMAL</b><span>index.html</span><span>{row+1}:{column+1}</span>
        </div>
        <div class="command" aria-hidden="true">{command}</div>
        <span class="sr-only" role="status">Line {row+1}, column {column+1}. {lines[row]} {command}</span>
        <div class="keys" role="group" aria-label="Termux cursor controls">
          {#each keys as key, i}
            <button
              class:arrow={arrows.has(key)}
              aria-label={keyNames[key]}
              tabindex={i === focused ? 0 : -1}
              onkeydown={type}
              onclick={() => { focused = i; move(key); }}
            >
              {#if key === '↑'}
                <ArrowUp size="2.45cqw" strokeWidth={1.9} aria-hidden="true" />
              {:else if key === '←'}
                <ArrowLeft size="2.45cqw" strokeWidth={1.9} aria-hidden="true" />
              {:else if key === '↓'}
                <ArrowDown size="2.45cqw" strokeWidth={1.9} aria-hidden="true" />
              {:else if key === '→'}
                <ArrowRight size="2.45cqw" strokeWidth={1.9} aria-hidden="true" />
              {:else}
                {key}
              {/if}
            </button>
          {/each}
        </div>
      {/if}
    </div>
    <div class="gesture"></div>
  </div>
</div>

<style>
  .phone {
    container-type: inline-size;
    position: relative;
    --key: color-mix(in srgb, var(--primary) 70%, white);
    --editor: #101217;
  }
  .toolbar {
    position: absolute;
    top: 3.5%;
    left: 65%;
    width: 28%;
    rotate: 11deg;
    text-align: center;
    font: 600 max(16px,5cqw)/1.02 Caveat, cursive;
  }
  .toolbar button { min-height: 44px; min-width: 100% }
  .toolbar svg { width: 58%; margin: .1em 0 0 -12%; transition: transform .25s }
  .toolbar button:hover svg { transform: translateX(-.18em) rotate(6deg) }
  .screen {
    position: absolute;
    inset: 3.1% 37.9% 26.1% 10.6%;
    overflow: hidden;
    color: #f2f4fa;
    font: 500 2.55cqw/1.38 var(--font-mono);
    letter-spacing: 0;
    display: flex;
    flex-direction: column;
    border-radius: 3.8cqw;
    user-select: none;
  }
  .status { display: flex; justify-content: space-between; align-items: center; padding-inline: 3.1cqw; height: 5.65cqw; font: 650 2.55cqw var(--font-sans) }
  .status svg { width: 10.6cqw }
  #miniature { flex: 1; display: flex; flex-direction: column; min-height: 0; background: var(--editor) }
  .editor { display: flex; flex-direction: column; text-align: left; padding-block: 1.4cqw 0; flex: 1; min-height: 0; overflow: hidden }
  .line { display: flex; flex: none; gap: .9ch; max-width: 100% }
  .number { color: #828ca1; text-align: right; width: 2.5ch; flex: none }
  .active { background: #242833 }
  .active .number, .tag { color: var(--key) }
  .value { color: #bfdb9a }
  .attr { color: #add7ff }
  .source { white-space: pre; position: relative; min-width: 0 }
  i { position: absolute; height: 1.2em; width: 1ch; top: .1em; background: #eff5ff; mix-blend-mode: difference }
  .filler { padding-left: 1ch; color: #7b89a8; line-height: 1.3; overflow: hidden }
  .mode { display: flex; gap: 1ch; align-items: center; background: #2a303d; font-size: 2.55cqw; line-height: 1.55; flex: none }
  .mode b { padding-inline: 1ch; background: var(--key); color: var(--editor); font-weight: 600 }
  .mode span:last-child { margin-left: auto; padding-right: 1ch }
  .command { height: 4.2cqw; padding-left: 1ch; flex: none }
  .keys { display: grid; grid-template-columns: repeat(7, 1fr); background: #030305; padding: .7cqw .4cqw; flex: none }
  .keys button { display: inline-flex; align-items: center; justify-content: center; font: 520 1.95cqw/1 var(--font-sans); min-height: max(22px, 5.9cqw) }
  .keys button.arrow { font-size: 2.45cqw }
  .keys button:active, .keys button:hover, .keys button:focus-visible { background: var(--key); color: var(--editor); outline-offset: -1px }
  .gesture { margin: 1.35cqw auto; width: 17cqw; height: .63cqw; border-radius: 5px; background: white }
  #miniature.preview {
    background: var(--background);
    color: var(--foreground);
    padding: 8cqw 3.7cqw 0;
    font: 600 4.1cqw/1 var(--font-sans);
    letter-spacing: -.04em;
  }
  h3 { font: 800 10.7cqw/.94 var(--font-sans); letter-spacing: -.08em }
  .tiny { position: absolute; width: 16cqw; top: 9cqw; right: 1.8cqw; rotate: 8deg }
  .tiny svg { position: absolute; left: 27.5%; top: 42.5%; width: 25%; transform: rotate(2.6deg) skewX(-1deg) }
  h3 span { color: var(--primary) }
  p { margin-block: 2cqw 8cqw; font-size: 3.7cqw }
  a { display: flex; align-items: center; justify-content: space-between; padding-block: 5cqw; border-top: 1px solid var(--line) }
  a:hover { color: var(--ink) }
  @container (width < 345px) {
    .editor { line-height: 1.28 }
    .toolbar { left: 62%; width: 31% }
  }
  :global(html:not(.js)) .toolbar { display: none }
</style>
