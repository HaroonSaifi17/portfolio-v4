# Portfolio V4

Mohd Haroon’s portfolio, engineering blog, and case studies. The homepage puts two machines side by side in the story. A fictional computer plays an original song, and a phone recalls the Android setup where Haroon learned to code.

![Preview](public/images/preview.png)

![Astro](https://img.shields.io/badge/Astro-Framework-ff5d01?logo=astro&logoColor=fff)
![Svelte](https://img.shields.io/badge/Svelte-UI-ff3e00?logo=svelte&logoColor=fff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38bdf8?logo=tailwindcss&logoColor=fff)
![MDX](https://img.shields.io/badge/MDX-Content-000000?logo=mdx&logoColor=fff)
![Bun](https://img.shields.io/badge/Bun-Tooling-000000?logo=bun&logoColor=fff)
![License](https://img.shields.io/badge/License-MIT-22c55e)

## Try it

- Start **80 WPM** on the computer. Hover over the letters of the name, tap them, or use Tab and Enter to play along. The tempo matches the typing speed in [Haroon’s essay](src/content/blog/i-wrote-code-by-hand-then-ai-got-too-good-to-ignore.mdx).
- Pull the headphone cable and let go. Its spring simulation sleeps when the cable settles.
- Press **Run code** on the phone in About to preview a tiny working portfolio. The example is a tribute to [the original phone setup](src/content/blog/how-i-start-my-journey.mdx).
- Search the blog, follow topic links, or subscribe at `/rss.xml`. Search queries use `/blog?q=neovim` so a filtered view can be bookmarked.

## Implementation

- Astro serves static HTML and MDX, with Svelte islands for controls. The homepage keeps direct links available with JavaScript disabled.
- [radio.ts](src/lib/radio.ts) synthesizes the instrumental locally on first play. [cord.ts](src/lib/cord.ts) handles the cable. The computer, disks, and handset use generated WebP artwork. The display graphics, controls, and cable render separately in the browser.
- GSAP animates the project disks and handset. Reduced motion disables automatic movement and the live waveform.
- Astro's ClientRouter handles transitions. Internal navigation restores the light or dark theme and the accent selected in the navbar or footer.

Two design references were useful for the interactions. [Yichen Xie’s portfolio breakdown](https://tympanus.net/codrops/2026/10/06/yichen-xie-portfolio/) explores how playful interaction can share space with direct navigation. [Run Rob Run](https://tympanus.net/codrops/2026/08/20/run-rob-run-building-a-music-reactive-goo-with-three-js-and-webgpu/) explores how an audio signal can give an object character.

## Tech Stack

- Astro
- Svelte
- Tailwind CSS
- MDX
- GSAP
- Bun

## Requirements

- Bun (recommended for scripts below)
- Node.js `>= 22.12.0` (see `.nvmrc`)

## Quick Start

```bash
bun install
bun dev
```

Open `http://localhost:4321`.

## Build and Preview

```bash
bun run build
bun preview
```

## CSP (optional)

Astro CSP is available behind an env toggle because this site currently uses View Transitions (`<ClientRouter />`) and Shiki-powered syntax highlighting, which are limited with CSP mode.

Enable it only when testing CSP behavior:

```bash
ASTRO_ENABLE_CSP=true bun run build
```

When the variable is not set, CSP remains disabled.

## Scripts

| Command         | Description                  |
| --------------- | ---------------------------- |
| `bun dev`       | Start the dev server         |
| `bun run build` | Build the production site    |
| `bun preview`   | Preview the production build |
| `bun lint`      | Run Biome lint               |
| `bun format`    | Format with Biome            |

## Project Structure

```text
src/
  components/         Astro and Svelte components
  content/
    blog/             Blog posts (MDX)
    case-studies/     Case studies (MDX)
  layouts/            Page layouts
  lib/                Audio, cable physics, topic helpers, and UI components
  pages/              Astro routes
  styles/             Global styles and tokens
```

## Check changes

Run `bun run astro check`, `bun run check:ci`, and `bun run build`. In the preview, follow a disk to a case study and navigate back, search the blog and reopen a result, then test the mobile menu and reduced motion.

## Customize

- Update the homepage sections in `src/pages/index.astro`
- Edit component copy in `src/components`
- Add or edit posts in `src/content/blog`
- Add or edit case studies in `src/content/case-studies`
- Adjust theme tokens in `src/styles/global.css`

## Deployment

This is a static Astro build. After `bun run build`, deploy the `dist/` directory to your host of choice.

## License

MIT. See `LICENSE`.
