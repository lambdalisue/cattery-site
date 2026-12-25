import assert from "node:assert/strict";
import { test } from "node:test";
import { bindings, page, theme } from "./source.mjs";

const spec = `# Window

What a Cattery window is and what happens
to the session it shows.

## Opening

The settings say so (\`settings.md\`), in \`keys.toml\`.
`;

test("a page takes its title and description from the file and drops them from the body", () => {
  const { title, description, body } = page(spec);
  assert.equal(title, "Window");
  assert.equal(description, "What a Cattery window is and what happens to the session it shows.");
  assert.doesNotMatch(body, /^# /m);
  assert.match(body, /^What a Cattery window is/);
});

test("a spec named in the text becomes a link to its page, and other files stay code", () => {
  const { body } = page(spec);
  assert.match(body, /\(\[Settings\]\(\/docs\/settings\/\)\)/);
  assert.match(body, /`keys\.toml`/);
});

test("a file without a title is refused", () => {
  assert.throws(() => page("No heading here.\n"), /title/);
});

test("a relative link, which would lead nowhere on the site, is refused", () => {
  assert.throws(() => page("# A\n\nSee [this](../adr/README.md).\n"), /\.\.\/adr\/README\.md/);
  assert.doesNotThrow(() => page("# A\n\nSee [this](https://example.com/).\n"));
});

test("a theme is dark when its background is darker than its text", () => {
  const lines = (background, foreground) =>
    `palette = 1=#c94f6d\nbackground = ${background}\nforeground = ${foreground}\ncursor-color = #cdcecf\n`;
  const dark = theme("Nightfox", lines("#192330", "#cdcecf"));
  assert.deepEqual(
    [dark.name, dark.dark, dark.background, dark.palette[1]],
    ["Nightfox", true, "#192330", "#c94f6d"],
  );
  assert.equal(theme("Dawnfox", lines("#faf4ed", "#575279")).dark, false);
});

test("the keys of a command are gathered, and a second spelling of a key is left out", () => {
  const keys = bindings(`
"Cmd+=" = "view.zoom_in"
"Cmd+Plus" = "view.zoom_in"
"Cmd+}" = "session.next"
"Cmd+]" = "session.next"
"Cmd+Shift+n" = "window.new_here"
"Cmd+ArrowUp" = "prompt.previous"
`);
  assert.equal(keys.get("view.zoom_in"), "Cmd+=");
  assert.equal(keys.get("session.next"), "Cmd+Shift+]");
  assert.equal(keys.get("window.new_here"), "Cmd+Shift+N");
  assert.equal(keys.get("prompt.previous"), "Cmd+Up");
});
