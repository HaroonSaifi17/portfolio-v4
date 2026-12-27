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

## Quick start

Use Bun and Node.js 22.23.4 or newer.

```sh
bun install --frozen-lockfile
bun run dev
```

Open [localhost:4321](http://localhost:4321). Edit [blog posts](src/content/blog), [case studies](src/content/case-studies) or [global styles](src/styles/global.css). Content fields are defined in [the collection schemas](src/content.config.ts).

## Checks and release

- Run `bun run typecheck` and `bun run check:ci` before committing.
- Run `bun run build` and `bun run preview` to inspect the generated site.
- Use `ASTRO_ENABLE_CSP=true bun run build` only for CSP testing. Check view transitions and highlighted code with the policy enabled.

[MIT license](LICENSE)
