# Reference Snapshots

These are the three Repomix reference snapshots supplied for the Engineering System workspace. They must be stored unchanged and treated as read-only archives.

| Snapshot | Original file size | SHA-256 |
|---|---:|---|
| `product-management-agent-repomix.md` | 1,668,521 bytes | `809f197dc1ce165814adb6654e65c57d5cb63d0fdc1a64523f0c159de6479819` |
| `openspec-architect-agent-repomix.md` | 29,177,770 bytes | `73a45b383ce464cd54ca7b2a2b5667b5143d8f6e8a3fe017cd5bf3ac0a97d83f` |
| `developer-agent-repomix.md` | 2,200,987 bytes | `00dcefcd3e3790a88b595ff076a8bea8ce3ae2a252e215615d53ec1e70cd72c4` |

## Handling

- Do not edit these snapshots in place.
- Verify each committed file against the SHA-256 above.
- Use the embedded directory structure and file-path sections to locate source files.
- When changing an agent implementation, change its extracted working files or upstream repository, then regenerate the snapshot rather than hand-editing the archive.

## Upload status

The snapshot payloads are not yet present in this directory. This manifest records the exact supplied artifacts so they can be added without confusion or accidental substitution. The OpenSpec Architect snapshot is approximately 29 MB, so it requires a large-file transfer path rather than the text-file GitHub operation used for this scaffold.
