# Codespace command procedure

- **Date:** 2026-12-08
- **Status:** Active Developer working procedure. Use only when the owner or an approved plan
  directs work in a Codespace.
- **Scope:** How the Developer connects to the ZeroDeck Codespace, runs commands, and keeps the
  Codespaces credential separate from the normal GitHub credential.

This is project documentation, not an agent skill. Agent definitions, skills, frameworks and
mental models are intentionally kept outside this repository and supplied at runtime.

GitHub Actions remains the normal command, CI and test environment under the project working
agreement. This procedure is for an owner-directed Codespace task — for example, the runtime
verification named in the Outcome 4.7 plan — and does not make Codespaces the default.

## 1. When to use this procedure

Use the Codespace only when:

- the owner explicitly directs work in the Codespace; or
- an approved plan names the Codespace as the execution environment for a task that cannot be
  performed in GitHub Actions or the current sandbox.

Otherwise, use the approved GitHub Actions workflow. Do not create, delete or stop a Codespace
without owner approval.

## 2. Credentials: two separate secrets, never mixed

| Operation | Credential | Rule |
|---|---|---|
| `gh codespace list`, `gh codespace ssh`, `gh codespace stop` | `CODE_SPACE_KEY` | Pass it as `GH_TOKEN` for that command only. |
| `gh api`, `gh repo clone`, `git push`, repository reads/writes | normal `gh` keyring token | Do **not** set `GH_TOKEN` to `CODE_SPACE_KEY`. |
| commands already inside the Codespace (`pnpm`, tests, `adb`, `git status`) | none | The SSH session already carries the connection; no GitHub token is needed. |

Why they are separate:

- `gh` reads `GH_TOKEN` before its stored login. Setting `GH_TOKEN` for one command therefore
  overrides the keyring token for that command only.
- On 2026-12-08, the normal `gh` login token in this setup had `gist`, `read:org`, `repo` and
  `workflow` scopes. It had no `codespace` scope, so it could not drive the Codespaces API
  reliably. Verify the current scopes with `gh auth status` before relying on this.
- `CODE_SPACE_KEY` is the owner-supplied environment secret that has Codespaces access. It must
  never be used for repository API, clone or push authentication, and must never be transplanted
  into a Codespace's git config, remote URL or credential helper.

Do not print, echo, copy, commit or paste either token. Do not run commands with `set -x`.

## 3. Connect and run commands

Use a one-command environment prefix rather than a persistent `export`. This keeps the Codespaces
token scoped to the Codespaces command.

List Codespaces:

```bash
GH_TOKEN="$CODE_SPACE_KEY" gh codespace list
```

Run one command:

```bash
GH_TOKEN="$CODE_SPACE_KEY" gh codespace ssh -c <codespace-name> -- \
  'cd /workspaces/zero-deck && pnpm -v'
```

Open an interactive shell:

```bash
GH_TOKEN="$CODE_SPACE_KEY" gh codespace ssh -c <codespace-name>
```

Inside the shell, run the task normally:

```bash
cd /workspaces/zero-deck
git status --short
pnpm install --frozen-lockfile
pnpm --filter @zerodeck/domain test
```

No token is needed for those commands. The token authenticated the `gh codespace ssh` connection
on the host; it is not exported into the Codespace shell by this procedure.

### Moving an approved file into the Codespace

When the approved task needs a source, fixture or test file and the file is not secret:

```bash
base64 -w0 /path/to/approved-file |
  GH_TOKEN="$CODE_SPACE_KEY" gh codespace ssh -c <codespace-name> -- \
  'base64 -d > /workspaces/zero-deck/<destination-path>'
```

Do not transfer secrets, `.env` files, credentials or private keys this way. Prefer repository
files or GitHub Actions artifacts where possible.

## 4. Repository operations stay on the normal token

Run repository operations in a separate shell or command, with no Codespaces token prefix:

```bash
gh api repos/REMAREMA6/zero-deck/git/ref/heads/main --jq '.object.sha'
gh repo clone REMAREMA6/zero-deck /tmp/opencode/zero-deck-clone
git push origin main
```

If a repository command fails authentication, stop. Do not fall back to `CODE_SPACE_KEY`, and do
not copy a token into a remote URL or git config. Report the exact error without revealing the
token.

## 5. Verify the credential split

- Run `gh auth status` for the normal GitHub account and confirm the expected scopes. It shows
  account and scopes, not the token value.
- Run `GH_TOKEN="$CODE_SPACE_KEY" gh codespace list` to prove the Codespaces credential works.
  Success is the check; do not print the environment variable.
- Start repository commands in a fresh command context. Do not reuse a shell where `GH_TOKEN` was
  exported.
- `git remote -v` must show a normal GitHub URL, never a URL containing a token.
- If any output exposes a token, stop immediately, redact the output, report it to the owner and
  treat the exposed token as compromised.

## 6. Stop conditions

Stop and report rather than improvise when:

- `CODE_SPACE_KEY` is unset or empty;
- a Codespace command rejects the credential;
- a repository command rejects the normal GitHub token;
- the task would require `CODE_SPACE_KEY` inside the Codespace or in git authentication;
- the task would require transferring a secret into the Codespace;
- the task would require creating, deleting or stopping a Codespace without owner approval;
- a command would print a token or secret.

## 7. Record the result

When reporting Codespace work, record:

- Codespace name and status;
- repository and commit under test;
- exact command class and working directory;
- which credential class was used — `CODE_SPACE_KEY` for Codespaces, normal `gh` token for
  repository operations, none inside the shell;
- output summary, evidence paths and timestamps;
- any command that was not run and why.

Never include a token value, a token-bearing URL or a raw environment dump in the record.

## 8. References

- [GitHub Actions execution procedure](../../re/zerodek-product-re/2026-11-27/GITHUB-ACTIONS-EXECUTION-PROCEDURE.md)
  — the normal remote execution and secrets procedure.
- [Outcome 4.7 runtime verification plan](../plans/2026-12-07-outcome-4-7-runtime-verification-plan.md)
  — an example of owner-directed Codespace use.
- [Working agreement, section 8](../../openspec/WORKING-AGREEMENT.md)
  — GitHub Actions is the normal command execution and CI environment.
- [How we work now, section 3](../../engineering-system/facts/way-of-working-now.md)
  — the owner does not run a local terminal; GitHub Actions is the command/CI environment.
- [Repository README](../../README.md)
  — agent definitions, skills, frameworks and mental models are kept outside this repository.
