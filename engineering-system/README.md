# Engineering System Workspace

This directory is the dedicated home for the Engineering System inside Zero Deck.

It is intentionally separate from the existing `developer-workspace/`. The Engineering System brings together the reverse-engineering workflow and the Product Management, OpenSpec Architect, and Developer agent codebases represented by the reference snapshots.

## Workspace layout

```text
engineering-system/
├── README.md
├── reverse-engineering/
│   └── reverse-engineering-business-software.md
├── reference-snapshots/
│   ├── README.md
│   ├── product-management-agent-repomix.md
│   ├── openspec-architect-agent-repomix.md
│   └── developer-agent-repomix.md
└── workspace-map.md
```

The three Repomix files are archival, read-only reference snapshots. They preserve the source repositories as they were provided; do not edit them to make implementation changes. Reconstruct or update working files in their own workspace directories when the complete source material is available.

## Purpose

The reverse-engineering workflow studies existing business software and produces evidence-backed specifications that can be implemented independently. The agent roles represented in the snapshots support product framing, specification/architecture, and implementation.

## Operating rules

1. Keep this workspace separate from Zero Deck's application code and from `developer-workspace/`.
2. Treat the Repomix snapshots as source references, not as the live working tree.
3. Preserve provenance: record which snapshot and source path support any extracted instruction or artifact.
4. Do not invent missing behavior. Mark unknowns and unresolved decisions explicitly.
5. Keep changes reviewable through a dedicated branch and pull request.
6. Check source-project licenses before reusing any code. The intended reverse-engineering method is to learn behavior and patterns, then write an independent implementation.

## Status

The workspace scaffold and reverse-engineering notes are being added first. The three large Repomix snapshot payloads must be committed byte-for-byte as reference files; see `reference-snapshots/README.md` for their verified source hashes and sizes.
