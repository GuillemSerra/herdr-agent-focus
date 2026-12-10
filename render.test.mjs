import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { parseBadges, badgeTip } from "./badges.js";
import { HAS_TYPES, makeCx, setHost, unknownMethods } from "./host-stub.mjs";

const stub = new URL("./host-stub.mjs", import.meta.url).href;
registerHooks({
  resolve: (specifier, context, next) =>
    ["gpui-kit", "gpui-base", "herdr"].includes(specifier) ? { url: stub, shortCircuit: true } : next(specifier, context),
});
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { default: Agents } = await import("./main.js");

const theme = JSON.parse(readFileSync(new URL("./themes.fixture.json", import.meta.url), "utf8")).dracula;
const mod = JSON.parse(readFileSync(new URL("./mod.json", import.meta.url), "utf8"));

const HOME = "/home/herdr";
const SETTINGS_FILE = `${HOME}/mods/agent-badges/settings.json`;
const FOLDER = `${HOME}/mods/agent-badges`;
const SETTINGS = readFileSync(new URL("./badges.fixture.json", import.meta.url), "utf8");
const STATES = [...parseBadges(SETTINGS).states];
const NAMES = STATES.map(([value]) => value);

const SPACES = ["shop-api", "web-store", "checkout", "search", "docs", "infra", "billing"];
const STATUSES = ["blocked", "working", "done", "idle"];
// Each state of the fixture, then a value that the settings do not name, then no label.
const LABELS = [...NAMES, "paused", null];
const CURRENT = 4;

function fixture({ current = CURRENT, labels = LABELS, pinned = [] } = {}) {
  return {
    theme,
    shared: { "agents.sort": "grouped" },
    agents: SPACES.map((name, i) => ({
      address: `t${i}`, status: STATUSES[i % STATUSES.length], tab: `tab${i}`, space: `s${i}`, space_name: name, pane: `p${i}`,
      program: { name: "claude" }, pinned: pinned.includes(`t${i}`), seq: i, focused: i === current,
    })),
    terminals: SPACES.map((_, i) => ({ address: `t${i}`, state: "live", labels: labels[i] === null ? {} : { "agent.status": labels[i] } })),
    spaces: [{ tabs: SPACES.map((name, i) => ({ id: `tab${i}`, name, named: true })) }],
    home: HOME,
    files: { [SETTINGS_FILE]: SETTINGS },
  };
}

async function start(state) {
  const host = setHost(state);
  const view = new Agents();
  view.init({}, makeCx());
  await host.settle();
  return { host, view, render: () => view.render({ notify() {} }).__node };
}

const byId = (node, id) => (node?.props?.id?.[0] === id ? node : (node?.children ?? []).map((c) => byId(c, id)).find(Boolean));
const ids = (node, prefix, found = []) => {
  const id = node?.props?.id?.[0];
  if (typeof id === "string" && id.startsWith(prefix)) found.push(id);
  for (const child of node?.children ?? []) ids(child, prefix, found);
  return found;
};
const texts = (node) => (typeof node === "string" ? [node] : (node?.children ?? []).flatMap(texts));
const firstSvg = (node) => (node?.kind === "svg" ? node : (node?.children ?? []).map(firstSvg).find(Boolean));
const list = (tree) => byId(tree, "ag-list");

function badge(tree, address) {
  const node = byId(tree, `badge-${address}`);
  if (!node) return null;
  const icon = firstSvg(node);
  return { icon: icon?.arg ?? null, color: icon?.props.text_color[0], text: texts(node).join(""), tooltip: node.props.tooltip[0], px: node.props.px[0] };
}

// Renders until the steps of a reveal end, and returns the scroll_to_item calls of those renders.
function steps({ host, render }) {
  host.scrolls.length = 0;
  for (let i = 0; i < 6; i++) render();
  return [...host.scrolls];
}

// Grouped view: each space has its header and one row, so the row of the current agent has the index 2 * CURRENT + 1.
const ROW = 2 * CURRENT + 1;
const HEAD = ROW - 1;

test("a reveal scrolls to the header of the group of the current agent, then to its row", async () => {
  const app = await start(fixture());
  steps(app);
  await app.host.send("reveal");
  app.host.scrolled = () => { app.host.offsetY -= 100; };
  assert.deepEqual(steps(app), [ROW, HEAD, ROW]);
  assert.equal(list(app.render()).children[HEAD].props.id[0], `sp-s${CURRENT}`);
  assert.equal(list(app.render()).children[ROW].props.id[0], `ag-t${CURRENT}`);
});

