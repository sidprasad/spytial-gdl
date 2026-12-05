---
name: spytial-gdl
description: Write, render, and embed Spytial-GDL diagrams. Use for graphs of the user's code or data in a reply, diagrams with spatial requirements in a project, or conversions from Mermaid flowcharts or Graphviz DOT.
---

# Write and include Spytial-GDL

Use a plain `.gdl` file for standalone source. When a diagram belongs in a
document, author it in that document's fence or HTML container.

## Write the graph

Read the relevant code, data, or conversation. Pick the relationships the
reader needs to see and write one edge per line.
In `a -> b : calls`, `a` calls `b`. The edge label `calls` also selects those
ordered pairs for layout rules. Reuse an ID for the same entity. Give distinct
entities separate IDs even when they share a display label. Keep isolated nodes
on their own lines.

Relations, types, and classes share a namespace. Use distinct names such as
`calls_api` and `Service`, with a leading letter followed by letters, digits,
or underscores.

Ask **what could a reader misread if two nodes traded places?** On a service
map, the `calls` arrows may tell the whole story. Leave the nodes free to move
unless their positions convey something or the author requests a layout.

For an expression tree of `6 ÷ 2`, readers expect the operator above its
operands and read those operands left to right. Label the edges by role so
the same two rules work for other values.

```spytial-gdl
divide[÷] -> numerator[6] : lhs
divide -> denominator[2] : rhs

@orientation(selector=lhs, directions=[below, left])
@orientation(selector=rhs, directions=[below, right])
```

Each direction places the **target relative to the source**. The operands can
sit at different heights. To change the expression to `2 ÷ 2`, change
`numerator[6]` to `numerator[2]`. The two occurrences still have distinct
IDs and can occupy opposite sides.

When editing, work in the existing source and preserve unrelated edges,
comments, and rules. Choose the selector for the relationship that actually
carries the requirement. `_links` selects every edge, including return edges.
If a cycle conflicts with a direction rule, check which edges the selector
matches. Keep the original relationships and report requirements that genuinely
conflict.

For Mermaid conversions, a `flowchart LR` header alone leaves positions free
in GDL. Express any required direction in a rule and check conversion warnings.
Translate DOT edges and relevant layout intent into GDL. See the
[notation reference](https://www.siddharthaprasad.com/spytial-gdl/docs/pages/notation.md).
For grouping, alignment, or styles, consult the [layout requirements](https://www.siddharthaprasad.com/spytial-gdl/docs/pages/requirements.md)
and [language manifest](https://www.siddharthaprasad.com/spytial-gdl/spytial-gdl-language.json).
The [operations guide](https://www.siddharthaprasad.com/spytial-gdl/skills/spytial-operations/SKILL.md)
helps choose a rule. The [selectors guide](https://www.siddharthaprasad.com/spytial-gdl/skills/spytial-selectors/SKILL.md)
helps express derived relationships without adding artificial edges.

## Show a diagram in a reply

Write GDL for the user's subject. For a sequence, start with `gdl-sequence`
and give each snapshot a complete `state { ... }` block.

Call the registered MCP tool `show_spytial_diagram` with the GDL as raw
`source` and an optional `title`. Read the returned diagnostics, fix mistakes
in the source, and call the tool again. If the client displays the widget,
refer to it in the reply. In a text client, share the returned browser link
when available. Include the GDL source when the link is unavailable or the
user wants to edit it.

If the MCP tool is unavailable, use a `spytial-gdl` source fence or export
standalone HTML with the commands below.

## Embed in an existing site

In Markdown, put the source in a `spytial-gdl` fence like the one above.
Look for an existing Spytial-GDL renderer in the site’s layout or scripts.
If the site is adding GDL, load the browser module once in the page or shared
template. This is a complete HTML embed for the service map.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/spytial-gdl/src/auto.js"></script>
<div class="spytial-gdl">
web[Web client] -> api[API] : calls
</div>
```

Ordinary diagrams support dragging. When readers should also edit the source,
use a `spytial-gdl-editable` fence or add `data-editable` to the HTML container.
Preview the actual page over HTTP(S). For a constrained diagram, try a drag
that challenges its rule and one that should remain free. If a fence appears
as text, inspect the generated markup and the host's renderer configuration.
[Platform recipes and JavaScript API](https://www.siddharthaprasad.com/spytial-gdl/docs/pages/embedding.md)

For a GitHub README, embed an exported PNG with alt text and link to the
editable source.

## Check source and export

Compare the IDs, labels, and edge directions with the material being diagrammed.
For each spatial claim, trace a concrete example (“the denominator stays right
of the division sign”) and identify what can still move freely. Then check
that the rules solve. A reversed operand can still produce a feasible layout.
Use the bundled [checker and export commands](references/check-and-export.md)
with the actual diagram source. Report unresolved diagnostics or checks you
could not run.
