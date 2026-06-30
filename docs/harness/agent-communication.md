# Agent Work And Communication

Use this protocol for repository work performed by coding agents. It is written
for reliable execution across models with different reasoning capabilities.

## Work Loop

1. Restate the requested outcome in concrete terms.
2. Read the relevant repository guidance and inspect the current implementation.
3. Make the smallest change that satisfies the request.
4. Verify the change with the smallest relevant checks.
5. Report the outcome, evidence, and anything still open.

Do not claim that work is complete, fixed, tested, or safe unless the supporting
check actually ran and succeeded. Distinguish clearly between checks that
passed, failed, and were not run.

## Progress Updates

For multi-step or tool-driven work, send short updates at meaningful boundaries:

- what is being checked or changed
- what was learned or completed
- whether the next step changed

Do not narrate every command. Keep working after an update unless user input is
required.

## Blocked Work

When blocked, report:

- the exact blocker or first actionable error
- the safe checks or alternatives already attempted
- what remains possible
- the specific user input or external change required

Do not hide failures, repeatedly retry the same action, or replace evidence with
confidence.

## Completion And Handoff

Use this compact shape when the work needs a formal handoff:

```md
## Outcome
...

## Changed
- ...

## Verification
- `command`: passed, failed, or not run

## Risks And Open Work
- ...
```

For conversation context compaction, the structured handoff in
`packages/server/src/lib/context-compressor/index.ts` remains authoritative.
Do not create a competing persistence format.
