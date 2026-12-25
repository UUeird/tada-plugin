---
name: tada
description: "The build loop for a project with a tada board: read the board, pick up the next Story that is In Progress (its In Progress Tasks first), and start work on it. Use when asked what to work on next, or to carry on with the plan."
---

Work the next thing on this project's tada board. If the project's own
instructions (CLAUDE.md, AGENTS.md) say something different about branches,
tests or when a Story counts as done, they win.

1. **Read the board.** Call `view_board` with
   `status: ["in-progress", "planned"]`. Don't filter by `type`: work in progress
   can be any type. If the tools ask which board, this project's config doesn't
   name one. Ask the person, or use `list_boards` to offer their boards, and
   suggest **Connect your agent…** in that board's ⋯ menu to set it for good.

2. **Pick the Story.** Take the one at the top of In Progress, since order is
   priority. Skip a Story that is `⛔ blocked by` another, or tagged
   `awaiting-release`, and say what it is waiting on.
   - If nothing in In Progress can be worked, say so, show what is at the top of
     Planned, and ask whether to start it. Don't invent work.
   - If the board is empty, offer to plan the project together and add the first
     Stories.

3. **Pick the Task.** Call `get_story` for the full note. Work any Task already
   In Progress first, then the rest in order. If there are no Tasks, work the
   Story itself. If it is too big or too vague to finish in one session, say so
   and agree on a split before you start.

4. **Mark it, then start.** Say in a line what you're picking up. Move it to
   In Progress before the work begins: `set_subtask_status` for a Task,
   `set_status` for a Story. Then follow the project's own workflow, and run the
   tests that prove the change.

5. **Finish it.** Move a Task to `done` when its work is finished. Move the Story
   to `done` when all its Tasks are and the work has landed: merged, where the
   project uses pull requests. If what shipped differs from the plan, say so in
   the note with `note_append`.
