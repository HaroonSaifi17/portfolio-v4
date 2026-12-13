<script lang="ts">
import { ArrowDown, Globe } from '@lucide/svelte';
import { onMount } from 'svelte';
import { springCord } from '../lib/cord';

type Radio = ReturnType<typeof import('../lib/radio').createRadio>;
let radio: Radio | undefined;
let radioPromise: Promise<Radio> | undefined;
let disposed = false;

function getRadio() {
  radioPromise ??= import('../lib/radio').then((m) => {
    const instance = m.createRadio();
    if (disposed) instance.dispose();
    else radio = instance;
    return instance;
  });
  return radioPromise;
}
let playing = $state(false);
let failed = $state(false);
let inView = $state(true);
let reduced = $state(false);
let time = $state('');
let machine: HTMLButtonElement;
let face: HTMLElement;
let cable: SVGPathElement;
let equalizer: HTMLElement;
let keyboard = $state<HTMLElement>();
const letters = 'mohdharoon';
let lastKey = -1;
function typeNote(event: KeyboardEvent) {
  if (
    !playing ||
    !inView ||
    event.repeat ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    !(event.target instanceof HTMLElement) ||
    (event.target !== document.body && !event.target.closest('.hero'))
  )
    return;
  const key = event.key.toLowerCase();
  if (key.length !== 1 || !letters.includes(key)) return;
  const next = letters.indexOf(key, lastKey + 1);
  lastKey = next === -1 ? letters.indexOf(key) : next;
  const button = keyboard?.querySelectorAll('button')[lastKey];
  if (button) playKey(button, lastKey);
}

function playKey(button: HTMLElement, index: number) {
  radio?.note(index);
  if (!reduced) {
    button.animate(
      [
        { color: 'var(--primary)', transform: 'translateY(-4%)' },
        { color: 'var(--foreground)', transform: 'translateY(0)' },
      ],
      { duration: 570, easing: 'ease-out' },
    );
  }
}

async function toggle() {
  if (playing) {
    radio?.pause();
    playing = false;
    return;
  }
  failed = false;
  playing = true;
  try {
    const player = await getRadio();
    if (disposed || !playing) return;
    await player.play();
  } catch {
    failed = true;
    playing = false;
    radio?.dispose();
    radio = undefined;
    radioPromise = undefined;
  }
}

onMount(() => {
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
  });
  const clock = () => (time = format.format(Date.now()));
  clock();
  const timer = setInterval(clock, 10000);
  const observer = new IntersectionObserver(
    ([entry]) => (inView = entry.isIntersecting),
  );
  observer.observe(machine);
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const setMotion = () => (reduced = media.matches);
  setMotion();
  media.addEventListener('change', setMotion);
  return () => {
    disposed = true;
    clearInterval(timer);
    observer.disconnect();
    media.removeEventListener('change', setMotion);
    radio?.dispose();
  };
});

$effect(() => {
  if (reduced || !inView) return;
  const release = springCord(cable, (position) => {
    if (!playing) return;
    const index = Math.round(position * 9);
    const button = keyboard?.querySelectorAll('button')[index];
    if (button) playKey(button, index);
  });
  const look = (e: PointerEvent) => {
    const x = (e.clientX / innerWidth - 0.5) * 30;
    const y = (e.clientY / innerHeight - 0.6) * 24;
    face.style.transform = `translate(${x}%, ${y}%)`;
  };
  const center = () => face.style.removeProperty('transform');
  window.addEventListener('pointermove', look);
  document.documentElement.addEventListener('pointerleave', center);
  return () => {
    window.removeEventListener('pointermove', look);
    document.documentElement.removeEventListener('pointerleave', center);
    center();
    release();
  };
});

