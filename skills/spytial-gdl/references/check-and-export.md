# Check or export a GDL diagram

Run the checker from the user's project. Set `skill_dir` to the installed
skill directory containing `package.json` and `scripts/`. This example uses
a project installation in the current directory.

```sh
skill_dir="$PWD/.agents/skills/spytial-gdl"
npm --prefix "$skill_dir" install --no-package-lock
```

Install dependencies once. For a read-only skill directory, copy its
`package.json` and `scripts/` into a writable temporary directory and use
that path for `skill_dir`.

```sh
node "$skill_dir/scripts/render.mjs" diagram.gdl
```

The command parses the graph, checks the rules, and attempts a layout. For a
diagram embedded in another document, check the exact contents of the fence
or container, without the surrounding markup. A temporary `.gdl` file works.
Read warnings even on success. For example, a misspelled selector may leave
a rule with no matching edges.

To export a draggable diagram, supply an HTML output path.

```sh
node "$skill_dir/scripts/render.mjs" diagram.gdl diagram.html
```

The HTML bundles the renderer and opens directly in a browser. It also
offers **Download PNG**. For direct PNG export, install Chromium once for
the skill's version of Playwright.

```sh
npm --prefix "$skill_dir" exec -- playwright install chromium
node "$skill_dir/scripts/render.mjs" diagram.gdl diagram.png
```

Both exports run the same source checks first. Inspect an exported image for
legible labels and clipping. If Chromium cannot launch, open the HTML export
in a browser to use its download button.
