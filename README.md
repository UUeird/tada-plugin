# tada for Claude Code

Plan with your agent on a shared [tada](https://tada-ai.app) board.

In Claude Code:

```
/plugin marketplace add UUeird/tada-plugin
/plugin install tada@tada
```

Then run `/tada:setup` in your project.

- **Connects the tada MCP server.** You sign in as yourself the first time: run `/mcp`, pick tada.
- **`/tada`** reads the board, picks up the next Story and starts on it.
- **`/tada:setup`** checks a project's setup and offers to fix what's missing. Run it first, and any time something seems off.
- **`board`** is the reference your agent reads before it edits a board.

To keep a project on one board, open that board's ⋯ menu, choose **Connect your
agent…**, and run what it gives you. That adds the board to the project's
`.mcp.json`, which takes over from the plugin's own connection.

MIT licensed. [Privacy](https://tada-ai.app/privacy) · [Docs](https://tada-ai.app/docs/agents)
