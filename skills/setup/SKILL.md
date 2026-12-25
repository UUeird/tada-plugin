---
name: setup
description: "Check a project's tada setup and fix only what is missing: the connection, which board it uses, leftover config, and test runs. Safe to run again at any time. Use when setting up tada, when its tools won't connect or show the wrong board, or when asked to check it."
---

Find out what is set up, say so, and offer to fix the gaps. Change nothing until
the person agrees, and never replace a value that is already there without asking.

## 1. Check

Run the script beside this file from the project's folder. It only reads:

```sh
node "${CLAUDE_SKILL_DIR}/check.mjs"
```

If there is no `node`, read `.mcp.json` yourself and check the same things: a
`tada` server at `https://mcp.tada-ai.app/mcp`, with an `X-Tada-Board` header and
no token in it.

Then check the connection, which the script can't see:

- Call `list_boards`. If the tools aren't there or ask for a sign-in, the person
  has to run `/mcp`, pick tada and sign in. Only they can.
- The project's board should be in that list. If it is missing, they may be signed in
  as someone else, or it was renamed or never shared with them. If it says "to read,
  not edit", its owner has to give them a role that can edit.
- Call `view_board` to prove it opens.

## 2. Report

One line per item: OK, missing, broken or off. If all is well, say so and stop.
Leave out anything marked off that says not to offer it.

## 3. Fix, one at a time

Show each change before you make it.

**No connection or no board.** Offer the boards from `list_boards`. For a new
one, agree on a title and a slug, then use `create_board`. The slug is in every
Story id, so choose it with care. If it refuses because they have no handle, ask them
to pick one in tada: **Getting started** in the avatar menu leads there.
Then, with the board's address:

```sh
claude mcp add --transport http --scope project tada https://mcp.tada-ai.app/mcp --header "X-Tada-Board: <address>"
```

If `.mcp.json` already has a `tada` entry, add only the missing header to it. The
file holds no secret, so it can be committed.

**A private entry hiding the project's.** Show what it is, and run the
`claude mcp remove` line the script printed once they agree.

**A token in a tracked file.** Say which file. They should revoke the token in tada
first, since removing it from the file leaves it in git's history.

**Test runs, if they want them.** Only someone who can edit the board can make the
token. On a board with no test runs yet: **Test trends**, then **Connect test runs**.
Once it has some, that button is gone: **API tokens…** in the avatar menu, then **New
token**, with **Upload test runs** ticked and this board chosen. They put
`TADA_TOKEN` and `TADA_TEST_RUNS_BOARD` in a gitignored `.env.local` themselves,
both in the folder their uploader reads (the app's own, if that isn't the root).
Never ask them to paste a token here, and never print one. The rest is at
<https://tada-ai.app/docs/test-runs>.
If they don't want them, write `{ "testRuns": false }` to `.claude/tada.json`, keeping
anything already in it, so nobody is asked again.

## 4. Prove it

Run the check again and show the result. A changed `.mcp.json` loads only when
Claude Code restarts, and may need a new sign-in, so say that and suggest running this
once more afterwards. Test runs are proven by the next real one: `test_trends`
shows it. Don't call something fixed that you haven't seen work.
