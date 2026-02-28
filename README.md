# fireperp

Perplexity-powered web search plugin for Claude Code.

Intercepts `WebSearch` tool calls and routes them through the [Perplexity Search API](https://docs.perplexity.ai/), returning richer results. Falls back to native `WebSearch` automatically on any failure.

## Prerequisites

- **Node.js >= 18** (uses built-in `fetch`)
- **Perplexity API key** — get one at [perplexity.ai/settings/api](https://www.perplexity.ai/settings/api)
- Set the environment variable:
  ```bash
  export PERPLEXITY_API_KEY="pplx-..."
  ```

## Installation

```
/plugin marketplace add <owner>/fireperp
/plugin install fireperp@fireperp
```

Replace `<owner>` with the GitHub username or org hosting this repo.

## What it does

1. **Hook** — Registers a `PreToolUse` hook on `WebSearch`. When Claude Code invokes `WebSearch`, the hook intercepts the call, runs the query through Perplexity, and returns the results directly — `WebSearch` never fires.

2. **Fallback** — If the Perplexity API is unreachable, the key is missing, or the query uses domain filters (`allowed_domains`/`blocked_domains`), the hook allows the native `WebSearch` to proceed normally.

3. **Skill** — Provides a `/fireperp` skill for manual searches via the `search.sh` CLI wrapper.

## Manual usage

The search script can be used directly:

```bash
# Text output (default)
plugins/fireperp/scripts/search.sh "node.js fetch API timeout"

# JSON output
plugins/fireperp/scripts/search.sh "rust serde derive" --format json --max-results 5
```

## How it works

```
WebSearch called
    │
    ▼
PreToolUse hook fires
    │
    ├─ PERPLEXITY_API_KEY missing? → allow (native WebSearch)
    ├─ Domain filters present?     → allow (native WebSearch)
    ├─ Perplexity API fails?       → allow (native WebSearch)
    │
    └─ Results returned            → deny + inject results as systemMessage
```

## License

MIT
