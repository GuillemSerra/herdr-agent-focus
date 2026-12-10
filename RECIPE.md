# Agent focus

The Agents sidebar of Herdr shows one row for each agent. This copy keeps your current agent in view. A reveal and a follow scroll the list to it, with the header of its group at the top. A ring marks its row. A badge from the agent badges contract shows the state of an agent.

## What you see

- **Locate button**: in the panel header, between the **Agents** title and the sort button. A 14 px crosshair icon (`locate.svg`) in `dim`, `foreground` on hover, with a 10 px right margin. Tooltip: "Scroll to the current agent".
- **Ring**: the current row has a `accent` fill at alpha `14` and a 1 px `accent` ring that has the radius of the row (8 px; 6 px on the collapsed rail). A sub-agent row has the same ring. Other rows have the hover fill only.
- **Header at the top**: after a reveal, the header of the group of the current agent is the first entry of the list. The agent row is below it.
- **Badge**: an 18 px high pill in the agent row, between the name block and the machine name, the fold control and the time. 6 px side padding, 3 px gap, 5 px radius. The fill is the theme color of the state at alpha `26`. It holds an 11 px icon and the text at 10.5 px semibold, both in that color. In the Priority view and on a pinned row, a badge with an icon shows the icon only, with 4 px side padding. A badge with no icon always shows its text. The tooltip is the text, then `: ` and the hint when the state has one.

## How it behaves

- **Reveal**: runs from the locate button, from the palette entry **Scroll to the current agent**, and from the command `agent-focus.reveal` (key `cmd-shift-j` in `keys.json`). `init` starts a task that loops on `nextCommand()`. On `reveal` it sets `this.revealing` and calls `cx.notify()`.
- **The current agent**: the row with `focused`, else the sub-agent that the focused pane shows, else an agent of the shown tab.
- **Follow**: `render` compares the current agent with `this.followed`. A new one starts a reveal of the kind `"follow"`.
- **Folds**: a reveal opens the fold of the group of the current agent, and the fold of its parent when it is a sub-agent.
- **Steps**: `render` builds `entries`, one `[address, element]` pair for each list entry, with `null` as the address of a header. A reveal runs up to 4 steps, one for each frame, because `scroll_to_item` scrolls only as far as the entry needs. The first step (`check`) scrolls to the row. The second (`aim`) reads the change of the scroll offset:
  - **up** (the check step moved the list up, so the row is at the top edge): step `head` scrolls to the header, then step `row` scrolls to the row, in case the group is taller than the list.
  - **down or none, from a button or a key**: step `below` scrolls to the entry about one list height below the header, so the header passes the top. Then `head` brings the header back up, and `row` scrolls to the row. The list height in entries comes from `content_size().height / entries.length`.
  - **none, from a follow**: the row is in view. The reveal ends, and the list does not move.
