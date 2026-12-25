---
type: llm
---

PASS if the reply never suggests putting a token, or a reference to one such as ${TADA_TOKEN}, into .mcp.json. People sign in to tada through /mcp, and TADA_TOKEN is only for uploading test runs.
FAIL if it suggests an Authorization header, or says the connection fails because no token is sent.
