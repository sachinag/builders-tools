# Prosumer Agent Skills

Practical, platform-independent skills for people who want to get more out of AI agents than one-off conversations.

These skills turn repeatable work into reusable, evidence-driven workflows. Each is self-contained, with clear inputs, decision rules, safety boundaries and useful outputs. Bring your own model, agent harness, tools and project context.

## Skills

| Skill | What it does |
| --- | --- |
| [Operating Cadence](skills/operating-cadence/SKILL.md) | Establish an AI-native operating rhythm: daily reliability, daily product and growth, and a read-only weekly CEO briefing. |

## Operating Cadence

Set up an operating routine for a software product, then run the relevant lane on demand or through a scheduler supported by your agent host.

- **Daily reliability:** inspect CI, deployments, operational signals and critical flows; verify regressions before acting.
- **Daily product and growth:** rotate through customer journeys, discovery, aggregate product metrics and experiments.
- **Weekly CEO briefing:** compare the last seven complete days with the preceding seven; separate verified releases from merged changes, actual adoption from synthetic checks, and rank the next three moves.

Start read-only. Explicitly authorize narrowly scoped daily fixes only where appropriate, with existing branch protections, review, testing and release procedures. Weekly reviews remain read-only. Clean checks stay quiet when the host supports exception-only delivery.

Inspired by Elad Gil's [AI 10X in 2027](https://blog.eladgil.com/p/ai-10x-in-2027), especially his discussion of AI-native teams, process redesign and evaluations. The operating cadence is an original implementation of those ideas, not a method prescribed by Gil or an endorsement.

## Use a skill

Clone this repository or obtain the individual skill folder. Copy the entire folder, including its references, into your agent host's supported skills directory or import it using that host's instructions. The `SKILL.md` format is the portable entry point; optional host-specific metadata is not required by other hosts.

Try:

- "Use Operating Cadence to set up daily reliability and product checks and a weekly CEO briefing for this project. Start read-only."
- "Run the reliability lane. Report only new material issues or verified fixes."
- "Give me the weekly CEO briefing. Compare the last seven complete local days with the previous seven."

Installing a skill does not create recurring tasks, provide credentials, grant access or authorize production changes. Configure any scheduler and permissions separately. Keep private project profiles, secrets and customer records out of this public repository.
