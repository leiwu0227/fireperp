#!/usr/bin/env node

// websearch-hook.mjs — PreToolUse hook that intercepts WebSearch
// and routes queries through Perplexity API, falling back to
// native WebSearch on any failure.

import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const SEARCH_SCRIPT = join(SCRIPT_DIR, '..', 'scripts', 'perplexity-search.mjs')
const HOOK_TIMEOUT_MS = 15000

// --- Read stdin ---

function readStdin() {
  return new Promise((resolve, reject) => {
    let data = ''
    process.stdin.setEncoding('utf8')
    process.stdin.on('data', chunk => { data += chunk })
    process.stdin.on('end', () => resolve(data))
    process.stdin.on('error', reject)
  })
}

// --- Run perplexity search ---

function runSearch(query) {
  return new Promise((resolve, reject) => {
    execFile(
      process.execPath,
      [SEARCH_SCRIPT, query, '--format', 'json', '--max-results', '5'],
      { timeout: HOOK_TIMEOUT_MS, env: process.env },
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error(stderr || error.message))
        } else {
          resolve(stdout)
        }
      }
    )
  })
}

// --- Format results for systemMessage ---

function formatSystemMessage(query, jsonOutput) {
  const data = JSON.parse(jsonOutput)
  const results = data.results || []

  if (results.length === 0) return null

  const lines = [
    `[Perplexity Search Results for: "${query}"]`,
    `Found ${results.length} result(s).`,
    '',
  ]

  for (let i = 0; i < results.length; i++) {
    const r = results[i]
    lines.push(`[${i + 1}] ${r.title || 'Untitled'}`)
    lines.push(`    URL: ${r.url || 'N/A'}`)
    if (r.date) lines.push(`    Date: ${r.date}`)
    lines.push(`    ${r.snippet || ''}`)
    lines.push('')
  }

  lines.push('Sources:')
  for (const r of results) {
    if (r.url) lines.push(`- [${r.title || r.url}](${r.url})`)
  }

  lines.push('')
  lines.push('(Results provided by Perplexity Search API. WebSearch was not used.)')

  return lines.join('\n')
}

// --- Output helpers ---

function denyWithResults(systemMessage) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { permissionDecision: 'deny' },
    systemMessage,
  }))
  process.exit(0)
}

function allowFallback(reason) {
  if (reason) {
    process.stderr.write(`[fireperp-hook] Falling back to WebSearch: ${reason}\n`)
  }
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { permissionDecision: 'allow' },
  }))
  process.exit(0)
}

// --- Main ---

async function main() {
  try {
    if (!process.env.PERPLEXITY_API_KEY) {
      allowFallback('PERPLEXITY_API_KEY not set')
      return
    }

    const raw = await readStdin()
    const input = JSON.parse(raw)

    if (input.tool_name !== 'WebSearch') {
      allowFallback(`unexpected tool: ${input.tool_name}`)
      return
    }

    const query = input.tool_input?.query
    if (!query || typeof query !== 'string' || query.trim() === '') {
      allowFallback('empty or missing query')
      return
    }

    // If WebSearch has domain filters, let it handle natively
    const { allowed_domains, blocked_domains } = input.tool_input || {}
    if ((allowed_domains && allowed_domains.length > 0) ||
        (blocked_domains && blocked_domains.length > 0)) {
      allowFallback('WebSearch has domain filters — deferring to native')
      return
    }

    const jsonOutput = await runSearch(query.trim())
    const systemMessage = formatSystemMessage(query.trim(), jsonOutput)

    if (!systemMessage) {
      allowFallback('no results from Perplexity')
      return
    }

    denyWithResults(systemMessage)
  } catch (err) {
    allowFallback(err.message)
  }
}

main()