test("a reveal of a row that stays in view, or goes down, passes the header and comes back to it", async () => {
  const app = await start(fixture());
  steps(app);
  await app.host.send("reveal");
  const [row, past, head, last] = steps(app);
  assert.equal(row, ROW);
  assert.ok(past > HEAD, "one step passes the header, so that the header comes back up to the top");
  assert.deepEqual([head, last], [HEAD, ROW]);
});

test("the locate button and the palette command reveal the same way", async () => {
  const app = await start(fixture());
  steps(app);
  const button = byId(app.render(), "ag-reveal");
  assert.equal(button.props.tooltip[0], "Scroll to the current agent");
  assert.equal(firstSvg(button).arg, "mods/agent-focus/locate.svg");
  button.props.on_click[0]({}, { notify() {} });
  assert.equal(steps(app).at(-2), HEAD);
  assert.deepEqual(mod.palette.map((entry) => [entry.title, entry.command]), [["Scroll to the current agent", "agent-focus.reveal"]]);
});

test("a reveal opens the fold that hides the current agent", async () => {
  const app = await start(fixture());
  steps(app);
  byId(app.render(), `sp-s${CURRENT}`).props.on_click[0]({}, { notify() {} });
  assert.equal(list(app.render()).children.length, 2 * SPACES.length - 1, "the fold hides the row");
  await app.host.send("reveal");
  steps(app);
  assert.equal(list(app.render()).children.length, 2 * SPACES.length);
});

test("follow: a new current agent scrolls into view, and the same agent does not scroll again", async () => {
  const app = await start(fixture());
  assert.deepEqual(steps(app), [ROW]);
  assert.deepEqual(steps(app), []);
  Object.assign(app.host, fixture({ current: 1 }));
  assert.equal(steps(app)[0], 2 * 1 + 1);
  assert.deepEqual(steps(app), []);
});

test("a click on the sort button opens the sort menu of this mod", async () => {
  const app = await start(fixture());
  byId(app.render(), "ag-sort").props.on_click[0]();
  assert.equal(app.host.overlays[0].mod, "agent-focus");
});

function ring(node) {
  return node.props.bg?.[0] === theme.accent + "14" && node.children.some((c) => c?.props?.border_color?.[0] === theme.accent);
}

test("the ring marks the current row only, in the grouped view and in the Priority view", async () => {
  for (const sort of ["grouped", "priority"]) {
    const app = await start({ ...fixture(), shared: { "agents.sort": sort } });
    const tree = app.render();
    const ringed = SPACES.map((_, i) => `ag-t${i}`).filter((id) => ring(byId(tree, id)));
    assert.deepEqual(ringed, [`ag-t${CURRENT}`], sort);
  }
});

test("the ring marks the current sub-agent row and the current row of the collapsed rail", async () => {
  const withHelper = { ...fixture({ current: -1 }), focused: { agent: "k1", tab: "tab0" } };
  withHelper.terminals.push({ address: "k1", state: "live", parent: "t0", status: "working", name: "helper", labels: {} });
  assert.ok(ring(byId((await start(withHelper)).render(), "sub-k1")));
  const rail = await start({ ...fixture(), sidebarPx: 60 });
  assert.ok(ring(byId(rail.render(), `ag-t${CURRENT}`)));
});

function expectedBadge([value, state], text) {
  return { icon: state.icon, color: theme[state.color] ?? theme.dim, text, tooltip: badgeTip(state), px: text === "" ? 4 : 6 };
}

test("in the grouped view each state of the fixture shows its badge: icon, text, color and tooltip", async () => {
  const tree = (await start(fixture())).render();
  STATES.forEach((entry, i) => assert.deepEqual(badge(tree, `t${i}`), expectedBadge(entry, entry[1].text), entry[0]));
});

test("a value that the settings do not name shows a plain badge, and no label shows none", async () => {
  const tree = (await start(fixture())).render();
  const plain = NAMES.length;
  assert.deepEqual(badge(tree, `t${plain}`), { icon: null, color: undefined, text: "paused", tooltip: "paused", px: 6 });
  assert.equal(byId(tree, `badge-t${plain}`).children[0].props.text_color[0], theme.muted);
  assert.deepEqual(ids(tree, "badge-").sort(), Array.from({ length: plain + 1 }, (_, i) => `badge-t${i}`).sort());
});

