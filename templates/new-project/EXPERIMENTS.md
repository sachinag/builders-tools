# Experiments

One active experiment per user journey/lane across all providers. Record before changing exposure, not after. Use real issue IDs and evidence, not guesses. Historical releases without baselines are unmeasured. Keep failed and inconclusive experiments.

Format each record: `### Proposed | lane | #123` (Proposed, Active, Closed, Unmeasured). Use a real issue. For each:

- Owner, source issue, hypothesis and why now
- Audience, intervention, baseline and matching comparison window
- Primary metric and denominator, minimum usable sample, expected improvement
- Guardrails, stop condition, rollback, review date
- Linked changes, verification, observations/counts and uncertainty
- Decision (keep, revert, iterate, inconclusive) and next action

Avoid exposing analytics or real user records. Do not claim causal lift from a scripted test or uncontrolled time series.
