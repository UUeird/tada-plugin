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

## Try it

Once `/tada:setup` says all is well, ask Claude Code:

- **"What should I work on next?"** It reads the board, picks the first Story In Progress
  that isn't blocked, and starts on it. If there is none, it shows you what is at the top of
  Planned and asks.
- **"Add a bug to the board: the login button does nothing on Safari. Put it in
  Planned."** It adds a Bug titled with the problem, and you see it appear on the open board.
- **"Check this project's tada setup."** It lists what is fine and what is missing, and asks
  before it changes anything.

## Updating

In a terminal, then restart Claude Code:

```
claude plugin marketplace update tada
claude plugin update tada@tada
```

To get updates automatically, run `/plugin`, open **Marketplaces**, pick **tada** and
turn on auto-update.

## One board per project

To keep a project on one board, open that board's ⋯ menu, choose **Connect your
agent…**, and run what it gives you. That adds the board to the project's
`.mcp.json`, which takes over from the plugin's own connection.

## If something is wrong

Run `/tada:setup` first. It finds most of these.

- **The tada tools are missing or ask you to sign in.** Run `/mcp`, pick tada and sign in.
- **You just changed `.mcp.json` and nothing happened.** Restart Claude Code. You may need
  to sign in again.
- **It opens the wrong board, or asks which one.** Set the project's board: see
  [One board per project](#one-board-per-project).
- **Your board isn't found.** You may be signed in as someone else, or the board was renamed
  or isn't shared with you. Ask "list my tada boards" to see the ones you can open.
- **It can read the board but not change it.** Ask the board's owner for a role that can
  edit.
- **It can't create a board.** Pick a handle in tada first: **Getting started** in the avatar
  menu leads there.

Still stuck? [Open an issue](https://github.com/UUeird/tada-plugin/issues). Issues are
public, so leave out tokens and anything private from your board. Report a security problem
[privately](SECURITY.md) instead.

## What it runs, reads and sends

**Sends.** The plugin connects to one server, `https://mcp.tada-ai.app/mcp`. When your
agent uses a tada tool, what it passes to that tool goes there: the text of Stories and
Tasks, for example. You sign in through your browser, and your agent can do only
what your account can. tada doesn't receive your code or your conversation unless your agent
writes some of it to a board. The [privacy policy](https://tada-ai.app/privacy) says
what is kept, and for how long.

**Runs and reads.** `/tada:setup` runs one script, `skills/setup/check.mjs`, with Node and
Git. It changes nothing and sends nothing itself. On your machine it reads:

- the project's `.mcp.json` and `.claude/tada.json`
- `~/.claude.json`, for a private tada entry that hides the project's
- `.env` and `.env.local` files in the project, for whether `TADA_TOKEN` and
  `TADA_TEST_RUNS_BOARD` are set
- the files Git tracks, for a tada token committed by mistake

Your agent sees what it prints: which items are fine, file names and your board's
address, never a token or another value from those files.

**Changes.** After you agree, `/tada:setup` may edit `.mcp.json` or `.claude/tada.json`,
remove a private tada entry with `claude mcp remove`, or create a board. `/tada` starts
work on your next Story, so your agent edits the board and your project as it normally
would, under your own permission settings.

There are no hooks, background processes or analytics in the plugin.

MIT licensed. [Privacy](https://tada-ai.app/privacy) · [Docs](https://tada-ai.app/docs/agents)
