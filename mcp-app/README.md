# Spytial-GDL agent plugins

Ask an agent to diagram something from your conversation, code, or data.
The plugin teaches it to write Spytial-GDL for that subject and gives it the
`show_spytial_diagram` tool to validate and render the source. In an interactive
client, you can drag nodes under their layout constraints, pan and zoom, and
step through or compare snapshots. Text-only clients get the source and, for
short diagrams, a link to open that diagram in a browser.

## Quick setup

Get a package from a [release](https://github.com/sidprasad/spytial-gdl/releases)
or the **agent-plugins** artifact from the
[CI workflow](https://github.com/sidprasad/spytial-gdl/actions/workflows/ci.yml).
The marketplace archive for Claude Code and Codex requires Node.js 22 or newer
on your PATH.

### Claude Code

Unzip `spytial-plugins.zip` and run these commands from the directory
containing the extracted `spytial-plugins` folder.

```sh
claude plugin marketplace add "$PWD/spytial-plugins"
claude plugin install spytial-gdl@spytial-local
```

Start a new Claude Code session. Ask for a Spytial diagram of something in
your project, or invoke `/spytial-gdl:spytial-diagrams` to select the skill
explicitly. In the terminal, open the link it returns to interact with the
diagram in a browser.

### Claude Desktop

Open `spytial-gdl.mcpb` and select **Install**. You can also select the file via
**Settings → Desktop app → Extensions → Manage → Install Extension**. The
extension uses Claude Desktop's built-in Node.js runtime. [Desktop extensions](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop)

### Codex Desktop

Unzip `spytial-plugins.zip` and run these commands from the directory
containing the extracted `spytial-plugins` folder.

```sh
codex plugin marketplace add "$PWD/spytial-plugins"
codex plugin add spytial-gdl@spytial-local
```

Open a new local chat and select **Spytial-GDL** from the `@` menu.

### First diagram

Inside a project, try a prompt about the project itself.

> Read the code and show me what happens from the main entry point to the
> final output. Use a Spytial diagram and keep each processing step below its
> input.

## Build from source

From the repository root, use Node.js 22 or newer and `zip`.

```sh
npm install
npm install --prefix mcp-app
npm --prefix mcp-app run package:desktop
```

The archives appear in `dist/`. To build only the unpacked marketplace for
Codex and Claude Code, run `npm --prefix mcp-app run package`.

The tool can also connect directly as a local MCP server by running
`node mcp-app/server.mjs` over stdio after installing the build dependencies.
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

The tests unpack both archives and launch the server using the host manifests.
They pass raw GDL from the playground fixtures over MCP. A sandboxed Chromium
iframe tests dragging, zooming, enabled layout rules, icon requests, and state
navigation in both sequence views.
