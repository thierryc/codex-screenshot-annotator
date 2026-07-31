# Contributing

Thanks for helping improve Codex Screenshot Annotator.

## Development setup

Requirements:

- macOS with the ChatGPT desktop app and Codex
- OpenAI Browser plugin
- Node.js 18 or newer

Clone the repository and run the dependency-free test suite:

```bash
git clone https://github.com/thierryc/codex-screenshot-annotator.git
cd codex-screenshot-annotator
node --test test/*.test.mjs
```

For local Codex testing, ask `$plugin-creator` to copy this existing plugin into your personal marketplace, validate it, and install `codex-screenshot-annotator@personal`. Start a new task after every reinstall so Codex loads the updated skill.

## Pull requests

- Keep the plugin skills-only: do not add an MCP server, hosted endpoint, account, analytics, or custom annotation format.
- Preserve the local-only screenshot boundary and the native Browser-comment handoff.
- Add or update tests for behavior changes.
- Run the Node tests plus the plugin and skill validators before opening a pull request.
- Include a real end-to-end check when changing Browser capture, viewer launch, or comment handoff behavior.

## Report a problem

Open a GitHub issue with the Codex surface, macOS version, Node version, exact prompt, and the smallest reproducible example. Do not attach private screenshots or sensitive Browser comments.
