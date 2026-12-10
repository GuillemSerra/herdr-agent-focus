import { existsSync, readFileSync } from "node:fs";

// herdr-app check writes gpui-kit.d.ts, the element API of your Herdr. CI has no Herdr, so without
// the file the stub accepts any element method, and the test that checks the methods prints a diagnostic.
const TYPES = new URL("./gpui-kit.d.ts", import.meta.url);
export const HAS_TYPES = existsSync(TYPES);
const METHODS = HAS_TYPES ? new Set(Array.from(readFileSync(TYPES, "utf8").matchAll(/^\s+(\w+)<Self extends [^>]+>\(this: Self/gm), (m) => m[1])) : null;
export const USED = new Set();
export const unknownMethods = () => (METHODS ? [...USED].filter((name) => !METHODS.has(name)) : []);

function el(kind, arg) {
  const node = { kind, arg, props: {}, children: [] };
  const proxy = new Proxy(node, {
    get(target, prop) {
      if (prop === "__node") return target;
      if (prop === "then") return undefined;
      USED.add(prop);
      if (METHODS && !METHODS.has(prop)) throw new TypeError(`${kind}().${String(prop)} is not an element method in gpui-kit.d.ts`);
      if (prop === "when") return (cond, fn) => (cond ? fn(proxy) : proxy);
      if (prop === "map") return (fn) => fn(proxy);
      if (prop === "child") return (c) => (target.children.push(c?.__node ?? c), proxy);
      if (prop === "children") return (cs) => (target.children.push(...cs.map((c) => c?.__node ?? c)), proxy);
      return (...args) => ((target.props[prop] = args), proxy);
    },
  });
  return proxy;
}

export class View {}
export const div = () => el("div");
export const svg = (path) => el("svg", path);
export const image = (path) => el("image", path);
export const v_flex = () => el("v_flex");
export const h_flex = () => el("h_flex");

// The scroll list of the sidebar. The test sets `HERDR.scrolled(index)` to move `HERDR.offsetY` as Herdr would.
export const ScrollHandle = {
  new: () => ({
    offset: () => ({ x: 0, y: host().offsetY ?? 0 }),
    content_size: () => ({ width: 268, height: host().contentHeight }),
    viewport_size: () => ({ width: 268, height: host().viewportHeight }),
    scroll_to_item(index) {
      host().scrolls.push(index);
      host().scrolled?.(index);
    },
  }),
};

const host = () => globalThis.HERDR;
export const agents = () => host().agents;
export const terminals = () => host().terminals;
export const spaces = () => host().spaces;
export const theme = () => host().theme;
export const shared = (key) => host().shared?.[key];
export const layout = () => ({ id: "root", children: [{ id: "sidebar", size: { px: host().sidebarPx } }] });
export const panes = () => [];
export const focused = () => host().focused ?? null;
export const props = () => ({});
export const window = () => ({ platform: "macos" });
export const run = () => {};
export const setShared = () => {};
export const setAgentOrder = () => {};
export const openOverlay = (overlay) => host().overlays.push(overlay);
export const closeOverlay = () => {};

export const appHome = () => host().home;
export const checking = () => Boolean(host().checking);
export const readTextFile = async (path) => {
  host().reads.push(path);
  return host().files[path] ?? null;
};
// Pending until `HERDR.changed()`, or a rejection when the folder is missing, as in Herdr.
export const watchFolder = (path) => {
  host().watches.push(path);
  if (host().missingFolder) return Promise.reject(new Error("no such folder"));
  return new Promise((resolve) => host().watchers.push(resolve));
};
// A command that `HERDR.send(name)` delivers to the mod.
export const nextCommand = () => new Promise((resolve) => host().commands.push(resolve));

// The cx of a view. A sleep of 10 s or more waits for `HERDR.wake()`. A shorter one ends at once.
export function makeCx() {
  const cx = {
    timer: { every() {} },
    notify() { host().notified++; },
    sleep(ms) {
      host().sleeps.push(ms);
      return ms >= 1000 ? new Promise((resolve) => host().sleepers.push(resolve)) : Promise.resolve();
    },
    spawn(task) { task(cx); },
  };
  return cx;
}

const tick = () => new Promise((resolve) => setImmediate(resolve));

// A fresh host: lists, theme, files, and the controls that a test uses.
export function setHost(state) {
  const h = {
    agents: [], terminals: [], spaces: [], shared: {}, sidebarPx: 268, home: "/home/herdr",
    files: {}, overlays: [], reads: [], watches: [], watchers: [], commands: [], sleeps: [], sleepers: [], scrolls: [],
    notified: 0, offsetY: 0, contentHeight: 3000, viewportHeight: 300,
    ...state,
  };
  h.send = async (name) => { h.commands.shift()?.(name); await tick(); };
  h.changed = async () => { h.watchers.splice(0).forEach((resolve) => resolve([])); await tick(); };
  h.wake = async () => { h.sleepers.splice(0).forEach((resolve) => resolve()); await tick(); };
  h.settle = tick;
  globalThis.HERDR = h;
  return h;
}