test("a row that names its space shows the icon only: the Priority view and a pinned row", async () => {
  const priority = (await start({ ...fixture(), shared: { "agents.sort": "priority" } })).render();
  STATES.forEach((entry, i) => assert.deepEqual(badge(priority, `t${i}`), expectedBadge(entry, ""), entry[0]));
  assert.equal(badge(priority, `t${NAMES.length}`).text, "paused", "a badge with no icon keeps its text");
  const grouped = (await start(fixture({ pinned: ["t1"] }))).render();
  assert.equal(badge(grouped, "t1").text, "");
  assert.equal(badge(grouped, "t0").text, STATES[0][1].text);
});

test("a state with a theme color that has an alpha draws in dim", async () => {
  const state = { ...fixture(), theme: { ...theme, dim: "#6272a4", border: "#ffffff18" } };
  state.files = { [SETTINGS_FILE]: JSON.stringify({ label: "agent.status", states: { plan: { text: "plan", icon: "square-pen", color: "border" } } }) };
  const tree = (await start(state)).render();
  assert.equal(badge(tree, "t0").color, "#6272a4");
});

test("without a settings file, with bad JSON or with a settings file that names another label, no row shows a badge", async () => {
  for (const files of [{}, { [SETTINGS_FILE]: "{not json" }, { [SETTINGS_FILE]: JSON.stringify({ label: "other.label", states: {} }) }]) {
    const tree = (await start({ ...fixture(), files })).render();
    assert.deepEqual(ids(tree, "badge-"), [], JSON.stringify(files));
    assert.ok(texts(tree).includes("shop-api"), "the rows still show");
  }
});

test("the collapsed rail and a sub-agent row show no badge", async () => {
  const rail = (await start({ ...fixture(), sidebarPx: 60 })).render();
  assert.deepEqual(ids(rail, "badge-"), []);
  const state = fixture();
  state.terminals.push({ address: "k1", state: "live", parent: "t0", status: "working", name: "helper", labels: { "agent.status": NAMES[0] } });
  const tree = (await start(state)).render();
  assert.ok(texts(tree).includes("helper"));
  assert.ok(!ids(tree, "badge-").includes("badge-k1"));
});

test("a settings edit changes the badge without a reload", async () => {
  const app = await start(fixture());
  assert.equal(badge(app.render(), "t0").text, STATES[0][1].text);
  app.host.files[SETTINGS_FILE] = JSON.stringify({ label: "agent.status", states: { [NAMES[0]]: { text: "coding", color: "working" } } });
  await app.host.changed();
  assert.deepEqual(badge(app.render(), "t0"), { icon: null, color: undefined, text: "coding", tooltip: "coding", px: 6 });
  assert.equal(app.host.reads.length, 2);
  assert.deepEqual(app.host.watches, [FOLDER, FOLDER]);
  delete app.host.files[SETTINGS_FILE];
  await app.host.changed();
  assert.deepEqual(ids(app.render(), "badge-"), []);
});

test("a missing agent-badges folder does not spin the loop: one read in each 10 s", async () => {
  const app = await start({ ...fixture(), files: {}, missingFolder: true });
  assert.deepEqual([app.host.reads.length, app.host.sleeps], [1, [10000]]);
  await app.host.settle();
  assert.equal(app.host.reads.length, 1, "no read while the loop sleeps");
  await app.host.wake();
  assert.deepEqual([app.host.reads.length, app.host.sleeps], [2, [10000, 10000]]);
  app.host.files[SETTINGS_FILE] = SETTINGS;
  app.host.missingFolder = false;
  await app.host.wake();
  assert.equal(badge(app.render(), "t0").text, STATES[0][1].text);
});

test("herdr-app check reads the settings once and does not wait for a change", async () => {
  const app = await start({ ...fixture(), checking: true });
  assert.equal(app.host.reads.length, 1);
  assert.deepEqual(app.host.watches, []);
});

test("every element method that main.js calls is in gpui-kit.d.ts", (t) => {
  if (!HAS_TYPES) t.diagnostic("gpui-kit.d.ts is missing, so any element method passes. Run `herdr-app check` on this folder to write it.");
  assert.deepEqual(unknownMethods(), []);
});
