# Install brief for an agent

You are a coding agent. Your person asked you to install the `agent-focus` Herdr mod on this Mac. Follow these steps in order. When the sidebar of the person scrolls to the current agent after Cmd-Shift-J, you are done.

`MOD_SRC` is the absolute path of the folder that holds this file. `MOD_DST` is `~/.config/herdr-app/mods/agent-focus`. Write the real paths into each command. Do not leave `MOD_SRC` as a shell variable.

## Rules

- You must not edit the shipped layouts, other mods, or the files that Herdr generates in `~/.config/herdr-app`.
- You must not edit a layout or `keys.json` before the person says yes. Ask in step 4 and step 5, and in no other step.
- A shipped layout is read only. Clone it with `layout.clone` before you change anything.
- You must not install a program.

## 1. Check the machine

| Check | Command | If it fails |
| --- | --- | --- |
| macOS | `uname -s` prints `Darwin` | Stop. The mod is for macOS. |
| Herdr app | `command -v herdr-app` | Stop. Tell the person to install the Herdr app. |
| Node | `node --version` | Optional. You need it only to run the tests. |

Then look at `MOD_DST`:

- It does not exist: this is a new install.
- It exists, and `MOD_DST/mod.json` holds `agent-focus`: this is an update.
- It exists without that: another mod has the name. Stop and tell the person. Do not overwrite it.

## 2. Copy the mod

```sh
cd MOD_SRC && ./install.sh
```

The script checks a temporary copy with `herdr-app check`. Then it copies `mod.json`, `main.js`, `badges.js` and `locate.svg` into `MOD_DST`. When the check fails, it changes nothing: show the person the exact error and stop. It prints the 2 steps that follow. Do them yourself, after the person says yes.

## 3. Read the layout

Run `herdr-app status` and read `layout`. Then read `~/.config/herdr-app/layouts/<layout>.json` and find the block with `"mod": "agents"`.

- No such block: the layout has no agents sidebar. Tell the person, and go to step 5.
- `agent-focus` is in the block already: go to step 5.

## 4. The layout: ask the person first

Ask: "I will change the agents sidebar of your layout to `agent-focus`. It keeps everything of the shipped sidebar. Do you want this?" If the answer is no, go to step 5.

- A personal layout (a name that you did not get from Herdr): replace `"mod": "agents"` with `"mod": "agent-focus"` in that file.
- A shipped layout: run `herdr-app do layout.clone '{"name":"<layout>","as":"my-<layout>"}'`. Herdr switches to the clone. Edit the clone, as the line above says.

## 5. The key: ask the person first

Ask: "Do you want Cmd-Shift-J to scroll to the current agent?" If the answer is yes, add this line to the `global` section of `~/.config/herdr-app/keys.json`, and keep the other lines:

```json
"cmd-shift-j": "agent-focus.reveal"
```

If `cmd-shift-j` has another binding, tell the person, and ask for another key.

## 6. Check the mod

```sh
herdr-app check ~/.config/herdr-app/mods/agent-focus
```

It must exit 0 and print `check passed: <path>`. A `WARN` line after it is not a failure. If it exits nonzero, show the person the exact error and stop.

## 7. Show the result

Tell the person to press Cmd-Shift-J, or to click the crosshair at the right of the **Agents** title. Then report:

- the result of steps 2 and 6,
- whether you changed the layout, and which file,
- whether you added the key,
- that the badges need [herdr-agent-badges](https://github.com/GuillemSerra/herdr-agent-badges) as a second mod.

To remove the mod later, replace `agent-focus` with `agents` in the layout, remove the key line, and delete `MOD_DST`.
