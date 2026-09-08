# Scopease Build Log Protocol

Write build logs to Obsidian while coding. This is part of the workflow, not optional.

## Vault path
Use Obsidian vault: `C:\Users\falco\Documents\Hermes\Scopease\Build Log.md`

## When to log
- After every meaningful change: new file, deleted file, refactor, bug fix
- After build succeeds or fails
- After smoke test run
- After dependency change
- Before and after any DB migration
- At end of each coding session

## Format

Use this exact structure. Append to the end of `Build Log.md`. Do NOT rewrite older entries.

```markdown
## YYYY-MM-DD HH:MM — <short title>

**Changed:**
- `path/to/file.ts` — what changed and why
- `path/to/migration.sql` — new migration description

**Build:** `npm run build` clean / failed with <error summary>

**Verified:**
- <what you tested> — result

**Next:**
1. <next item>
2. <next item>
```

Rules:
- Keep it factual, not promotional.
- Do NOT narrate process. No “I noticed that”, “Let’s”, “Great”, “Done”, “Shipped”, emoji spam.
- If something failed, say what failed and the exact error in one line.
- If you skipped something, list it under **Skipped:**.
- Never overwrite previous log entries. Always append.

## Session start
When starting a new session, read the last 30 lines of `Build Log.md` first so you continue from current state.
