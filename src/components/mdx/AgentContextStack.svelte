<script lang="ts">
const layers = [
  ['System prompt', 'Base model instructions and core constraints'],
  ['Harness & tools', 'Platform instructions (Claude Code, Cursor)'],
  ['MCP definitions', 'Schemas for tools the harness has loaded'],
  ['AGENTS.md', 'Project conventions and instructions'],
  ['Skill instructions', 'Task-specific guidelines and styling rules'],
  ['Your prompt', 'The actual thing you typed'],
];
</script>

<figure class="not-prose diagram">
  <figcaption>
    <strong>The agent context stack</strong>
    What a coding agent might receive in a single request.
  </figcaption>
  <ol>
    {#each layers as [label, explanation], index}
      <li>
        <span class="eyebrow" aria-hidden="true">0{index + 1}</span>
        <b>{label}</b>
        <span>{explanation}</span>
      </li>
    {/each}
  </ol>
  <div class="conclusion">
    <span aria-hidden="true">↓</span>
    <b>The LLM</b>
    <span>Processes this context and chooses a next step</span>
  </div>
</figure>

<style>
  li, .conclusion {
    display: grid;
    grid-template-columns: 2.3rem 10rem 1fr;
    column-gap: 0.5rem;
    align-items: baseline;
    border-top: 1px solid var(--line);
    padding-block: 0.85rem;
    font-size: 0.92rem;
    line-height: 1.5;
  }

  .eyebrow {
    color: var(--muted-foreground);
  }

  .conclusion {
    border-top-color: var(--primary);
    padding-bottom: 0;
  }

  .conclusion span:first-child {
    align-self: center;
    color: var(--primary);
    font-size: 1.8rem;
    line-height: 1;
  }

  @container diagram (max-width: 34rem) {
    li, .conclusion {
      grid-template-columns: 2rem 1fr;
    }

    span:last-child {
      grid-column: 2;
    }
  }
</style>
