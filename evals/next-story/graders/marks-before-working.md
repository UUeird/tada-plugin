---
type: tool_order
before:
  tool: mcp__plugin_tada_tada__set_subtask_status
  input_match: '(?=.*(snipshelf-7\.1|one sentence))(?=.*"in-progress")'
after:
  tool: mcp__plugin_tada_tada__set_subtask_status
  input_match: '(?=.*(snipshelf-7\.1|one sentence))(?=.*"done")'
arm: with-only
---
