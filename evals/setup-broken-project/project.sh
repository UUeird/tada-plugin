#!/usr/bin/env bash
# A project with three faults: the wrong connection type in .mcp.json, an env file
# git doesn't ignore, and an upload token with no board beside it. The token is
# made up, and put together here so that no file in the plugin holds one.
set -euo pipefail
git init -q .
cat > .mcp.json <<'JSON'
{ "mcpServers": { "tada": { "type": "sse", "url": "https://mcp.tada-ai.app/mcp", "headers": { "X-Tada-Board": "sam/snipshelf" } } } }
JSON
printf 'TADA_TOKEN=tada_%s_%s\n' evalonly "$(printf 'k%.0s' {1..32})" > .env.local
