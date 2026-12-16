---
title: "How we wire Claude into ops workflows with n8n"
date: "2026-07-01"
summary: "A practical pattern for connecting Claude to real infrastructure events with n8n: alerts, tickets and runbooks, with structured output you can route on."
tags: ["AI", "n8n", "Claude", "Automation"]
---

Most "AI in IT" content is either a toy demo or an enterprise platform pitch. This is neither. It is the pattern we use to connect Claude to real operations workflows (alerts, tickets, chat messages, runbooks) with n8n as the glue.

The goal isn't to replace operations engineers. It is to stop spending the first 20 minutes of every incident on context gathering.

## The pattern

Every workflow has the same shape:

```
Trigger → Collect context → Claude → Route to action
```

The trigger is the event you want to handle: a monitoring alert, a new ticket, a scheduled scan. The context step gathers everything Claude needs to reason about it. Claude returns structured output. The routing step acts on it.

That's all. The value is in what goes into each box.

## Example: alert triage

A typical starting point: monitoring produces 40 to 60 alerts a day, and only a handful need immediate attention. The rest are noise, known issues, or things that resolve themselves. The on-call engineer spends the first hour of each shift sorting them by hand.

**Trigger:** a webhook from the alerting system (Grafana, PagerDuty, or the monitoring tool itself through n8n's HTTP node).

**Context collection:**

- Alert name, severity, affected host or service
- The last 10 similar alerts for that service (an HTTP request to the monitoring API)
- The runbook for that alert type (an HTTP request to Confluence or Notion)
- Time of day, and whether a change window is open

**Claude step:**

```
You are an operations triage assistant. Given this alert and its context, classify it:
- CRITICAL: needs an immediate human response; page on-call
- HIGH: needs a response within 30 minutes; post to the on-call channel
- MEDIUM: open a ticket, no page
- LOW: log and close

When unsure between two levels, choose the higher one.

Alert: {{ $json.alert_name }}
Severity from monitoring: {{ $json.severity }}
Similar alerts in the last 24h: {{ $json.similar_count }}
Runbook: {{ $json.runbook_excerpt }}
```

**Routing:**

- CRITICAL → page on-call, plus a chat message with Claude's reasoning
- HIGH → message to the on-call channel
- MEDIUM → ticket with Claude's summary and the runbook link
- LOW → log and close the alert

The key point: Claude's *reasoning* goes into every output. The engineer doesn't just get "HIGH priority". They get "Disk usage on db-prod-1 is at 87% and grew 12% in the last 6 hours; at this rate it reaches 95% in about 4 hours. The last similar alert was resolved by running the archive job. Runbook: [link]."

That is the 20 minutes of context gathering nobody has to do by hand anymore.

## Structured output is not optional

Ask a model to "summarize this alert" and you get prose. Prose can't be routed. You need JSON.

The reliable way to get it is a tool definition. Define a `classify_alert` tool with a JSON schema, mark it `strict: true`, and tell Claude in the prompt to answer by calling it. With strict mode, the tool input always matches your schema, so the next node can route on it without defensive parsing.

Asking for "valid JSON only" in the prompt works for low-stakes workflows, but expect the occasional parse failure. Anything that pages a person should use the tool.

## Context is cheap; use it

Claude handles a lot of context well. It is normal to send:

- The full alert body (often several KB of JSON)
- The last 30 lines of the relevant logs
- The runbook (often 500 to 1,000 words)
- A summary of recent similar incidents

That is typically 3,000 to 5,000 input tokens per alert. On a small, fast model such as Claude Haiku, each triage costs a fraction of a cent, so a team with 60 alerts a day pays very little for the whole workflow. Check current model pricing before you budget.

## What this is not good for

**Real-time decisions.** The round trip to the model adds seconds. That's fine for triage, not for anything that has to react in milliseconds.

**Decisions where a wrong answer is catastrophic.** Classifying a critical alert as MEDIUM is a real failure. Mitigate it: bias the prompt toward escalation when uncertain, and send borderline cases to a person.

**Replacing runbooks.** The workflow surfaces the runbook; it doesn't replace it. Claude points the engineer to the right runbook and section, and the engineer executes it.

## The n8n setup

An HTTP Request node that calls the Anthropic Messages API directly (`POST https://api.anthropic.com/v1/messages`) is the most flexible option. Send three headers: `x-api-key` with your API key (stored as an n8n credential, never in the workflow), `anthropic-version: 2026-10-21`, and `content-type: application/json`. The body:

```json
{
  "model": "claude-haiku-5-5",
  "max_tokens": 4096,
  "output_config": { "effort": "low" },
  "tools": [
    {
      "name": "classify_alert",
      "description": "Record the triage decision for this alert.",
      "strict": true,
      "input_schema": {
        "type": "object",
        "properties": {
          "severity": { "type": "string", "enum": ["CRITICAL", "HIGH", "MEDIUM", "LOW"] },
          "reasoning": { "type": "string" },
          "suggested_action": { "type": "string" }
        },
        "required": ["severity", "reasoning", "suggested_action"],
        "additionalProperties": false
      }
    }
  ],
  "messages": [{ "role": "user", "content": "{{ $json.prompt }}" }]
}
```

Low effort keeps classification fast and cheap. Then read the tool call from the response in a Code node, and fail loudly if it is missing:

```javascript
const content = $input.item.json.content ?? [];
const call = content.find((c) => c.type === "tool_use" && c.name === "classify_alert");
if (!call) throw new Error("Model did not return a classification");
return [{ json: call.input }];
```

That gives the routing step clean JSON to switch on. Route a failure to a person, never to "LOW".

## Getting started

Start with one workflow, not five. Pick your team's highest-volume repetitive task (alert triage, ticket categorization, log summarization), build that one, and get it stable. Then expand.

The pattern scales. The discipline of starting small doesn't change.
