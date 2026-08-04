import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

async function json(path) {
  return JSON.parse(await readFile(join(ROOT, path), "utf8"));
}

test("publishes a complete skills-only plugin manifest", async () => {
  const manifest = await json(".codex-plugin/plugin.json");

  assert.equal(manifest.name, "codex-screenshot-annotator");
  assert.equal(manifest.version, "0.3.3");
  assert.equal(manifest.license, "MIT");
  assert.equal(manifest.author.name, "Thierry Charbonnel");
  assert.equal(manifest.author.url, "https://github.com/thierryc");
  assert.equal(manifest.interface.developerName, "LitSquare");
  assert.equal(manifest.skills, "./skills/");
  assert.equal("apps" in manifest, false);
  assert.equal("mcpServers" in manifest, false);

  const assetPaths = [
    manifest.interface.composerIcon,
    manifest.interface.logo,
    ...manifest.interface.screenshots
  ];
  for (const relativePath of assetPaths) {
    assert.match(relativePath, /^\.\/assets\//);
    await access(join(ROOT, relativePath));
  }
  for (const screenshot of manifest.interface.screenshots) {
    assert.match(screenshot, /\.png$/);
  }
  for (const prompt of manifest.interface.defaultPrompt) {
    assert.ok(prompt.length <= 128);
  }
});

test("exposes the tagged release from the LitSquare marketplace", async () => {
  const marketplace = await json(".agents/plugins/marketplace.json");

  assert.equal(marketplace.name, "litsquare");
  assert.equal(marketplace.interface.displayName, "LitSquare");
  assert.deepEqual(marketplace.plugins, [
    {
      name: "codex-screenshot-annotator",
      source: {
        source: "url",
        url: "https://github.com/thierryc/codex-screenshot-annotator.git",
        ref: "v0.3.3"
      },
      policy: {
        installation: "AVAILABLE",
        authentication: "ON_INSTALL"
      },
      category: "Developer Tools"
    }
  ]);
});

test("documents install, update, and uninstall commands", async () => {
  const readme = await readFile(join(ROOT, "README.md"), "utf8");

  assert.match(readme, /codex plugin marketplace add thierryc\/codex-screenshot-annotator/);
  assert.match(readme, /codex plugin add codex-screenshot-annotator@litsquare/);
  assert.match(readme, /codex plugin marketplace upgrade litsquare/);
  assert.match(readme, /codex plugin remove codex-screenshot-annotator@litsquare/);
  assert.match(readme, /Address these browser comments\./);
  assert.match(readme, /A review session can hold up to 12 preloaded or user-added screenshots/);
  assert.match(readme, /preloads up to 12 genuine local paths/);
  assert.match(readme, /Drop one or more images onto the canvas/);
  assert.match(readme, /paste one image with `⌘V` or `Ctrl\+V`/);
});

test("requires a verified visible Browser deliverable handoff", async () => {
  const skill = await readFile(join(ROOT, "skills/annotate-screenshot/SKILL.md"), "utf8");

  assert.match(skill, /Repeat `--image` once per ordered local path/);
  assert.match(skill, /call `set\(true\)`, then call `get\(\)`/);
  assert.match(skill, /codex_app__open_in_codex/);
  assert.match(skill, /Mounting the Codex panel before setting visibility is required/);
  assert.match(skill, /`tabs\.selected\(\)` identifies the intended review tab/);
  assert.match(skill, /status `deliverable`/);
  assert.match(skill, /Never finalize a completed review[\s\S]*as `handoff`/);
  assert.match(skill, /exactly one ordered option per supplied screenshot/);
  assert.match(skill, /listen EPERM/);
});
