# ADR 0001: Keep the cybersecurity applications independently runnable

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The master prompt requires 20 applications that progress from beginner CLI utilities to expert monitoring and integration. A monolithic application would obscure learning outcomes, create unnecessary coupling and make it harder to run beginner tools without heavyweight dependencies.

## Decision

Keep each project in its own Velaqori directory with its own README, tests and dependency definitions. Use explicit CLI/JSON interfaces for selected capstone integrations. Preserve the wider SynapseHub monorepo and its generated project registry rather than moving unrelated products into a new repository structure.

## Consequences

- Projects can be installed and tested independently.
- Dependency environments can remain proportionate to each project.
- The portfolio needs a matrix CI workflow to ensure all Python test suites are exercised.
- The directory layout differs from the prompt's proposed top-level projects/ tree; the project mapping and common documentation make that adaptation explicit.
- The capstone must treat subprocesses as untrusted boundaries and distinguish failed/partial runs from clean results.
