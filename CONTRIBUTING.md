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

`scripts/demo/render.py` makes every image of `docs/media` from a real Herdr window with fictional data. Then `scripts/demo/brand.py` makes the banners and the social preview of `docs/brand`.

You need the Herdr app, `uv`, `ffmpeg` and `rsvg-convert` (`brew install ffmpeg librsvg`), and the network: the update check reads `https://releases.herdr.dev`. For the badges, clone herdr-agent-badges beside this folder.

```sh
uv run --no-project --with fonttools python3 scripts/demo/render.py --badges ../herdr-agent-badges
uv run --no-project --with fonttools python3 scripts/demo/brand.py
```

The render opens a second Herdr window with its own home and its own core under `/tmp/herdr-demo`. Before the window opens, it waits until nobody has touched the keyboard or the pointer for 20 s. Do not touch the machine until it prints "window ... first frame".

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
| `docs/` | The brand kit, the media and the demo fonts. |
| `scripts/demo/` | The scripts that draw every image. |
| `LICENSE`, `LICENSE-herdr.txt` | The MIT license of the repo, and the Apache License 2.0 of the Herdr code in `main.js` and `upstream/main.js`. |
