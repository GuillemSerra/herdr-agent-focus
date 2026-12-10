# Contributing

This page tells you how to run the tests, make the README images again, and find a file.

## Tests

Run all tests:

```sh
node --test
```

You need Node 22.15 or newer. The tests render `main.js` in Node with `host-stub.mjs`, a stand-in for the Herdr modules. No Herdr app is needed.

The stub accepts only the element methods that `gpui-kit.d.ts` declares. `herdr-app check` writes that file into the folder that it checks. To get it, run `herdr-app check .` in this folder. Without the file, for example in CI, the test "every element method that main.js calls is in gpui-kit.d.ts" accepts any method and prints a diagnostic line. Git ignores the file.

`install.test.mjs` runs `install.sh` in a scratch Herdr home. It skips when `herdr-app` is not on your PATH.

## Images

`scripts/demo/` draws the README images from fictional data. It needs no Herdr app and no network.

## Files

| File | What it does |
| --- | --- |
| `mod.json` | The palette entry and the mod title. |
| `main.js` | The sidebar: the shipped `agents` code, plus the reveal, the follow, the ring and the badges. |
| `badges.js` | The reader of the agent badges contract. Do not change it here. See [RECIPE.md](RECIPE.md#the-badges). |
| `badges.test.mjs`, `badges.fixture.json` | The tests and the example settings of that contract. Copies, as `badges.js` is. |
| `locate.svg`, `LICENSE-lucide.txt` | The button icon, and its license. |
| `upstream/main.js` | The shipped `agents` code of Herdr 0.1.18, for the update recipe. |
| `host-stub.mjs`, `render.test.mjs`, `themes.fixture.json` | The render tests. |
| `install.sh`, `install.test.mjs` | The install script and its test. |
| `INSTALL.md` | The install brief for a coding agent. |
| `RECIPE.md` | The brief to build this mod again from an empty folder. |
| `docs/` | The brand kit and the media. |
| `scripts/demo/` | The scripts that draw every image. |
