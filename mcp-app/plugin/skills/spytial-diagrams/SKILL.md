---
name: spytial-diagrams
description: Draw interactive diagrams of the user's code, data, or explanation with Spytial-GDL. Covers graphs, trees, dependency paths, and sequences of graph states.
---

# Draw diagrams from the user's subject

1. Use the conversation and inspect relevant files or data when needed.
   Identify the entities and relationships that answer the user's question.
2. Write GDL with a stable ID for each entity and a labeled edge for each
   relevant relationship. Include isolated entities when they matter. Use
   spatial rules for relationships that should persist as readers drag nodes.
   For instance, this rule keeps each consumer below what feeds it.

   ```spytial-gdl
   input[Input] -> parser[Parser] : feeds
   parser -> ast[AST] : feeds
   @orientation(selector=feeds, directions=[below])
   ```

3. Call the Spytial-GDL plugin's `show_spytial_diagram` tool with the raw
   `source` and an optional `title`. Read its diagnostics and correct syntax or
   layout mistakes in the source. In text-only clients, share the returned
   browser link when available and include the source when needed.

For a sequence of complete snapshots, start with `gdl-sequence` and write one
`state name { ... }` block per snapshot. See the
[notation and layout guides](https://www.siddharthaprasad.com/spytial-gdl/docs/)
for exact syntax and rule references.
