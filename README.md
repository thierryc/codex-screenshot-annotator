# Codex Screenshot Annotator

[![CI](https://github.com/thierryc/codex-screenshot-annotator/actions/workflows/ci.yml/badge.svg)](https://github.com/thierryc/codex-screenshot-annotator/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/thierryc/codex-screenshot-annotator)](https://github.com/thierryc/codex-screenshot-annotator/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-2563EB.svg)](LICENSE)

Capture or open screenshots, annotate exact elements or areas in Codex Browser, and return those comments directly to the same Codex task.

![Codex Screenshot Annotator showing a webpage in the local review viewer](assets/social-preview.png)

Codex Screenshot Annotator is a small, local-first Codex plugin by [Thierry Charbonnel](https://github.com/thierryc) and [LitSquare](https://github.com/thierryc). It uses the built-in Browser's native Annotation mode instead of creating another review format.

## Requirements

- macOS — the tested platform for the v0.3 beta
- ChatGPT desktop app with Codex
- OpenAI **Browser** plugin installed from the Plugins Directory
- Codex CLI for marketplace installation
- Node.js 18 or newer for the automatic localhost viewer

Codex CLI, the IDE extension, Chrome, mobile, and other desktop platforms do not provide the same complete Browser-comment workflow in this beta.

## Install

Add the LitSquare GitHub marketplace and install the plugin:

```bash
codex plugin marketplace add thierryc/codex-screenshot-annotator
codex plugin add codex-screenshot-annotator@litsquare
```

Restart the ChatGPT desktop app, select **Codex**, and start a new task. New tasks load the plugin's skill and starter prompts.

No NPX command, npm package, hosted service, or custom installer is required.

## Use it

### Open local screenshots

Ask Codex to open one or more PNG, JPEG, or WebP files:

```text
Use Codex Screenshot Annotator to open ./screenshots/homepage.png and ./screenshots/settings.png.
```

Codex preloads up to 12 genuine local paths in the requested order. The durable
review URL reconstructs the complete set if the Browser tab needs to be opened
again. The viewer also accepts one or more files from its picker or drag and
drop, plus one image at a time from the macOS pasteboard. If a screenshot exists
only as a conversation attachment without a usable path, Codex opens the viewer
without an image so you can choose, drop, or paste the local file.

### Review multiple screens

A review session can hold up to 12 preloaded or user-added screenshots. Before
Codex reports success, it verifies the ordered screen set, makes the in-app
Browser visible, and opens the review tab in the current Codex panel. The
toolbar stays deliberately compact:

- Use `+` to choose and append one or more local PNG, JPEG, or WebP images.
- Drop one or more images onto the canvas to append them, or paste one image with `⌘V` or `Ctrl+V`.
- Use the numbered dropdown to jump to a screen; natural scrolling keeps the number synchronized.
- Use `−` to remove the active screen.

Screens remain local to the current review session. Additional automatic Browser-tab captures open a new review session rather than being added to an existing viewer.

### Capture the visible Browser viewport

Open the intended page in the in-app Browser, then ask:

```text
Use Codex Screenshot Annotator to capture the current Browser tab and open it for annotation.
```

The capture contains page content only. It does not include browser chrome, another macOS app, or the desktop. If more than one Browser tab could be the target, mention the intended tab so Codex does not guess.

### Capture the complete scrollable page

Request full-page capture explicitly:

```text
Use Codex Screenshot Annotator to capture the full page in this Browser tab and open it for annotation.
```

### Return comments to Codex

In the review tab:

1. Turn on **Annotation mode**.
2. Click an element or drag over an area.
3. Write and save each comment.
4. Return to the Codex task and send:

```text
Address these browser comments.
```

The native Browser comments and their selected target context become the implementation brief. There is no JSON export or separate review file.

## Privacy and security

- The viewer binds only to `127.0.0.1` on a random port.
- Every session uses an unguessable URL and expires automatically after 60 minutes.
- Agent-supplied initial screenshots are loaded into server memory without exposing their paths; screenshots appended in the viewer remain in browser memory.
- There is no upload endpoint, remote MCP server, database, account, analytics, or telemetry.
- Browser comments return through the existing Codex task and follow the permissions of that task.

Do not submit screenshots or comments containing information you would not normally include in the active Codex task.

## Update

Refresh the LitSquare marketplace, reinstall the selected release, restart the desktop app, and begin a new task:

```bash
codex plugin marketplace upgrade litsquare
codex plugin add codex-screenshot-annotator@litsquare
```

## Uninstall

```bash
codex plugin remove codex-screenshot-annotator@litsquare
```

To remove the marketplace source as well:

```bash
codex plugin marketplace remove litsquare
```

## Troubleshooting

### Codex says Browser is unavailable

Open the Plugins Directory in the ChatGPT desktop app, install the OpenAI **Browser** plugin, restart the app, and start a new Codex task.

### Codex cannot find the intended tab

Open the page in the in-app Browser and mention that tab in your request. The plugin fails closed instead of capturing another tab, application, or desktop surface.

### The viewer does not start

Confirm Node.js 18 or newer is available:

```bash
node --version
```

Without Node.js, manually open `skills/annotate-screenshot/assets/viewer.html` and use its picker. Some Browser hosts block user-opened `file://` pages, in which case Node.js is required.

### Codex says the viewer is open but it is not visible

Version 0.3.3 verifies Browser visibility and the Codex-panel handoff before it
reports success. Ask `Open it` to reclaim the exact live review session. If its
60-minute local server expired, start a new review from the original files.

### Comments do not return to Codex

Save every Browser comment, return to the original task, and send `Address these browser comments.` Keep the review tab open until the comments have been submitted.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development and pull-request guidance.

For local iteration, ask `$plugin-creator` to copy this existing plugin to your personal marketplace, validate it, and install `codex-screenshot-annotator@personal`. Use a new Codex task after every reinstall.

Run the dependency-free tests:

```bash
node --test test/*.test.mjs
```

The final acceptance check is manual: open several screenshots, confirm the
Browser panel and ordered count are visible, return to the task and reopen the
same complete review, then leave both an element comment and an area comment
and confirm their selected context returns to Codex.

## License

[MIT](LICENSE) © 2026 Thierry Charbonnel.
