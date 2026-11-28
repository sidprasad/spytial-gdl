# Use Spytial-GDL with your agent

The `spytial-gdl` skill teaches Codex and Claude Code to write graph diagrams,
check their layout requirements, and render them. You can ask the agent to
[build a diagram for your project](#write-and-edit-a-diagram) or
[use diagrams when it explains something to you](#use-diagrams-in-agent-replies).
Both use the same installation.

## Install the skill

Run this in your project with Node.js 22.20 or later. Add `-g` if you want
the skill available across projects.

```sh
npx skills add https://github.com/sidprasad/spytial-gdl/tree/main/skills/spytial-gdl -a claude-code codex
```

To invoke it explicitly, use `$spytial-gdl` in Codex or `/spytial-gdl` in
Claude Code. The installation includes the agent instructions and a script
for checking diagrams and exporting them. [Browse the skill files on GitHub](https://github.com/sidprasad/spytial-gdl/tree/main/skills/spytial-gdl).

## Write and edit a diagram

> Draw our compiler pipeline in `pipeline.gdl`. The parser feeds the type
> checker and the formatter. Keep each consumer to the right of its input.

```spytial-gdl
parser[Parser] -> checker[Type checker] : feeds
parser -> formatter[Formatter] : feeds

@orientation(selector=feeds, directions=[right])
```

Drag the parser to the right. Both consumers stay to its right because the
rule applies to every `feeds` edge. To edit the diagram, ask “Add a linter
that also takes the parser's output.” The new edge `parser -> linter[Linter] : feeds`
picks up the same rule. [Graph notation](notation.md) · [Layout requirements](requirements.md)

Ask the agent to check the edited source and export an interactive HTML file.
You can also run the bundled tool yourself. For the project installation above,
run these commands from the project root.

```sh
skill_dir=.agents/skills/spytial-gdl
npm --prefix "$skill_dir" install --no-package-lock
node "$skill_dir/scripts/render.mjs" pipeline.gdl
node "$skill_dir/scripts/render.mjs" pipeline.gdl pipeline.html
```

Open `pipeline.html` in a browser to drag the nodes or download a PNG.
To embed a live diagram in your own website, ask the agent to put the source
in a `spytial-gdl` fence and load the renderer in the site template. The
embedding guide includes a copyable script and setup for each platform.
[Embed in a document](embedding.md#quick-start)

## Use diagrams in agent replies

For one conversation, tell the agent “When a diagram would help you explain
something to me, use Spytial-GDL instead of Mermaid.” Then ask an ordinary
question, such as “How does a change to the parser reach the other parts of
this compiler?” The agent can use a diagram in its answer without you asking
it to create a file or change your website.

To keep this preference for a project, add the following to `AGENTS.md` for
Codex or `CLAUDE.md` for Claude Code at the project root.

```markdown
When a node-and-edge diagram would help explain an answer to me, use the
spytial-gdl skill. Prefer Spytial-GDL over Mermaid unless I request another
format. Show a live diagram when the chat supports it. Otherwise, include
the source in a `spytial-gdl` code fence.
```

For a personal default across projects, install the skill with `-g` and put
the same instruction in `~/.codex/AGENTS.md` or `~/.claude/CLAUDE.md`.
A chat needs a Spytial-GDL renderer to display an interactive fence. You can
paste the source into the [playground](https://www.siddharthaprasad.com/spytial-gdl/playground/)
or ask for a standalone HTML file to interact with it in a browser.
[Codex instructions](https://developers.openai.com/codex/guides/agents-md/) · [Claude Code instructions](https://code.claude.com/docs/en/memory)
