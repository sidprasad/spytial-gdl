# Spytial-GDL desktop plugins

Use Spytial-GDL to explain graphs in a conversation. Drag nodes under their
layout constraints, pan and zoom, and step through or compare snapshots in a
`gdl-sequence`. The diagram includes its source. In a text-only client, the
tool returns the source and, for short diagrams, a playground link.

## Quick setup

Get the desktop package from a [release](https://github.com/sidprasad/spytial-gdl/releases)
or the **desktop-plugins** artifact from the
[CI workflow](https://github.com/sidprasad/spytial-gdl/actions/workflows/ci.yml).

### Claude Desktop

Open `spytial-gdl.mcpb` and select **Install**. You can also select the file via
**Settings → Desktop app → Extensions → Manage → Install Extension**. The
extension uses Claude Desktop's built-in Node.js runtime. [Desktop extensions](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop)

### Codex Desktop

Unzip `spytial-codex.zip`. With Node.js 22 or newer on the desktop app's PATH,
run these commands from the directory containing the extracted `spytial-codex`
folder.

```sh
codex plugin marketplace add "$PWD/spytial-codex"
codex plugin add spytial-gdl@spytial-local
```

Open a new local chat and select **Spytial-GDL** from the `@` menu. The plugin
includes instructions for choosing and writing Spytial diagrams.

### First diagram

In either app, try this prompt.

> Use Spytial to show me the `state-sequence.gdl` example. Let me drag nodes
> and move between states.

You can also ask for your own diagram. The `show_spytial_diagram` tool accepts
a built-in example filename or raw Spytial-GDL and validates the source.

## Build from source

From the repository root, use Node.js 22 or newer and `zip`.

```sh
npm install
npm install --prefix mcp-app
npm --prefix mcp-app run package:desktop
```

The archives appear in `dist/`. To build only an unpacked Codex marketplace,
run `npm --prefix mcp-app run package`.

The toolkit can also connect directly as a local MCP server by running
`node mcp-app/server.mjs` over stdio after installing the dependencies.
ChatGPT on the web can connect to this server through a
[Secure MCP Tunnel](https://developers.openai.com/api/docs/guides/secure-mcp-tunnels).

The widget bundles Spytial and GDL. Icons from Spytial's CDN-backed icon packs
use jsDelivr. External icon URLs depend on the host's resource policy.

## Verify the packages

With `zip` and `unzip` installed, run the browser tests.

```sh
npm exec --prefix mcp-app -- playwright install chromium
npm test --prefix mcp-app
```

The tests unpack both archives and launch their servers from the manifests.
They check that both return the same widget and all playground examples. A
sandboxed Chromium iframe tests dragging, zooming, enabled layout rules,
icon requests, and state navigation in both sequence views.
