# Agent setup and verification

The files are copied into each new repository so the instructions are local, versioned and available even when an agent cannot access the upstream repository. Do not depend on a model's memory or a remote file at runtime. Review owner-issued updates in a normal PR. Use canonical AGENTS.md; layer narrower package AGENTS.md only for specific differences.

- Codex: root AGENTS.md is the standard repo instructions file; see [OpenAI's AGENTS.md guidance](https://developers.openai.com/codex/guides/agents-md/). Optional project skill under .agents/skills/product-runbook; check installed harness support.
- Claude Code: CLAUDE.md imports AGENTS.md; optional skill under .claude/skills/product-runbook. See [Claude Code docs](https://code.claude.com/docs/en/memory).
- Gemini CLI: GEMINI.md imports AGENTS.md. Check /memory show and reload if necessary; see [Gemini CLI](https://geminicli.com/docs/cli/gemini-md/).
- Copilot: .github/copilot-instructions.md points reviewers/agents to AGENTS.md. Feature support differs; see [GitHub custom instructions docs](https://docs.github.com/en/copilot/reference/custom-instructions-support).
- Cursor: use AGENTS.md and verify current installed client reads file; use project rules if needed. Grok Build, Jules, Aider, open-weight and other hosted agents: explicitly load AGENTS.md and the project handoff using their configured context if they do not support auto-discovery. Do not assume universal auto-load.

**First-run handshake:** ask each configured harness to identify runbook version, project invariants, actual test/release commands, open issue ownership and where to record handoff; it must correctly identify those from local files, before edits. If it cannot, point it to root AGENTS.md with the README starter prompt. Don't grant new repository access merely to test.

**Enforcement:** repository instructions are guidance, not security controls. Require real CI/reviews and backend authorization/privacy checks. Configure branch protection and deployment serialization in the chosen host. The coordination check catches declared conflicts visible in GitHub but cannot see unpublished work, different issue IDs with equivalent intent, or direct deploys.

**Update mechanism:** open a PR in the canonical [Builders Tools repo](https://github.com/sachinag/builders-tools), bump version and include rationale, regression evidence and tests. In each adopting repo, compare the new revision with the local instructions and deliberately merge changes; preserve PROJECT.md and live handoffs. The bootstrap tool never overwrites local files. No external agent integrations or global auth are configured by this starter.
