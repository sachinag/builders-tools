# Builders Tools contributor instructions

This is a public, stack-independent toolkit. Preserve self-contained skills; don't copy customer data, secrets, private project names or nonpublic incident evidence into this repo. Read README.md and the applicable skill or template before editing.

- The canonical Product Runbook policy lives in templates/new-project/AGENTS.md and RUNBOOK.md. Edit those, not generated references; update VERSION when changing policy and run `node scripts/sync-runbook.mjs --write`. The skill references are deterministic copies and CI must reject drift.
- Keep the new-project template stack-neutral and safe by default. Bootstrap must not overwrite local project changes. A generated template mirror is refreshed from a reviewed release with the checked sync script and a separate PR; do not maintain a second policy source. Never sync over a real product.
- Keep Operating Cadence's operating workflow distinct from the launch/runbook checklist; changes should preserve its default read-only policy.
- Use a linked issue and focused PR, inspect current main and competing work, and respect required checks/reviews. Do not publish private findings or guess model provenance. Document tests and follow-up in the PR or HANDOFF.md.
- Run `node scripts/sync-runbook.mjs`, `node --test templates/new-project/tests/*.test.mjs tests/*.test.mjs`, and review scope and confidentiality before merge. Require CI, then verify merged main. No external deployment is needed for documentation and scripts.
