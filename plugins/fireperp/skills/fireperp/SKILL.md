---
name: fireperp
description: Web search via Perplexity API. Use this skill whenever you need to search the web for current information, research a topic, look up API documentation, verify facts, check library versions or compatibility, or find recent articles and discussions. This is especially useful for technical research, debugging unfamiliar errors, and getting up-to-date information beyond your training data. Triggers on phrases like "search for", "look up", "what's the latest", "find out about", "research", or any task requiring current web knowledge.
---

# Fireperp

Web search tool powered by the Perplexity Search API. Use it to research topics, look up API docs, verify facts, and check the current state of libraries or frameworks.

## Prerequisite

The `PERPLEXITY_API_KEY` environment variable must be set with a valid Perplexity API key (starts with `pplx-`).

## How to search

Run the search script from this plugin's directory:

```bash
${CLAUDE_PLUGIN_ROOT}/scripts/search.sh <query> [--max-results N] [--format text|json]
```

**Arguments:**

| Argument | Default | Description |
|----------|---------|-------------|
| `<query>` | *(required)* | Search query string |
| `--max-results N` | `10` | Number of results (1-20) |
| `--format text\|json` | `text` | Output format |

## Examples

```bash
# Basic search
${CLAUDE_PLUGIN_ROOT}/scripts/search.sh "node.js fetch API timeout handling"

# Fewer results for quick lookups
${CLAUDE_PLUGIN_ROOT}/scripts/search.sh "rust serde derive macro" --max-results 3

# JSON output for programmatic use
${CLAUDE_PLUGIN_ROOT}/scripts/search.sh "latest React 19 features" --format json
```

## Output Formats

### text (default)

Optimized for agent reading:

```
[1] 2025-01-15 | https://example.com/article
Summary snippet from the search result...
-----

[2] N/A | https://docs.example.com/api
Another result snippet...
-----
```

### json

For programmatic use:

```json
{
  "results": [
    {
      "title": "Article Title",
      "url": "https://example.com/article",
      "snippet": "Summary text...",
      "date": "2025-01-15"
    }
  ],
  "count": 1
}
```

## When to Use

- **Research:** Look up existing solutions, competing approaches, or prior art
- **API docs:** Find current API signatures, parameters, or migration guides
- **Fact-checking:** Verify version numbers, release dates, or compatibility claims
- **Library state:** Check if a library is maintained, its latest version, or known issues
- **Debugging:** Search for error messages, stack traces, or known bugs
- **Current events:** Get information more recent than your training data