$effect(() => {
  if (!playing || reduced || !inView) return;
  let frame = 0;
  const bars = Array.from(equalizer.children) as HTMLElement[];
  function draw(now: number) {
    const strength = radio?.level() ?? 0;
    bars.forEach((bar, i) => {
      const wave = Math.abs(Math.cos(0.005 * now - 0.74 * i));
      bar.style.transform = `scaleY(${0.1 + strength * (0.22 + wave)})`;
    });
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
});
</script>

<svelte:window onkeydown={typeNote} />

<section class="hero" class:playing aria-label="Introduction">
  <div class="wrap">
    {#snippet word(name: string, start: number)}
      {#each [...name] as letter, i}
        <button
          class="key"
          aria-label={`${letter}, play note ${start + i + 1}`}
          onpointerenter={e => {
            if (e.pointerType === 'mouse') playKey(e.currentTarget, start + i);
          }}
          onclick={e => playKey(e.currentTarget, start + i)}
        >{letter}</button>
      {/each}
    {/snippet}

    <h1 class="display" class:sr-only={playing}><span>Mohd</span> Haroon</h1>
    {#if playing}
      <div bind:this={keyboard} class="keys display" role="group" aria-label="Play along by pressing the letters of my name">
        <span>{@render word('Mohd', 0)}</span> {@render word('Haroon', 4)}
      </div>
    {/if}
    <div class="desk">
      <div class="intro">
        <p>Software engineer<br/>based in India.</p>
        <a class="available eyebrow" href="#contact"><i></i>Available for work</a>
      </div>

      <div class="computer">
        <svg class="cord" viewBox="0 0 850 320" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <path id="wire" bind:this={cable} d="M35 4 C45 204 79 298 239 268 C354 245 428 130 326 135 C203 142 258 317 499 257 S732 73 865 99" />
          </defs>
          <g fill="none" stroke-linecap="round">
            <use class="grip" href="#wire" stroke="transparent" stroke-width="72" />
            <use href="#wire" transform="translate(4 10)" stroke="#201303" opacity=".25" stroke-width="15" class="blur-shadow"/>
            <use href="#wire" stroke="#110f0e" stroke-width="16"/>
            <use href="#wire" stroke="#292829" stroke-width="12" y="-1"/>
            <use href="#wire" stroke="#3b3a3a" stroke-width="7" y="-3"/>
            <use href="#wire" stroke="#706c67" stroke-width="2" y="-4"/>
          </g>
        </svg>
        <button
          class="machine" bind:this={machine}
          aria-label={playing ? 'Pause music' : 'Play music'}
          aria-pressed={playing}
          onclick={toggle}
        >
          <img class="radio-art" src="/images/radio.webp" alt="A vintage computer wearing headphones" width="1254" height="1254" draggable="false" fetchpriority="high" />
          <span class="screen" aria-hidden="true">
            <span class="face" bind:this={face}>
              <svg viewBox="0 0 200 152" fill="currentColor">
                <g class="eyes">
                  <rect x="29" y="5" width="31" height="81" rx="16" />
                  <rect x="139" y="5" width="31" height="81" rx="16" />
                </g>
                <path d="M58 110 Q99 161 141 110" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" />
              </svg>
            </span>
            <span class="bars" bind:this={equalizer}>
              {#each Array(13) as _, i}
                <i style:height={45+Math.sin(i*5)*30+'%'}></i>
              {/each}
            </span>
          </span>
        </button>
        {#if playing}
          <span class="tip">↑ Play the letters</span>
        {/if}
        <button class="note" onclick={toggle} aria-pressed={playing} aria-label={playing ? 'Pause 80 WPM' : 'Play 80 WPM'}>
          {#if playing}80 WPM<small>Ⅱ Pause</small>{:else}Play music{/if}
          <svg class="sketch" viewBox="0 0 105 65" fill="none" aria-hidden="true">
            <path d="M101 3C102 44 52 64 4 48M18 37Q12 42 3 48Q8 54 14 62" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        {#if failed}<span role="status">Audio unavailable</span>{/if}
      </div>
    </div>
    <div class="base">
      <a href="#work" class="down eyebrow"><span><ArrowDown strokeWidth={1.7} size={21}/></span>View work</a>
      <div class="local eyebrow"><Globe strokeWidth={1.55} size={19}/> India <span>{time} IST</span></div>
    </div>
  </div>
  {#if playing && !inView}
    <button class="pause pill" aria-pressed={playing} aria-label="Pause music" onclick={toggle}>Ⅱ &nbsp; 80 WPM</button>
  {/if}
</section>

<style>
  .hero { overflow: clip }
  .wrap {
    container-type: inline-size;
    padding-top: clamp(24px, 2.5vw, 60px);
    display: flex;
    flex-direction: column;
    min-height: min(calc(100svh - var(--nav-height)), 68vw);
    padding-bottom: clamp(24px, 2.5vw, 55px);
  }
  h1:not(.sr-only), .keys {
    font-size: 19.6cqw;
    letter-spacing: -.023em;
    line-height: .97;
    margin-left: -.029em;
    white-space: nowrap;
    user-select: none;
  }
  .key {
    font: inherit;
    text-transform: inherit;
    letter-spacing: inherit;
    color: inherit;
    vertical-align: baseline;
    transition: color .25s;
  }
  .key:focus-visible, .key:active { color: var(--primary) }
  .desk {
    pointer-events: none;
    position: relative;
    display: grid;
    place-items: center;
    margin: -6.8cqw 0 1.8cqw;
  }
  .intro, .computer { pointer-events: auto }
  .tip {
    position: absolute;
    top: 8.5cqw;
    left: 117%;
    font: 600 clamp(1.2rem, 1.9cqw, 2rem)/1 Caveat, cursive;
    white-space: nowrap;
    rotate: -5deg;
  }
  .intro {
    position: absolute;
    left: 0;
    top: 10cqw;
  }
  .intro p {
    font-size: clamp(1.45rem, 2.45cqw, 2.65rem);
    font-weight: 600;
    line-height: 1.09;
    letter-spacing: -.055em;
  }
  .available {
    display: inline-flex;
    align-items: center;
    margin-top: 1.5rem;
    gap: .7rem;
  }
  .available i {
    display: block;
    width: 9px;
    height: 9px;
    background: var(--primary);
    border-radius: 50%;
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--primary) 19%, transparent);
    margin-left: 4px;
  }
  .available:hover { text-decoration: underline; text-underline-offset: 5px }
  .computer {
    width: clamp(29cqw, 50svh, 38cqw);
    position: relative;
    isolation: isolate;
  }
  .computer::before, .computer::after {
    content: '';
    position: absolute;
    pointer-events: none;
    inset: 82% -12% -9%;
    transform: rotate(-2deg);
    background: radial-gradient(ellipse, #4220065e 0, #512f1021 42%, transparent 68%);
    filter: blur(8px);
  }
  .computer::after {
    inset: 86% 8% -2% 12%;
    background: #23170982;
    border-radius: 50%;
    transform: rotate(3deg);
    filter: blur(9px);
  }
  .machine {
    position: relative;
    display: block;
    width: 100%;
    z-index: 1;
    border-radius: 35%;
  }
  :global(.dark) .computer::before {
    inset: 65% -34% -21%;
    background: radial-gradient(ellipse, color-mix(in srgb, var(--primary) 21%, transparent), transparent 67%);
  }
  :global(.dark) .computer::after { background: #000b }
  :global(.dark) .cord use:last-child { stroke: color-mix(in srgb, var(--primary) 45%, #989491) }
  :global(.dark) .cord use:nth-child(5) { stroke: #514d49 }
  .machine img { width: 100%; user-select: none }
  .cord {
    position: absolute;
    left: 84%;
    top: 73%;
    width: max(49vw, 52cqw);
    height: 32%;
    overflow: visible;
    pointer-events: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    .cord .grip {
      pointer-events: stroke;
      touch-action: none;
      cursor: grab;
    }
    .cord:active .grip { cursor: grabbing }
  }
  .blur-shadow { filter: blur(6px) }
  .screen {
    position: absolute;
    display: grid;
    place-items: center;
    inset: 34% 39% 30% 19%;
    color: var(--phosphor);
    transform: rotate(2.6deg) skewX(-1deg);
    border-radius: 16%;
    overflow: hidden;
    background: radial-gradient(ellipse, color-mix(in srgb, var(--primary) 9%, transparent), transparent 66%);
  }
  .screen::after {
    content: '';
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(transparent 0 2px, #0002 2px 3px);
  }
  .face {
    width: 60%;
    transition: transform .28s cubic-bezier(.2,.6,.3,1);
    filter: drop-shadow(0 0 4px var(--glow));
  }
  .eyes {
    transform-origin: 50% 31%;
    animation: blink 5.4s infinite;
  }
  @keyframes blink {
    0%, 54%, 58%, 100% { transform: scaleY(1) }
    56% { transform: scaleY(.05) }
  }
  .bars {
    position: absolute;
    inset: 8% 12%;
    display: none;
    gap: 3%;
    align-items: center;
  }
  .bars i {
    flex: 1;
    background: currentColor;
    box-shadow: 0 0 8px var(--glow);
    border-radius: 40px;
  }
  @media (prefers-reduced-motion: no-preference) {
    .sketch path {
      stroke-dasharray: 175;
      animation: draw .65s .35s ease-out backwards;
    }
    .face { animation: wake .55s ease-out }
  }
  @keyframes draw { from { stroke-dashoffset: 175 } }
  @keyframes wake {
    0% { clip-path: inset(49% 0); opacity: .4 }
    35% { clip-path: inset(47% 0) }
    100% { clip-path: inset(0); opacity: 1 }
  }
  .playing .face { visibility: hidden }
  .playing .bars { display: flex }
  .machine:hover .screen {
    background: radial-gradient(ellipse, color-mix(in srgb, var(--primary) 16%, transparent), transparent 68%);
  }
  .machine:hover .face {
    filter: drop-shadow(0 0 6px var(--glow));
  }
  .note {
    position: absolute;
    top: max(37%, 11.3cqw);
    left: 118%;
    padding-inline: 0.18em;
    font: 600 clamp(22px, 2.25cqw, 38px)/1 Caveat, cursive;
    white-space: nowrap;
    transform: rotate(-7deg);
    transition: transform .24s;
  }
  .playing .note { top: max(41%, 13cqw) }
  .note::before { content: ''; position: absolute; inset: -12px -5px }
  .note small { display: block; font: 600 .55em var(--font-sans); letter-spacing: -.03em; margin-top: .4em }
  .sketch {
    position: absolute;
    top: 100%;
    right: 74%;
    width: 78%;
    transform: rotate(5deg);
  }
  .note:hover { transform: rotate(-3deg) scale(1.045) }
  .base, .down, .local { display: flex; align-items: center }
  .base { justify-content: space-between; margin-top: auto; padding-top: 1.2cqw }
  .down, .local { gap: .75rem }
  .local span { padding-left: .75rem; border-left: 1px solid var(--line) }
  .down span {
    display: grid;
    width: 42px;
    height: 42px;
    place-items: center;
    border-radius: 50%;
    border: 1px solid;
    transition: background .3s, border-color .3s;
  }
  .down:hover span { background: var(--primary); color: var(--primary-foreground); border-color: var(--primary) }
  .pause {
    position: fixed;
    bottom: 22px;
    left: var(--gutter);
    z-index: 10;
    border: 1px solid var(--background);
    font-size: .88rem;
  }
  :global(body:has(.pause) footer) { padding-bottom: max(90px, 4vw) }
  .computer [role="status"] { position: absolute; top: 100%; left: 30%; margin-top: .5rem; font: 500 .78rem var(--font-mono); text-transform: uppercase; letter-spacing: .025em; color: var(--ink); white-space: nowrap }
  :global(html:not(.js)) .note, :global(html:not(.js)) .local { display:none }
  @media(max-width: 960px) {
    .intro p { font-size: 2.9cqw }
    .available { margin-top: 1rem; font-size: .69rem }
    .note { left: 113% }
  }
  @media (max-width:720px) {
    .wrap { padding-top: 4vw; min-height: min(calc(100svh - var(--nav-height)), 184vw) }
    .desk { margin-top: -4cqw; display: flex; flex-direction: column-reverse; gap: 8cqw }
    .computer { width: min(70cqw, 45svh); min-width: 57cqw; align-self: flex-start; margin-left: 4cqw }
    .intro { position: static; display: flex; align-items: end; justify-content: space-between; width:100% }
    .intro p { font-size: 5.6cqw }
    .available { font-size: 2.81cqw; gap: .5rem; margin: 0 0 .25rem }
    .available i { width: 7px; height: 7px; box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 19%, transparent) }
    .tip { font-size: 4.8cqw; left: 101%; top: 16%; white-space: normal; width: 24cqw; text-align: center }
    .playing .note { top: 43% }
    .note { left: 101%; top: 27%; font-size: 5.7cqw; white-space: normal; width: 24cqw; }
    .sketch { width: 53%; right: 40%; top: 110%; transform: rotate(-11deg) }
    .cord { width: 95cqw; height: 30%; }
    .base { padding-top: 8cqw }
    .down, .local { font-size: clamp(.685rem, 2.6cqw, .75rem); gap: .42rem }
    .local span { padding-left: .45rem }
    .down span { width: 32px; height: 32px }
  }
  @media(max-width: 365px) {
    .down, .local { font-size: 2.95cqw }
    .local :global(svg) { display: none }
    .available { gap: .4rem }
    .intro p { font-size: 5.3cqw }
  }
  @media(min-width: 521px) and (max-width: 720px) {
    .wrap { min-height: auto }
    .desk { gap: 5cqw }
    .computer { width: 56cqw; min-width: 0; margin-left: 12cqw }
    .base { padding-top: 4cqw }
    .intro p { font-size: 4.8cqw }
    .available { font-size: 2.35cqw }
  }
  @media(min-width: 721px) and (max-width: 1040px) {
    .tip { left: 110%; top: 9.3cqw; font-size: 2.2cqw }
    .playing .note { top: max(45%, 14cqw) }
  }
  @media(max-width: 520px) {
    h1:not(.sr-only), .keys { font-size: 36cqw; line-height: .94 }
    h1 span, .keys > span { display: block; margin-right: 0 }
    .desk { margin-top: -6cqw }
  }
</style>
