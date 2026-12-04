# Graph description syntax

Describe the graph with node IDs and arrows. Use
[layout requirements](requirements.md) to say where nodes should go.

> **Names.** Use letters, digits, and underscores for edge labels, types, and
> classes. Start with a letter. Each name belongs to one of those categories.

## Edges

Write one edge per line and reuse an ID to connect edges to the same node.

```spytial-gdl
A -> B
B -> C
```

An edge label goes after `:`. The label selects every edge with that name.
[Selectors](requirements.md#selectors)

```spytial-gdl
A -> B : hit
A -> C : miss

@orientation(selector=hit,  directions=[right])
@orientation(selector=miss, directions=[below])
```

## Nodes, labels, and IDs

Write `id[Display label]` to give a node a label. Edges still refer to the ID.
Display labels can include spaces.

```spytial-gdl
cs2[CS 2] -> algorithms[Algorithms and Data Structures]
cs2 -> systems[Systems]
```

## Types

Add `:::Type` after a node’s ID or label. A type name selects every node of
that type.

```spytial-gdl
algorithms[Algorithms]:::Course -> fall[Fall term]:::Term
systems[Systems]:::Course      -> fall

@atomStyle(selector=Course, borderStyle(color='#795db4', width=2))
@atomStyle(selector=Term, borderStyle(color='#b85c38', width=2))
```

A node has at most one type. `univ` selects all nodes, including untyped nodes.

## Comments

`%%` starts a line comment. A rule prefixed with `%%` is commented out.

For a multiline comment, put `%%{` and `}%%` on their own lines.

```text
%%{
This explanation can span several lines.
A -> B
@orientation(selector=_links, directions=[right])
}%%
A -> C
```

The parser skips the whole block. You can indent the delimiters. The first
`}%%` on its own line ends the comment. If the block stays open, the parser
reports an error at the opening line and skips the rest of the source.

## Mermaid compatibility

Spytial-GDL accepts these Mermaid flowchart forms. Warnings mark styling or
behavior dropped during parsing. Subgraphs and other Mermaid diagram types
produce an error.

| Mermaid form | read as |
|---|---|
| leading `graph TD` / `flowchart LR` | ignored (no layout direction here) |
| `A --> B` | an edge |
| `A -.-> B`, `A ==> B`, `A --- B` | an edge, with a warning that dotted, thick, or open-link styling was lost |
| `A -->\|left\| B` | a labeled edge, label `left` |
| `A -- left --> B` | a labeled edge, label `left` |
| `cs[Algorithms]` | a node with display label `Algorithms` |
| `cs(Algorithms)`, `cs{Algorithms}`, `cs((Algorithms))` | a node with display label `Algorithms`, with a warning that its shape was lost |
| `classDef …`, `style …`, `linkStyle …`, `click …` | ignored with a warning |
| `subgraph … end` | error; subgraphs are not supported |
| non-flowchart headers such as `sequenceDiagram`, `gantt`, or `pie` | error; the diagram is not rendered |

For edge and node styling, use [style directives](requirements.md#style-blocks).

## Machine-readable reference

The manifest lists valid rule arguments and style options. Import it as
`spytial-gdl/language.json` or download the JSON.
[Language manifest](https://www.siddharthaprasad.com/spytial-gdl/spytial-gdl-language.json)

Run `npm run manifest` to regenerate it after a language change.

## Next

- [Arrange and style the graph](requirements.md)
- [Render it in a page or from JavaScript](embedding.md)
