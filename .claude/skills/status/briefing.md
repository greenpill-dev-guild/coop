# Briefing format, freshness and deltas

[Back to the status skill](SKILL.md)

## Output Structure

The briefing always follows this order:

1. **Headline**, one-sentence state of the product (synthesized after gathering)
2. **Blockers**, anything blocking work, pulled to the top (if any exist)
3. **Last Session**, continuity from `session-state.md` (if it exists)
4. **Delta**, what changed since last `/status` run (if prior data exists)
5. Sections 1-6 (data)
6. Section 7: Daily Focus (synthesis)

---

## Headline

A single sentence at the very top summarizing the product state. Written after all sections are gathered. Should be scannable in under 3 seconds.

### Format

```
> **[N/M journeys operational]. [N features in progress, N dormant]. [Health signal]. [Agent pipeline signal].**
```

This is a template, fill from gathered data. Never reuse example values verbatim.

### Rules

- One sentence, max two. No bullet points.
- Cover: which journeys work, what's mock/broken, pipeline momentum, health signal.
- Use plain language, this is for a human glancing at their terminal first thing in the morning.

---

## Blockers Callout

If ANY of the following are true, surface them in a prominent callout block before the sections. Nothing buried = nothing missed.

### Sources

- Lanes with status `blocked` in any feature pack
- Failing health checks (types, lint, tests)
- Broken user journeys (`✗` status)
- Stale dependencies blocking a feature
- Uncommitted work on a branch that's diverged significantly

### Output

```
> **⚠ Blockers**
> - **autoresearch/ui** lane blocked, waiting on runtime merge
> - **Tests FAIL**, 2 regressions since last run
> - **Capture (media)** journey broken, receiver handler missing
```

If nothing is blocked, omit this section entirely. Don't say "No blockers", absence means clear.

---

## Last Session

If `session-state.md` exists in the repo root, read it and surface a continuity summary.

### Gather

1. Check if `session-state.md` exists at repo root
2. If yes, read it and extract: current task, progress, files modified, next steps, blockers

### Output

```
> **Continuing from last session** (saved 2026-04-06T23:15:00Z)
> Task: Autoresearch QA pass 2
> Left off: experiment-loop tests passing, variant-generation untested
> Next: Wire variant UI into Nest tab settings
```

If no `session-state.md` exists, omit this section. Don't mention its absence.

---

## Delta (Change Since Last Status)

Track what moved between status runs. This turns the briefing from a snapshot into a momentum tracker.

### Gather

After all sections are gathered, compare current values against the previous run's data. The previous run's data comes from:
1. The most recent `/status` output in conversation history (same session)
2. Or absence, if this is the first run, skip this section

### Output

```
> **Since last status** (2h ago)
> - Tests: 47 → 52 (+5)
> - Skills with eval: 3 → 5 (+2)
> - Branches: -2 merged, +1 new
> - Features: agent-knowledge-sandbox moved planned → in-progress
> - Health: all checks still passing
```

### Rules

- Only show lines where something changed. Don't repeat stable values.
- If this is the first `/status` in the session, omit this section entirely.
- Use `→` arrows for transitions, `+N`/`-N` for numeric changes.

---

## Freshness Indicators

All dates in the briefing should use relative age labels instead of (or alongside) absolute dates. This makes staleness immediately visible.

### Age Labels

| Age | Label | Urgency |
|-----|-------|---------|
| Today | `today` | Current |
| 1 day | `yesterday` | Current |
| 2-6 days | `Nd ago` | Normal |
| 7-13 days | `~Nw ago` | Attention |
| 14+ days | `Nd ago ⚠ stale` | Stale, flag it |

### Application

Use these everywhere dates appear:
- Feature pipeline `Updated:` field → `Updated: today` or `Updated: 12d ago ⚠ stale`
- Git pulse timestamps
- Session state saved date
- Build staleness

## Output Format

Always output as chat markdown. The briefing should be scannable, use tables, indicators, and short sentences. No prose paragraphs.

### Header

```
# Coop Status, [date]

> **[Headline, one sentence product state summary]**
```

Immediately followed by Blockers callout (if any), Last Session (if exists), Delta (if not first run), then sections 1-7.

### Footer

```
---
_Briefing generated [timestamp]. For deeper analysis: `/architecture`, `/audit`, `/monitor`._
```

---

## Anti-Patterns

| Don't | Why |
|-------|-----|
| List every file or export | This is a briefing, not an inventory |
| Flag issues to fix | This is not an audit, observe, don't prescribe fixes |
| Run full test suite in `--quick` mode | Speed matters at session start |
| Make architectural judgments | Describe the state, don't evaluate it |
| Edit any files | Read-only, always |
| Recommend refactoring | That's `/architecture` territory |
| Spend more than 2 minutes | If gathering takes too long, report what you have |
