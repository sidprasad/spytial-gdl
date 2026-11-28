# spytial-gdl

[![CI](https://github.com/sidprasad/spytial-gdl/actions/workflows/ci.yml/badge.svg)](https://github.com/sidprasad/spytial-gdl/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/spytial-gdl.svg)](https://www.npmjs.com/package/spytial-gdl)

A graph description language with layout requirements. You write nodes and
edges, plus rules for the spatial relationships that matter. The graph renders
as an interactive diagram, and the rules keep holding as readers drag nodes.
Layout is done by [spytial-core](https://github.com/sidprasad/spytial-core).

```spytial-gdl
mul[×] -> div[÷] : lhs
mul -> three[3] : rhs
div -> six[6] : lhs
div -> two[2] : rhs

@orientation(selector=lhs, directions=[below, left])
@orientation(selector=rhs, directions=[below, right])
```

This is `(6 ÷ 2) × 3`. The two rules keep each left operand below and to the
left of its operator, and each right operand below and to the right.
Choose **Arithmetic and operand order** in the [playground](https://www.siddharthaprasad.com/spytial-gdl/playground/) to try the rules on a larger tree.

## Use

Add the renderer to your page or site template:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/spytial-gdl/src/auto.js"></script>
```

Then write diagrams in `spytial-gdl` fenced code blocks (Markdown) or
`<div class="spytial-gdl">` elements (HTML). ES modules cannot run from a
`file://` URL, so serve the page over HTTP(S).

GitHub does not run the renderer in READMEs, so the block above shows as source.

## Documentation

- [Graph description](https://www.siddharthaprasad.com/spytial-gdl/docs/#/notation)
- [Layout requirements](https://www.siddharthaprasad.com/spytial-gdl/docs/#/requirements)
- [Embedding and JavaScript API](https://www.siddharthaprasad.com/spytial-gdl/docs/#/embedding)
- [Use Spytial-GDL with your agent](https://www.siddharthaprasad.com/spytial-gdl/docs/agent-skill/)
- [Changelog](CHANGELOG.md)

Mermaid flowcharts can be pasted into GDL. Unsupported Mermaid subgraphs and
non-flowchart diagrams produce an error instead of a partial diagram. Flowchart
features that lose styling or behavior produce line-specific warnings.

## Use with Claude Code or Codex

From the project where you want to use the skill, run this with Node.js 22.20
or later.

```sh
npx skills add https://github.com/sidprasad/spytial-gdl/tree/main/skills/spytial-gdl -a claude-code codex
```

Add `-g` to install it for use across projects.

If you have a checkout, you can also copy the whole `skills/spytial-gdl`
folder into your project's `.claude/skills/` for Claude Code or
`.agents/skills/` for Codex.

Ask the agent to [write or edit a diagram](https://www.siddharthaprasad.com/spytial-gdl/docs/agent-skill/#write-and-edit-a-diagram)
or [include it in a document or website](https://www.siddharthaprasad.com/spytial-gdl/docs/agent-skill/#include-a-diagram-in-a-document).
You can also [make Spytial-GDL your preference for diagrams in agent replies](https://www.siddharthaprasad.com/spytial-gdl/docs/agent-skill/#use-diagrams-in-agent-replies).

## Sequences of states

Use a `gdl-sequence` fence for complete graph snapshots under one policy:

```gdl-sequence
policy: stability
@orientation(selector=next, directions=[right])

state before {
  a -> c : next
}
state {
  a -> b : next
  b -> c : next
}
```

State ids are optional; block order defines the sequence. Rules before the
blocks apply to every state. One-state and consecutive two-state views carry
the live departing arrangement forward **or backward**, including drags.
[Syntax, navigation, policies and API](docs/pages/sequences.md).
In the playground, start the source with `gdl-sequence`, or choose **A list
across states** from the examples.

## Development

```sh
npm install
npm test
npm run serve   # site and playground at localhost:8100
```

Playground examples live in [`playground/examples/`](playground/examples/) as
editable `.gdl` files. Each file contains the graph and its inline layout rules.
Add a file there and it appears in the example dropdown automatically.
Display names can be customized in `playground/examples.js`.
Edit a file, then select its example again (switch away and back if needed) to
load the updated source. The local server discovers files on each menu request;
the site build generates the same list for GitHub Pages.

The documentation uses Material for MkDocs. To build it with the live examples:

```sh
python3 -m venv .venv-docs
source .venv-docs/bin/activate
pip install -r requirements-docs.txt
npm run docs:build
npm run serve   # includes the built docs at localhost:8100/docs/
```

Edit Markdown in `docs/pages/`, then rebuild to preview changes. GitHub Pages
builds and publishes the same site automatically on pushes to `main`.

## License

[MIT](LICENSE)
