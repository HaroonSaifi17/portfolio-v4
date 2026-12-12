<script lang="ts">
const setups = [
  {
    title: 'Overloaded setup',
    tools: [
      'Gmail',
      'Slack',
      'Notion',
      'GitHub',
      'Linear',
      'Jira',
      'Stripe',
      'Figma',
      'Calendar',
      'Sentry',
    ],
    detail: 'This setup loads schemas from all ten servers up front.',
  },
  {
    title: 'Focused setup',
    tools: ['GitHub', 'Bash'],
    detail:
      'This setup gives the agent GitHub access and a local shell.',
  },
];
</script>

<figure class="not-prose diagram">
  <figcaption>
    <strong>One task, two ways of loading tools</strong>
    The agent needs to read a GitHub issue and search the local code.
  </figcaption>
  <div class="comparison">
    {#each setups as {title, tools, detail}}
      <div>
        <div class="eyebrow">{title}</div>
        <svg
          viewBox="-145 -124 290 248"
          role="img"
          aria-label={`Agent connected to ${tools.join(', ')}`}
        >
          {#each tools as tool, index}
            {@const angle = 2 * Math.PI * index / tools.length}
            {@const x = Math.cos(angle)}
            {@const y = Math.sin(angle)}
            <line x1="0" y1="0" x2={x * 77} y2={y * 77} stroke="var(--primary)" stroke-width="1.5" />
            <circle cx={x * 77} cy={y * 77} r="3.4" fill="var(--primary)" />
            <text x={x * 108} y={y * 108 + 5}>{tool}</text>
          {/each}
          <circle r="33" fill="var(--foreground)" />
          <text y="5" fill="var(--background)">Agent</text>
        </svg>
        {detail}
      </div>
    {/each}
  </div>
</figure>

<style>
  .comparison {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem;
    text-align: center;
    font-size: 0.92rem;
    line-height: 1.5;
    text-wrap: pretty;
  }

  svg {
    width: min(100%, 19rem);
    margin: 0.75rem auto;
    text-anchor: middle;
    font-size: 15px;
    font-weight: 620;
    fill: currentColor;
  }

  @container diagram (max-width: 34rem) {
    .comparison {
      grid-template-columns: 1fr;
    }
  }
</style>
