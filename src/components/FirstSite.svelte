<script lang="ts">
import { ArrowLeft, ArrowUpRight, Play } from '@lucide/svelte';
let preview = $state(false);
const links = [
  { name: 'Work', url: '#work' },
  { name: 'Blog', url: '/blog' },
  { name: 'Contact', url: '#contact' },
];
</script>

<div class="phone">
  <img width="1024" height="1536" alt="A hand holding an Android phone" fetchpriority="low" decoding="sync" src="/images/handset.webp"/>
  <div class="screen">
    <div class="toolbar">
      <span>{preview ? 'localhost' : 'index.html'}</span>
      <button onclick={() => preview = !preview} aria-controls="miniature">
        {#if preview}<ArrowLeft size="1em"/> Code{:else}Run <Play size=".85em" fill="currentColor" />{/if}
      </button>
    </div>
    <div id="miniature" class:preview>
      {#if preview}
        <div class="tiny" aria-hidden="true">
          <img width="1254" height="1254" alt="" src="/images/radio.webp" />
          <svg viewBox="0 0 50 42" fill="none" stroke="#fff7d2" stroke-width="5" stroke-linecap="round">
            <path d="M12 6v11m26-11v11M14 27q11 14 22 0"/>
          </svg>
        </div>
        <h3>Hi, I'm<br/>Haroon<span>.</span></h3>
        <p>Full-stack developer</p>
        {#each links as link}
          <a href={link.url}>{link.name} <ArrowUpRight size="1.2em" /></a>
        {/each}
      {:else}
        <ol>
          <li><b>&lt;main&gt;</b></li>
          <li><b>&lt;h1&gt;</b></li>
          <li>Hi, I'm Haroon.</li>
          <li><b>&lt;/h1&gt;</b></li>
          <li><b>&lt;p&gt;</b></li>
          <li>Full-stack developer</li>
          <li><b>&lt;/p&gt;</b></li>
          <li>&nbsp;</li>
          {#each links as link}
            <li><b>&lt;a</b> href=<em>"{link.url}"</em><b>&gt;</b></li>
            <li>{link.name}<b>&lt;/a&gt;</b></li>
          {/each}
          <li><b>&lt;/main&gt;</b><i></i></li>
        </ol>
      {/if}
    </div>
  </div>
</div>

<style>
  .phone { container-type: inline-size; position: relative }
  .screen {
    position: absolute; background: #0b0b0c;
    inset: 9.25% 38.6% 33.65% 12.1%;
    overflow: hidden;
    color: #fffbea;
    font: 500 2.81cqw/1.45 var(--font-mono);
    letter-spacing: -.03em;
    display: flex;
    flex-direction: column;
    border-radius: 2%;
  }
  .toolbar, button, a { display: flex; align-items: center; justify-content: space-between }
  .toolbar { padding-left: 2.8cqw; background: #22232a; font-size: 3.2cqw }
  button { gap: 1.3cqw; padding: 2.4cqw 3.1cqw; background: #d5fb80; color: #17160d }
  button:hover, button:focus-visible { background: #fffbea }
  ol { padding: 2.8cqw 1cqw 0 7cqw; list-style-type: decimal; }
  li { padding-left: 1.5cqw; overflow-wrap: anywhere }
  li::marker { color: #989495 }
  li:nth-child(3), li:nth-child(6), li:nth-child(n+10):nth-child(even) { padding-left: 4cqw }
  b { color: #ff8656; font-weight: inherit }
  em { color: #d5fb80; font-style: normal }
  i { display: inline-block; height: 1em; width: .6em; background: #ffe4a4; vertical-align: middle }
  .preview {
    background: #f7f5ee;
    color: #171717;
    flex: 1;
    padding: 5cqw 3cqw;
    font: 600 4cqw/1 var(--font-sans);
    letter-spacing: -.04em;
  }
  h3 { font: 800 10.7cqw/.94 var(--font-sans); letter-spacing: -.08em }
  .tiny { position: absolute; width: 16cqw; top: 10cqw; right: 1.8cqw; rotate: 8deg }
  .tiny svg { position: absolute; left: 25%; top: 41%; width: 30% }
  h3 span { color: #ff5100 }
  p { margin-block: 2cqw 7cqw; font-size: 3.6cqw }
  a { padding-block: 3.2cqw; border-top: 1px solid #16161666 }
  a:hover { color: #bd3700 }
  :global(html:not(.js)) button { display: none }
</style>
