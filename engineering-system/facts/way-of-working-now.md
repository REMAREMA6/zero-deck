# How We Work Now — Consolidated Picture

_Facts only. Sources and authority for each item are in [facts.md](facts.md)._

## 1. Rules are captured as "software rules"
- The old runtime-parity skill is gone; **software rules** is the way to capture rules. (fact 1)
- The `REMAREMA6/software-rules` repo is the **spec** — it shows *how* to capture rules. (fact 2)
- Every **project** has its **own** software rules; the spec is reused, the project's rules are not shared across products. (fact 3, 8)
- Two families, named by **which software the rule belongs to**: Reference Software Rules (RSR, from other software we study) and the project's Product Software Rules (ZPSR, about the product itself). Runtime vs Source is an *evidence class*, not a family. (fact 5, 22)
- Every rule keeps its **origin**: who wrote it (RE agent / PM agent / owner) and what evidence backs it. (fact 4, 22)

## 2. The four agents work as a chain, each adding its own labelled rules
1. **Reverse Engineering** — runs similar existing software and extracts rules from it. Heavy software → a code space. If it can't reach the code space (e.g. running in ChatGPT/Claude), it uses the **vault** token repo (token stays hidden), or falls back to **GitHub Action → code space** (slower, but works). (facts 9, 34, 35)
2. **Product Management** — plans from the RE agent's work and the rules, and **adds its own rules** where the extracted rules are not enough — clearly marked as PM's. (facts 10, 11)
3. **OpenSpec Architect** — works from the rules + PM's work; may **add** rules later; **may not edit a rule it did not write** — if a rule must change, it writes a **handoff file** for the owner to carry to that rule's author. (facts 12, 13)
4. **Developer** — builds from the architect's work + the rules. (fact 16)

**Core rule:** no agent edits a rule it did not write. (fact 13)

## 3. Build, test, verify
- The **Developer builds AND tests** its own work; the old "a different agent tests each task" idea is scrapped. A whole-platform Software Assurance Agent comes later, on top. (facts 17, 18)
- **Done requires verified behaviour**: code/typecheck/build/partial tests are not enough; the behaviour must be exercised by tests in the real target environment. (fact 19)
- **Runtime-evidence-first**: tests are information-gathering; PASS/FAIL alone is not enough — capture what the app actually did. One problem per investigation round. (fact 20)
- Work directly on **main**; no feature branches for routine work. (fact 21)
- **GitHub Actions** is the command/CI environment; the owner does not run a local terminal. Testability is first-class; headless Playwright for UI. (facts 25, 26)

## 4. What the agent snapshots should contain
- The four agent Repomix payloads should hold only what an agent needs to **work** — definition, skills, commands, CLI — **not** the heavy knowledge base, mental models, or PDFs. (fact 30)

## 5. Handoffs & boundaries
- Each downstream agent must read the predecessor's workspace and complete deliverables before planning; the Architect's old "don't read the other planner's outputs" rule is to be corrected. (fact 14)
- Owner is the handover/authorization point for anything needing owner input. (fact 27)
- Agent workspace = evidence area, not the product source home; deliverables are the tangible outcomes. (fact 22b / fact 6-note)