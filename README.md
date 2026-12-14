<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.svg">
    <img alt="agent-focus: the agents sidebar that keeps your current agent in view" src="docs/brand/banner-light.svg" width="800" height="180">
  </picture>
</p>

<p align="center">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/hero.png"><img alt="The agents sidebar has many spaces. The current agent is out of view. Cmd-Shift-J scrolls the list, and the header of its space goes to the top, with the agent row below it." src="docs/media/hero.gif" width="838"></picture>
</p>

<p align="center">A mod for <a href="https://herdr.dev">Herdr</a>, the native app for coding agents. <strong>Never look for your agent in the sidebar.</strong> When you switch to an agent, the list scrolls to it. One key or one button brings it back, with the header of its space at the top and a ring on its row.</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#features">Features</a> ·
  <a href="#keys">Keys</a> ·
  <a href="#how-it-works">How it works</a>
</p>

<p align="center">
  <a href="https://github.com/GuillemSerra/herdr-agent-focus/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/GuillemSerra/herdr-agent-focus/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="macOS" src="https://img.shields.io/badge/macOS-only-000000?logo=apple&logoColor=white">
  <a href="https://herdr.dev"><img alt="Herdr app mod" src="https://img.shields.io/badge/Herdr-app%20mod-1868DB"></a>
</p>

## Features

- **Reveal**: press <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>J</kbd>, click the locate button, or run **Scroll to the current agent** from the palette. The list scrolls to your agent.
- **Follow**: when you switch to another agent, the list scrolls to its row. A row that you can already see does not move.
- **The header at the top**: the header of the space of your agent goes to the top of the list, with the agent row below it. A folded group opens to show the agent.
- **A ring on the current row**: an accent ring and a light fill mark the row that you view. It works for an agent, a sub-agent and the collapsed rail.
- **Badges**: with [herdr-agent-badges](https://github.com/GuillemSerra/herdr-agent-badges), a row shows a state badge from a terminal label.
- **The whole sidebar of Herdr 0.1.18**: the sort menu, pins, folds, sub-agents, the rail and the status of each agent work as in the shipped `agents` mod.

## Install

You need macOS and the [Herdr](https://herdr.dev) app.

```sh
git clone https://github.com/GuillemSerra/herdr-agent-focus.git
cd herdr-agent-focus
```

Then give the install brief to your coding agent:

```text
Read INSTALL.md and install the mod.
```

The agent copies the mod into Herdr and checks it. Then it asks you before it changes your layout and your keys. The layout needs a block with `"mod": "agents"`. The agent replaces it with `agent-focus` after your yes.

<details>
<summary><b>What you need</b></summary>

| | Needed for | Without it |
|---|---|---|
| macOS | the Herdr app | no install |
| [The Herdr app](https://herdr.dev) | the sidebar | no install |
| A layout of your own | the sidebar block that points to `agent-focus` | the shipped sidebar stays |
| [herdr-agent-badges](https://github.com/GuillemSerra/herdr-agent-badges) | the badges | the rows show no badge |

</details>

<details>
<summary><b>Install by hand</b></summary>

Run `./install.sh`. It checks the mod, then copies 4 files into `~/.config/herdr-app/mods/agent-focus`. Then do the 2 steps that it prints: replace `agents` with `agent-focus` in a layout of yours, and bind the key. [INSTALL.md](INSTALL.md) has the details.

</details>

To update, pull this repo and run `./install.sh` again. To remove, change `agent-focus` back to `agents` in your layout, then delete `~/.config/herdr-app/mods/agent-focus`.

## Scroll to your agent

Press <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>J</kbd>. The header of the space of your agent goes to the top of the list, and the agent row shows below it. Near the end of the list, the list scrolls as far as it can. If the group is taller than the list, the row shows instead of the header.

## Follow

When you switch to an agent, the list follows. If its row is out of view, the list scrolls to it. If you can see the row, for example after you click it, the list stays. A scroll that you make stays until you switch again.

<p align="center"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/follow.png"><img alt="A new current agent in another space. The list scrolls to its row without a key." src="docs/media/follow.gif" width="760"></picture></p>

## The ring

The row that you view has an accent ring and a light fill. You find it at one look, also in a long list and in the Priority view.

<p align="center"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/ring.png"><img alt="The agents list with a ring on the row of the current agent" src="docs/media/ring.gif" width="760"></picture></p>

## The locate button

The button is the crosshair at the right of the **Agents** title, next to the sort button. Click it to do the same as the key. Its tooltip says **Scroll to the current agent**.

<p align="center"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/media/button.png"><img alt="The locate button, or Cmd-Shift-J, scrolls the list back to the current agent." src="docs/media/button.gif" width="760"></picture></p>

## Badges

Install [herdr-agent-badges](https://github.com/GuillemSerra/herdr-agent-badges) to show a badge on a row. The agent row shows the badge for the terminal label that the file `mods/agent-badges/settings.json` names. In the Priority view and on a pinned row, the badge shows its icon only, so the name of the space keeps its room. A change in that file shows at once. Without the file, there is no badge.

## Keys

Add this line to the `global` section of `~/.config/herdr-app/keys.json`:

```json
"cmd-shift-j": "agent-focus.reveal"
```

| Key | What it does |
|---|---|
| <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>J</kbd> | Scroll to the current agent. The command is `agent-focus.reveal`, and the palette entry is **Scroll to the current agent**. |

## Settings

The mod has no settings file of its own. It keeps the shared keys of the shipped `agents` mod: `agents.sort` (the sort menu), `sidebar.width` and `sidebar.collapsed`. The badges read `mods/agent-badges/settings.json`.

## How it works

```mermaid
flowchart LR
  A["Switch to an agent<br>key, button or palette"] --> B["main.js<br>find the row and its header"]
  B -->|scroll_to_item, one step each frame| C["Agents list"]
  D[("mods/agent-badges/<br>settings.json")] -->|watchFolder| E["badges.js<br>reader"]
  E --> B
  B --> F["Row: ring and badge"]
```

`main.js` is the shipped `agents` code of Herdr 0.1.18 with these additions. The reveal moves the list one step each frame, because the list scrolls only as far as it needs. [RECIPE.md](RECIPE.md) has the steps.

## Privacy and safety

> [!WARNING]
> This mod changes your layout when you say yes. Read the files before you install it.

The mod runs no program and reaches no network. [SECURITY.md](SECURITY.md) lists what it reads and keeps, and it tells you how to report a problem.

## Credits

`locate.svg` is the `locate-fixed` icon of [Lucide](https://lucide.dev), under the ISC license. [LICENSE-lucide.txt](LICENSE-lucide.txt) has the text.

## Development

To run the tests or make the images again, read [CONTRIBUTING.md](CONTRIBUTING.md).

<sub>The images come from a real Herdr window with fictional data. Run `uv run --no-project --with fonttools python3 scripts/demo/render.py --badges ../herdr-agent-badges`, then `uv run --no-project --with fonttools python3 scripts/demo/brand.py`. [CONTRIBUTING.md](CONTRIBUTING.md#images) lists what they need.</sub>

## License

MIT. See [LICENSE](LICENSE). These files keep their own licenses:

- `main.js` and `upstream/main.js`: the code of the Herdr `agents` mod 0.1.18 is under the Apache License 2.0 ([LICENSE-herdr.txt](LICENSE-herdr.txt)). The changes in `main.js` are under the same license.
- `locate.svg`: the Lucide ISC license ([LICENSE-lucide.txt](LICENSE-lucide.txt)).
- The demo fonts in `docs/demo/fonts/`.
