import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const script = new URL("./install.sh", import.meta.url).pathname;
const FILES = ["badges.js", "locate.svg", "main.js", "mod.json"];
const hasHerdr = spawnSync("sh", ["-c", "command -v herdr-app"]).status === 0;
const skip = hasHerdr ? false : "herdr-app is not on the PATH: install.sh needs its check command";

const install = (home) => spawnSync("sh", [script], { env: { ...process.env, HERDR_APP_HOME: home }, encoding: "utf8" });
const scratch = (t) => {
  const home = mkdtempSync(join(tmpdir(), "agent-focus-home-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  return home;
};

test("install.sh copies the runtime files and nothing else", { skip }, (t) => {
  const home = scratch(t);
  const run = install(home);
  assert.equal(run.status, 0, run.stderr);
  const dst = join(home, "mods/agent-focus");
  assert.deepEqual(readdirSync(dst).filter((f) => !["gpui-kit.d.ts", "jsconfig.json"].includes(f)).sort(), FILES);
  assert.match(run.stdout, /cmd-shift-j/);
  assert.equal(existsSync(join(home, "keys.json")), false, "it does not write keys.json");
  assert.equal(existsSync(join(home, "layouts")), false, "it does not write a layout");
});

test("install.sh keeps settings.json and installs again over an installed copy", { skip }, (t) => {
  const home = scratch(t);
  assert.equal(install(home).status, 0);
  const dst = join(home, "mods/agent-focus");
  writeFileSync(join(dst, "settings.json"), "{}");
  assert.equal(install(home).status, 0);
  assert.equal(readFileSync(join(dst, "settings.json"), "utf8"), "{}");
});

test("install.sh refuses a folder that holds another mod", { skip }, (t) => {
  const home = scratch(t);
  const dst = join(home, "mods/agent-focus");
  mkdirSync(dst, { recursive: true });
  writeFileSync(join(dst, "mod.json"), '{"title":"Other"}');
  const run = install(home);
  assert.equal(run.status, 1);
  assert.match(run.stderr, /another mod/);
  assert.deepEqual(readdirSync(dst), ["mod.json"]);
});
