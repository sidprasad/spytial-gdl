# Use Spytial-GDL with your agent

Install one skill, `spytial-gdl`, to [build a diagram for your project](#write-and-edit-a-diagram)
or [use diagrams in an agent’s replies](#use-diagrams-in-agent-replies).
Both Codex and Claude Code read the same instructions. The skill also includes
a Node.js script the agent can run to check a graph or export it as HTML or PNG.

## Install the skill

Run this in your project with Node.js 22.20 or later. Add `-g` if you want
the skill available across projects.

```sh
npx skills add https://github.com/sidprasad/spytial-gdl/tree/main/skills/spytial-gdl -a claude-code codex
```

The URL selects the `spytial-gdl` folder. The two names after `-a` tell the
installer which clients should have access to that skill. To invoke it
explicitly, use `$spytial-gdl` in Codex or `/spytial-gdl` in Claude Code.

The repository also contains two optional skills. `spytial-operations` helps
choose a layout rule, such as keeping children below their parents.
`spytial-selectors` helps write the query that picks which nodes or edges
the rule applies to. The main skill links to both as references. The command
above installs only the main skill, directly in the clients’ skill directories,
without a plugin. [Browse all three skills](https://github.com/sidprasad/spytial-gdl/tree/main/skills).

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

The skill gives the agent a way to write and check GDL. Your instructions
tell it when to choose GDL over Mermaid. What you see depends on the chat
client. A client that treats the fence as ordinary Markdown shows the source.
A draggable graph inside the reply requires a renderer in the host. This
repository supplies a browser renderer for websites and exported HTML files.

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
To interact with a graph from a text-only reply, ask for a standalone HTML
file or paste the source into the [playground](https://www.siddharthaprasad.com/spytial-gdl/playground/).
[Codex instructions](https://developers.openai.com/codex/guides/agents-md/) · [Claude Code instructions](https://code.claude.com/docs/en/memory)
