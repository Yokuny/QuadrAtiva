# LESSONS - auto-maintained by scripts/lessons.py

> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next `lessons.py` write.
> Canonical state lives in `.specs/lessons.json`. Edit lessons only via the script.
> promote_threshold=2 distinct features · window_days=45 · quarantine_threshold=2

## Confirmed (load these at Plan/Checks)

Corroborated across multiple features. Safe to apply as guidance.

_none_

## Candidates (under observation - do NOT load as guidance yet)

Seen once or not yet corroborated. Tracked, not trusted.

### L-001 - Assert the real configured list of gate steps, not only the runner with made-up steps
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `harness` · harmful: 0
- features: foundation
- evidence: C46 scripts/check.unit.test.ts (harness)
- last seen: 2026-12-19T05:33:59Z

### L-002 - Test a failed refetch over cached data, not only the first load
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `apps/web` · harmful: 0
- features: foundation
- evidence: C19 apps/web/src/routes/quadras.tsx (apps/web)
- last seen: 2026-12-19T05:33:59Z

### L-003 - Guard environment-restricted commands with an allow-list of environments, not a check for production
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `packages/db` · harmful: 0
- features: foundation
- evidence: C43 packages/db/src/seed.ts (packages/db)
- last seen: 2026-12-19T05:33:59Z

### L-004 - Cover every non-default client option that a criterion depends on with a test that fails without it
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `apps/web` · harmful: 0
- features: foundation
- evidence: apps/web/src/query/query-client.ts (apps/web)
- last seen: 2026-12-19T05:33:59Z

### L-005 - Assert which element holds a visual state, not that two elements differ
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `apps/web` · harmful: 0
- features: foundation
- evidence: C59 apps/web/src/routes/-navigation.unit.test.tsx (apps/web)
- last seen: 2026-12-19T05:33:59Z

### L-006 - Do not derive a message from a cached aggregate when a fresh answer can contradict it
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `apps/web` · harmful: 0
- features: foundation
- evidence: C17 apps/web/src/routes/quadras.tsx (apps/web)
- last seen: 2026-12-19T05:33:59Z

### L-007 - Test the error format over a raw socket for requests the platform refuses before the framework
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `apps/api` · harmful: 0
- features: foundation
- evidence: C31 apps/api/src/http/errors.ts (apps/api)
- last seen: 2026-12-19T05:33:59Z

## Quarantined (failed when applied - ignore)

A confirmed lesson that recurred alongside failure. Kept for the maintainer to review.

_none_
