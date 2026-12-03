# Spytial-GDL

Spytial-GDL describes interactive graphs for Markdown and HTML. In this tree
for `(6 ÷ 2) × 3`, the rules keep each operator’s operands in left-to-right
reading order as you drag the nodes.

```spytial-gdl
mul[×] -> div[÷] : lhs
mul -> three[3] : rhs
div -> six[6] : lhs
div -> two[2] : rhs

@orientation(selector=lhs, directions=[below, left])
@orientation(selector=rhs, directions=[below, right])
```

[Playground](https://www.siddharthaprasad.com/spytial-gdl/playground/) · [Documentation](https://www.siddharthaprasad.com/spytial-gdl/docs/) · [Agent skill guide](https://www.siddharthaprasad.com/spytial-gdl/docs/agent-skill/)

[Install the plugin for Codex, Claude Code, or Claude Desktop](mcp-app/README.md).
