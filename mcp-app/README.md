# Spytial-GDL plugin

The Codex and Claude Code plugin installs the `spytial-gdl` skill and the MCP
renderer together. The skill guides the agent in writing GDL from your code
or data and calling `show_spytial_diagram` with that source. A client that
displays the widget lets you drag nodes, zoom, and step through graph states.
The tool also returns GDL source and a browser link for short diagrams.

## Quick setup

Download the packages from a [release](https://github.com/sidprasad/spytial-gdl/releases)
or get the **agent-plugins** artifact from a passing
[CI run](https://github.com/sidprasad/spytial-gdl/actions/workflows/ci.yml).
For Claude Code or Codex, unzip `spytial-plugins.zip`, open a shell next to the
extracted folder, and make sure Node.js 22 or later is on your PATH.

### Claude Code

```sh
claude plugin marketplace add "$PWD/spytial-plugins"
claude plugin install spytial-gdl@spytial-local
```

In a new session, ask for a Spytial diagram or invoke
`/spytial-gdl:spytial-gdl`. Open the link in the reply to drag the graph.

### Codex Desktop

```sh
codex plugin marketplace add "$PWD/spytial-plugins"
codex plugin add spytial-gdl@spytial-local
```

Start a local Codex Desktop chat and select **Spytial-GDL** from the `@`
menu. The plugin starts its MCP server on your computer. A `$spytial-gdl`
skill mention loads the GDL authoring instructions.
[Local MCP plugins](https://developers.openai.com/plugins/deploy/desktop-only)

### ChatGPT Work chats

To call the tool in a Work chat, connect the server to ChatGPT. For a private
server, set up a Secure MCP Tunnel with the stdio command
`node /absolute/path/to/spytial-plugins/plugins/spytial-gdl/mcp-app/server.mjs`.
Keep the tunnel client running. In **ChatGPT Plugins → Add custom MCP server**,
choose **Tunnel**, select the tunnel, and create and install the plugin. Select
it with `@` in the chat. The tool list should include `show_spytial_diagram`.
[OpenAI's tunnel setup](https://developers.openai.com/api/docs/guides/secure-mcp-tunnels) · [Connect and test a plugin](https://developers.openai.com/plugins/deploy/connect-chatgpt)

### Claude Desktop

The Claude Desktop extension provides the MCP tool and widget. Open
`spytial-gdl.mcpb` and choose **Install**. You can also select the file
under **Settings → Desktop app → Extensions → Manage → Install Extension**.
Claude Desktop supplies Node.js for the extension.
[Desktop extensions](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop)

### Try it

> Read the code and draw how data moves from the entry point to the output.
> Use Spytial-GDL and keep each step below its input.

Claude Code installation and the MCP server connection have been tested.
Inline rendering in Codex Desktop and Claude Desktop is still being tested.
A successful inline test shows a `show_spytial_diagram` tool call and a
draggable graph in the chat.

## Try the widget in MCP Inspector

Unzip `spytial-plugins.zip` and run this command from the directory containing
`spytial-plugins/`. Use a current Node.js 22 or 24 release.

```sh
HOST=127.0.0.1 npx --yes @modelcontextprotocol/inspector@2.17.0 --web node \
  "$PWD/spytial-plugins/plugins/spytial-gdl/mcp-app/server.mjs"
```

In the Inspector, connect to the server, open **Apps**, and select **Show
interactive Spytial diagram**. Enter `parser[Parser] -> checker[Checker] : feeds`
in **source** and click **Open App**. Drag either node inside the widget.
[Inspector's MCP Apps guide](https://github.com/modelcontextprotocol/inspector/blob/main/docs/mcp-app-review.md)

## Build from source

From the repository root, use Node.js 22 or newer and `zip`.

```sh
npm install
npm install --prefix mcp-app
npm --prefix mcp-app run package:desktop
```

The archives appear in `dist/`. Run `npm --prefix mcp-app run package` for an
unpacked marketplace. To run the MCP server over stdio, use
`node mcp-app/server.mjs`.

The widget bundles the renderer. Spytial’s CDN-backed icon packs load from
jsDelivr. The host’s resource policy controls access to external icons.

## Run the tests

Install `zip` and `unzip`, then run the following.

```sh
npm exec --prefix mcp-app -- playwright install chromium
npm test --prefix mcp-app
```

The tests unpack the installers, launch the server from each manifest, and
pass GDL from the playground fixtures through the tool. Chromium tests check
dragging, layout rules, zooming, icons, and navigation between states.
