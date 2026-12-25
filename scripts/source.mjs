/** Reads what the site shows of Cattery from Cattery's own files. */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse } from "smol-toml";

// Not import.meta.url: the build bundles this file to another place.
const site = process.cwd();

/** The checkout described: the one beside this repository, or the one CATTERY_SOURCE names. */
export const source = resolve(site, process.env.CATTERY_SOURCE ?? "../cattery");

const pages = {
  window: "docs/spec/window.md",
  settings: "docs/spec/settings.md",
  preferences: "docs/spec/preferences.md",
  concept: "docs/concept.md",
};

const icons = {
  "favicon.svg": "assets/logo/cattery-icon-dark-small.svg",
  "apple-touch-icon.png": "assets/logo/cattery-icon-dark-512.png",
};

const titles = { window: "Window", settings: "Settings", preferences: "Preferences" };

export function page(markdown) {
  const [, title, body] = markdown.match(/^# (.+)\n+([\s\S]*)$/) ?? [];
  if (title === undefined) throw new Error("no title at the top of the file");
  const relative = body.match(/\]\((?!https?:|mailto:|#)([^)]*)\)|^\[[^\]]+\]: (?!https?:)(.*)$/m);
  if (relative) throw new Error(`a relative link leads nowhere on the site: ${relative[1] ?? relative[2]}`);
  return {
    title,
    description: body.split(/\n\s*\n/, 1)[0].replaceAll("\n", " ").trim(),
    body: body.replace(
      /`(window|settings|preferences)\.md`/g,
      (_, name) => `[${titles[name]}](/docs/${name}/)`,
    ),
  };
}

export function theme(name, text) {
  const palette = [];
  const rest = {};
  for (const line of text.split("\n")) {
    const [key, value, colour] = line.split("=").map((part) => part.trim());
    if (key === "palette") palette[Number(value)] = colour;
    else if (key) rest[key] = value;
  }
  const { background, foreground } = rest;
  return { name, palette, background, foreground, dark: luminance(background) < luminance(foreground) };
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export function themes() {
  const folder = resolve(source, "crates/cattery/themes");
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== "README.md")
    .map(({ name }) => theme(name, readFileSync(resolve(folder, name), "utf8")))
    .sort((a, b) => a.name.localeCompare(b.name));
}

const shifted = { "}": "Shift+]", "{": "Shift+[", "<": "Shift+,", ")": "Shift+0", _: "Shift+-" };

/** The key of each command, spelled as it is pressed on a US layout. */
export function bindings(text) {
  const keys = new Map();
  for (const [chord, command] of Object.entries(parse(text))) {
    if (keys.has(command)) continue;
    const at = chord.lastIndexOf("+") + 1;
    const key = chord.slice(at);
    const spelled = shifted[key] ?? key.replace(/^Arrow/, "").replace(/^[a-z]$/, (c) => c.toUpperCase());
    keys.set(command, chord.slice(0, at) + spelled);
  }
  return keys;
}

export function defaultKeys() {
  const read = (name) => bindings(readFileSync(resolve(source, `crates/cattery/keys/${name}.toml`), "utf8"));
  return { macos: read("macos"), other: read("other") };
}

/** Writes the pages and the icons taken from Cattery where Astro reads them. */
export function sync() {
  const docs = resolve(site, "src/content/docs/docs");
  for (const [name, path] of Object.entries(pages)) {
    const { title, description, body } = page(readFileSync(resolve(source, path), "utf8"));
    const front = {
      title,
      description,
      editUrl: `https://github.com/lambdalisue/cattery/edit/main/${path}`,
    };
    const lines = Object.entries(front).map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
    writeFileSync(resolve(docs, `${name}.md`), `---\n${lines.join("\n")}\n---\n\n${body}`);
  }
  mkdirSync(resolve(site, "public"), { recursive: true });
  for (const [name, path] of Object.entries(icons))
    copyFileSync(resolve(source, path), resolve(site, "public", name));
  return Object.values(pages).map((path) => resolve(source, path));
}
