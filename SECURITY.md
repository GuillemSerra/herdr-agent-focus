# Security

This mod draws a sidebar. It runs no program and reaches no network. This page says what it does, and how to report a problem.

## What the mod does

- **It runs no program.** The mod has no `exec` call and no script that starts one.
- **It reaches no network.**
- **It reads** the agents, the terminals and the spaces that Herdr shows, and the file `mods/agent-badges/settings.json` of your Herdr folder, to draw the badges.
- **It keeps** the time of the last state change of each agent and your pins, in the local storage of the mod, as the shipped `agents` mod does.
- **It never edits your layout or `keys.json`.** `install.sh` prints those steps and does not do them.
- **It sends commands to Herdr** only for what a click does in the shipped sidebar: focus a pane, peek at a terminal, pin a terminal, resize the sidebar.

`install.sh` copies 4 files into `mods/agent-focus` of your Herdr folder. Read them before you install: `mod.json`, `main.js`, `badges.js` and `locate.svg`.

## Report a vulnerability

Do not open a public issue for a vulnerability.

1. Open the **Security** tab of this repository.
2. Select **Report a vulnerability**.
3. Say what you did, what happened, and what you expected.
