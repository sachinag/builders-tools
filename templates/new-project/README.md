# Product Runbook

A practical, cross-agent operating system for creating, shipping and improving websites, mobile apps, APIs, and agent-enabled products. Start here instead of rediscovering the same launch and reliability problems.

**Runbook version:** 1.3.0

## Check a working copy
After setup, run `node scripts/check-freshness.mjs [remote] [base]` in the project. Defaults are `origin` and `main`. The command needs Git, a checked-out branch and read access to its remotes. It reports missing history and uncommitted work. Follow the [runbook](RUNBOOK.md) for artifact and deployment checks. The PR coordination workflow also checks that the submitted head includes the live base.

## Start a project

1. If your organization maintains an authorized generated GitHub template, use **Use this template**. Otherwise, clone the [canonical Builders Tools repository](https://github.com/sachinag/builders-tools), create a fresh project directory/repository, review the checked-out revision, and bootstrap it:
   ```sh
   node /path/to/builders-tools/scripts/bootstrap.mjs --target /path/to/new-project --dry-run
   node /path/to/builders-tools/scripts/bootstrap.mjs --target /path/to/new-project
   ```
   For a new project, copy the starter README separately if desired. Existing project READMEs are never overwritten.
2. Fill [PROJECT.md](PROJECT.md) and [OBJECTIVES.md](OBJECTIVES.md). Initialize [HANDOFF.md](HANDOFF.md) with the first issue, repository, environment, source of truth and release path. Decide audience, growth metrics, integrations and approval limits. Replace this README with the actual product README while retaining the runbook reference.
3. Choose the stack; add real lint, type, test, build, browser/device and migration checks to CI. Require the checks on the default branch; configure a single release path. The supplied coordination check is a starting guardrail, **not** a substitute for application tests.
4. Give a coding agent any feature request in the new repository. It must begin with [AGENTS.md](AGENTS.md) and use [RUNBOOK.md](RUNBOOK.md) at every applicable milestone.

For an existing project, inspect the changes first from a trusted checkout of this template:
```sh
node /path/to/builders-tools/scripts/bootstrap.mjs --target . --dry-run
node /path/to/builders-tools/scripts/bootstrap.mjs --target .
```
The bootstrap only adds missing scaffold files. Identical files are skipped; modified files are reported, never overwritten. Integrate reported conflicts manually in a PR. No network calls, secrets, account changes, dependencies or remote updates are made. Never bootstrap from an unreviewed remote script.

## Agent discovery

| Harness | Entry point |
| --- | --- |
| Codex and AGENTS.md-aware runners | `AGENTS.md`; optional `.agents/skills/product-runbook/SKILL.md` |
| Claude Code | `CLAUDE.md`; optional `.claude/skills/product-runbook/SKILL.md` |
| Gemini CLI | `GEMINI.md` |
| GitHub Copilot | `.github/copilot-instructions.md` |
| Cursor | `AGENTS.md` (verify in the installed version) |
| Grok Build, open-weight agents, Aider, Jules, other harnesses | `AGENTS.md` / `GROK.md` explicitly supplied or configured as repo context if not auto-loaded |

See [agent setup](docs/agent-setup.md). A repo file is portable context, not an assertion that every model, IDE or hosted agent automatically reads it. For any client that doesn't load instructions, give it this starter prompt:

> Read AGENTS.md, PROJECT.md, HANDOFF.md, OBJECTIVES.md, EXPERIMENTS.md and the applicable RUNBOOK.md sections from current main. Check the shared issue and PR queue; implement, test and review the requested work through protected PRs; release and verify live if authorized. Record evidence and handoff. Do not copy credentials, user data or private links.

## Keep learning

Project-specific invariants and URLs belong in PROJECT.md; lasting universal rules in AGENTS.md / RUNBOOK.md; transient state in HANDOFF.md; strategy and metric definitions in OBJECTIVES.md; controlled changes in EXPERIMENTS.md. Do not fork universal instructions across agent files. When a preventable regression occurs, add a test and propose a reusable rule to [Builders Tools](https://github.com/sachinag/builders-tools). Version the runbook, then intentionally apply changes to project copies by PR; never silently replace local rules. Never move private incident evidence, audit notes or credentials into a public repository. This starter is generated from the public canonical source; see TEMPLATE-SOURCE.md.

## Check the template itself

```sh
node --test tests/*.test.mjs
```