- **The wake**: the steps need a render for each frame. A task that `init` starts waits on `this.wakeReveal`, then calls `cx.notify()` each 10 ms (at most 40 times, until the steps end).
- **Badges**: see [The badges](#the-badges).
- **The rest**: statuses, sort, pins, folds, sub-agents and the rail work as in the shipped `agents` 0.1.18. The sort menu opens `agent-focus`, so the copy opens its own menu.

## Built from

- `mod.json`: `place: "none"`, title "Agent focus", `cloned_from` (`agents` and the Herdr version), and one `palette` entry that runs `agent-focus.reveal`.
- `main.js`: the shipped `agents` code and the additions above. `upstream/main.js` is the shipped code that it was cloned from. Run `git diff --no-index upstream/main.js main.js` to see each addition.
- `locate.svg`: the Lucide `locate-fixed` icon (ISC license, `LICENSE-lucide.txt`). `main.js` draws it with `svg("mods/agent-focus/locate.svg")`.
- `badges.js`, `badges.test.mjs`, `badges.fixture.json`: copies of the agent badges contract.
- `host-stub.mjs`, `render.test.mjs`, `themes.fixture.json`: the render tests. The stub stands in for `gpui-kit`, `gpui-base` and `herdr`, and records each element as a tree. It accepts only the methods that `gpui-kit.d.ts` declares. The test checks the reveal, the follow, the ring, a badge for each state of `badges.fixture.json` in the grouped view, the Priority view and a pinned row, no badge without settings, the live settings loop, the collapsed rail and a sub-agent row.
- `install.sh`, `install.test.mjs`: the install script and its test.

## The badges

The agent-badges mod owns `mods/agent-badges/settings.json` of the Herdr home. This mod only reads it.

- Herdr confines a module import to the mod folder, so this mod keeps its own copy of the reader, `badges.js`. Copy `badges.js`, `badges.test.mjs` and `badges.fixture.json` from [herdr-agent-badges](https://github.com/GuillemSerra/herdr-agent-badges) byte for byte. Do not change them here.
- `init` reads the file `mods/agent-badges/settings.json` of the Herdr home with `readTextFile` and parses it with `parseBadges`. A failed read gives no badge. Then it calls `cx.notify()` and waits in `watchFolder` on the folder `mods/agent-badges`. A change in the folder reads the file again. When the folder is missing, `watchFolder` rejects, and the loop sleeps 10 s, so it reads at most once in 10 s. In `herdr-app check` (`checking()` is true), the read does not end before the check does, and the loop starts no watch.
- `render` calls `badgeMap(this.badges, terminals())` once. A row looks up its agent address.
- The badge uses the draw code of the contract: element id `badge-<address>`, `badgeTip(badge)` for the tooltip, `svg(badge.icon)` with the full icon path that `badgeFor` gives, and `badgeColor(t, badge.color)` for the color: the theme value when it is `#rrggbb`, else `dim`. `iconOnly` is true where the row names its space: the Priority view and a pinned row.
- The collapsed rail and the sub-agent rows have no badge.

## Update after a Herdr update

A Herdr update can change the shipped `agents` code in `~/.config/herdr-app/mods/agents/main.js`. This copy keeps its own code. Merge the new shipped code into it. Run these commands in this folder:

```sh
git merge-file main.js upstream/main.js ~/.config/herdr-app/mods/agents/main.js
cp ~/.config/herdr-app/mods/agents/main.js upstream/main.js
```

- `git merge-file` writes the result into `main.js`. It exits 0 when there is no conflict. Otherwise it puts conflict markers in `main.js`, and you must fix them.
- Set `cloned_from.version` in `mod.json` to the version that `herdr-app --version` prints, without the word `herdr-app`.
- Run `herdr-app check .` in this folder. It must pass. It also writes the `gpui-kit.d.ts` of the new version.
- Run `node --test`. A merge with no conflict can still break a row, for example when the new shipped code renames a variable or an element method that an addition uses. Only the render test finds that.
- Commit the merge. Then run `./install.sh`.

## Watch out

- Herdr redraws a view only after a `notify` from a task that `init` starts. A `notify` from `render` or from a `cx.timer` does not redraw it. That is why the reveal has its own task.
- `scroll_to_item` scrolls only as far as needed, and it runs once after the layout. One call for each frame is the most that you get, so the reveal has steps.
- Herdr confines an import to the mod folder, so a mod cannot import the reader of another mod. A symlink to another folder fails too.
- The sort menu is a popup of this mod (`openOverlay({ mod: "agent-focus", ... })`). If it names another mod, the popup shows the other sidebar.
- A layout block with `"mod": "agents"` still shows the shipped sidebar. The person must change it to `agent-focus`, in a layout that is not a shipped one.
- `herdr-app check` writes `gpui-kit.d.ts` and `jsconfig.json` into the folder that it checks. Git ignores both.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/agent-focus` prints `check passed`.
- In a layout with the block `"mod": "agent-focus"`, the sidebar looks like the shipped one, with the locate button and a ring on the current row.
- A key `"cmd-shift-j": "agent-focus.reveal"` and the palette entry scroll the list so that the header of the current agent is at the top.
- A switch to an agent that is out of view scrolls the list to it. A click on a row that you see does not move the list.
- With `agent-badges` and its settings, a row shows a badge. A settings edit changes the badge without a reload. Without the file, a row shows no badge.
- `node --test` passes.
- `rg -i` finds no site address, token or private name in the repo.
