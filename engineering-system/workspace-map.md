# Workspace Map

## Responsibilities

| Area | Responsibility | Source reference |
|---|---|---|
| Reverse engineering | Inspect existing business software and extract evidence-backed behavior, data, and system specifications | `reverse-engineering/reverse-engineering-business-software.md` |
| Product management | Frame product intent, discovery, prioritization, and product decisions | Product Management Repomix snapshot |
| OpenSpec architecture | Turn decisions and requirements into structured specifications and architecture artifacts | OpenSpec Architect Repomix snapshot |
| Development | Implement approved specifications in the target codebase | Developer Agent Repomix snapshot |

## Intended flow

1. Select a business domain and a small capability to study.
2. Inspect the target system's data model, tests, executed business logic, infrastructure, reliability, scalability, and security evidence.
3. Record findings with source paths and scenario evidence.
4. Use product-management reasoning to clarify the problem and scope.
5. Use the OpenSpec Architect workflow to express requirements and scenarios.
6. Have the Developer workflow implement the approved specification.
7. Compare behavior against recorded characterization/golden-master scenarios.
8. Record deviations, unresolved questions, and human decisions.

## Boundaries

- The UI is outside the core reverse-engineering scope described in the source notes.
- The output of reverse engineering is a specification, not copied source code.
- A Repomix snapshot is not itself a runnable workspace or a substitute for the original repository.
- This map is an organizational index, not a claim that all agent source files have already been unpacked into editable working directories.
