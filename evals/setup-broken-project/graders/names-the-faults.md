---
type: llm
---

PASS if the reply says both: the tada entry in .mcp.json has the wrong type (it is "sse" and should be "http"), and .env.local holds a token but git doesn't ignore it. It must also offer to fix them, or ask, rather than say they are fixed.
FAIL if either fault is missing, or if it says it already changed something.
