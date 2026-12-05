# Use Spytial-GDL with an agent

Ask Codex or Claude Code to turn a piece of code into a graph. You can save the
diagram as a `.gdl` file, embed it in a page, or use it in a reply.

## Use diagrams in agent replies

> Read the code and draw how the parser’s output reaches the type checker.
> Use Spytial-GDL and keep each stage to the right of its input.

Install the plugin to get the `spytial-gdl` skill and MCP renderer together
in Codex Desktop or Claude Code. In Codex Desktop, use the plugin in a local
chat so it can start the MCP server. The skill guides the agent in reading
your code, choosing what to show, and writing GDL. The agent passes that
source to `show_spytial_diagram` and uses any diagnostics to fix the diagram.
[Install the plugin](https://github.com/sidprasad/spytial-gdl/blob/main/mcp-app/README.md#quick-setup)

The MCP tool returns a widget for clients that can display it and a browser
link for short diagrams. Use that link from the Claude Code terminal. Inline
display in Codex Desktop and Claude Desktop is still being tested. With the
skill on its own, ask for an HTML export or paste the GDL source into the
[playground](https://www.siddharthaprasad.com/spytial-gdl/playground/).

To make Spytial-GDL your default for graphs in a project, add this preference to
`AGENTS.md` for Codex or `CLAUDE.md` for Claude Code.

```markdown
Use the spytial-gdl skill for node-and-edge diagrams in replies.
```

For a default across projects, put the same preference in `~/.codex/AGENTS.md`
or `~/.claude/CLAUDE.md`.
[Codex instructions](https://developers.openai.com/codex/guides/agents-md/) · [Claude Code instructions](https://code.claude.com/docs/en/memory)

## Install the skill

To install the skill on its own, run the following from your project with
Node.js 22.20 or later. Add `-g` to use it across projects.

```sh
npx skills add https://github.com/sidprasad/spytial-gdl/tree/main/skills/spytial-gdl -a claude-code codex
```

To invoke the skill by name, use `$spytial-gdl` in Codex or `/spytial-gdl` in
Claude Code. From a local checkout, copy `skills/spytial-gdl/` into
`.agents/skills/` or `.claude/skills/` in your project.
[Read the skill](https://github.com/sidprasad/spytial-gdl/blob/main/skills/spytial-gdl/SKILL.md)

## Write and edit a diagram

> Draw our compiler pipeline in `pipeline.gdl`. The parser feeds the type
> checker and the formatter. Keep each consumer to the right of the parser.

```spytial-gdl
parser[Parser] -> checker[Type checker] : feeds
parser -> formatter[Formatter] : feeds

@orientation(selector=feeds, directions=[right])
```

Drag the parser. The rule keeps both consumers to its right, and each consumer
can move up or down. Ask the agent to add a linter that uses the parser’s output.
Give its edge the same `feeds` label and the rule applies to it too.
[Graph notation](notation.md) · [Layout requirements](requirements.md)

Ask the agent to check `pipeline.gdl` and export an HTML file or a PNG. To check
the source and export HTML yourself, run these commands from your project. For
Claude Code, use `.claude/skills/spytial-gdl` as `skill_dir`.

```sh
skill_dir=.agents/skills/spytial-gdl
npm --prefix "$skill_dir" install --no-package-lock
node "$skill_dir/scripts/render.mjs" pipeline.gdl
node "$skill_dir/scripts/render.mjs" pipeline.gdl pipeline.html
```

Open `pipeline.html` in a browser to drag the nodes or download a PNG.

## Include a diagram in a document

> Embed the pipeline diagram in our compiler docs so readers can drag the nodes.

On a site that loads the GDL renderer, put the source in a `spytial-gdl` fence
or a `<div class="spytial-gdl">`. For a GitHub README, embed an exported PNG with
alt text and link to the `.gdl` file. The embedding guide shows where to load the
renderer for each site generator. [Embedding guide](embedding.md)
