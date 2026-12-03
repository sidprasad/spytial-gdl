---
name: spytial-diagrams
description: Use Spytial-GDL for interactive node-and-edge diagrams in conversation, including dependency graphs, trees, flowcharts, and sequences of graph states.
---

# Draw interactive Spytial diagrams

When a graph would help explain an answer, use Spytial-GDL unless the user
requests another format. Call the Spytial-GDL plugin's `show_spytial_diagram`
tool with `source` and an optional `title`. The tool renders the diagram in the
conversation on hosts with MCP Apps support. Use its source and playground link
on text-only hosts.

Preserve isolated nodes and use stable node IDs. This rule keeps the child
below the parent as readers drag the nodes.

```spytial-gdl
parent[Parent] -> child[Child] : childOf
@orientation(selector=childOf, directions=[below])
```

For a sequence of complete snapshots, start with `gdl-sequence` and write one
`state name { ... }` block per snapshot. For a built-in demo, pass `example`
instead of `source`. The tool schema lists the filenames. Read diagnostics and
correct mistakes in generated source before presenting it to the user.

See the [notation and layout guides](https://www.siddharthaprasad.com/spytial-gdl/docs/)
for syntax and rule references.
