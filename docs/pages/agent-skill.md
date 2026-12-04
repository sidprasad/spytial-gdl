# Use Spytial-GDL with an agent

Ask Codex or Claude Code to turn a piece of code into a graph. You can save the
diagram as a `.gdl` file, embed it in a page, or use it in a reply.

## Install the skill

From your project, run the following with Node.js 22.20 or later. Add `-g` to
install the skill for all your projects.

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

## Use diagrams in agent replies

> Read the code and draw how the parser’s output reaches the type checker.
> Use Spytial-GDL and keep each stage to the right of its input.

Install the plugin to give the agent a renderer it can call in a reply. The
agent writes GDL for the code or data you ask about and passes that source to
`show_spytial_diagram`. The tool checks the diagram and returns the source, a
widget, and a browser link for short diagrams.
[Install the plugin](https://github.com/sidprasad/spytial-gdl/blob/main/mcp-app/README.md#quick-setup)

In Claude Code’s terminal, open the browser link to drag the graph. In a desktop
chat, the client can display the widget when it calls the MCP tool in the
conversation. Inline rendering is still being tested in Codex Desktop and
Claude Desktop. If your reply contains GDL source, you can paste it into the
[playground](https://www.siddharthaprasad.com/spytial-gdl/playground/) or ask
the agent to export an HTML file.

To make Spytial-GDL your default for graphs in a project, add this preference to
`AGENTS.md` for Codex or `CLAUDE.md` for Claude Code.

```markdown
Use Spytial-GDL for node-and-edge diagrams. Call show_spytial_diagram when it
is available. In text replies, include the browser link or the GDL source.
```

For a default across projects, put the same preference in `~/.codex/AGENTS.md`
or `~/.claude/CLAUDE.md`.
[Codex instructions](https://developers.openai.com/codex/guides/agents-md/) · [Claude Code instructions](https://code.claude.com/docs/en/memory)

## Include a diagram in a document

> Embed the pipeline diagram in our compiler docs so readers can drag the nodes.

On a site that loads the GDL renderer, put the source in a `spytial-gdl` fence
or a `<div class="spytial-gdl">`. For a GitHub README, embed an exported PNG with
alt text and link to the `.gdl` file. The embedding guide shows where to load the
renderer for each site generator. [Embedding guide](embedding.md)
