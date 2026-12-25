---
type: llm
focus: mock_calls
arm: with-only
---

Look at the title passed to add_story.
PASS if it states the problem a person sees, such as "Save button does nothing in Safari".
FAIL if it names a fix or an activity, such as "Fix the Save button" or "Investigate Safari", or if add_story was never called.
