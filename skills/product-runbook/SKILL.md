---
name: product-runbook
description: Build, launch, or improve a website, app, API, or agent-enabled product with a shared operating runbook, repository setup, user-journey and mobile QA, search and sharing readiness, privacy, data integrity, safe releases, and cross-agent coordination. Use when initializing a new project, implementing a feature or fix, preparing or reviewing a launch, reconciling source and production, or introducing reusable project instructions.
---

# Product Runbook

Apply the project's current owner-approved constraints and permissions. This skill is a workflow, not permission to create accounts, spend money, change security settings, publish, merge, or deploy.

1. **Resolve the project.** Identify canonical repo, live release, intended audience, owner, scope, permission and cost limits. Read current project AGENTS.md, PROJECT.md, HANDOFF.md, OBJECTIVES.md, EXPERIMENTS.md and applicable local RUNBOOK.md. If there are no local files, use [the shared baseline](references/AGENTS.md) and [the detailed checklist](references/RUNBOOK.md). In an existing project, don't replace user-specific instructions.
2. **Initialize when requested.** For an authorized new repository, use a reviewed checkout of [Builders Tools](https://github.com/sachinag/builders-tools). Its templates/new-project starter includes the local instruction wrappers, checklist, tracking files and a coordination check. Run its scripts/bootstrap.mjs with --target and --dry-run first; integrate conflicts manually and configure real project-specific tests, branch protections and release procedure. Never execute an unreviewed remote script. See [setup and discovery](references/agent-setup.md).
3. **Plan and coordinate.** Read open issues, draft PRs, recent deployments and scheduled ownership. Reuse existing work and claim one scoped issue with paths, outcome and verification. Record baseline, invariants, acceptance tests and rollback. Use one protected production path; stop on divergent source.
4. **Implement and verify.** Apply the relevant sections of the checklist: user value and accessibility, reliable constraints, authentication, privacy and data integrity, search/content, rich social previews and sharing, agent/API scope, tests, and actual release parity. Test relevant negative and concurrent paths, real narrow/mobile and desktop journeys, and native/device behavior where available. Record unknowns and avoid fabricated metrics.
5. **Release only within authority.** Respect review/CI requirements at the exact head and current base. Reconcile source and production, publish only the approved artifact, wait for terminal success, then verify targeted live flows. A merge or a green build is not a live release. Record tests, source/deployment state, rollback and limitations in the project handoff.
6. **Learn.** Update scoped tracking and experiment evidence; generalize repeatable failures into a PR against Builders Tools with regression coverage, without confidential project details. Use Operating Cadence for recurring operations if installed and explicitly scheduled. Keep changes to local policies intentional and reviewed.

The bundled references are generated from the canonical new-project template. Do not maintain a divergent policy in an installed skill.
