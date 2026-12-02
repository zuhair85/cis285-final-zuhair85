# AI Log — CIS 285 Final Project

**Repository:** `zuhair85/cis285-final-zuhair85`  
**Feature branch:** `feature/zuhair85-final`  
**Selected feature:** F4 — Expense Tags

This file records AI-assisted work for the final project. Add dated entries as work proceeds. Keep prompts and summaries accurate; do not claim that an AI-generated change or test was completed unless it was actually completed and reviewed.

## 2026-12-01 — Baseline verification and feature planning

### Work completed by student

- Created the public repository from the professor's Spliit template.
- Started the application in GitHub Codespaces on `main`.
- Opened the application through forwarded port 3000.
- Manually created a test group with three participants and successfully added an expense.
- Ran `npm test` on the original starter application.

### Baseline test evidence

- Jest suites: 42 passed, 0 failed.
- Tests: 510 passed, 0 failed.
- Snapshots: 0.
- Runtime reported by Jest: 6.507 seconds.
- These are baseline results from before F4 implementation, not feature tests.

### Git workflow

- Confirmed `main` was up to date with `origin/main` and had a clean working tree.
- Created and pushed `feature/zuhair85-final`.
- Confirmed the new branch tracks `origin/feature/zuhair85-final` and its working tree was clean.

### AI-assisted analysis

AI assistance reviewed the existing Prisma Expense model, expense form schema, create/update API functions, expense-list tRPC procedure, expense list UI, expense card, package scripts, and starter README.

The analysis identified the existing architecture and recommended keeping tags separate from the existing predefined expense category. It proposed using a PostgreSQL string-array field, extending the existing Zod/tRPC and create/update flows, displaying tags on expense cards, and adding a one-tag list filter.

### Planning artifacts prepared

- `docs/final/feature-plan.md`
- `design/final/sequence.puml`

### Current status

Planning only. No application source code, Prisma schema, or migrations have been changed for F4. The proposed tag limits and filter behavior require student review before implementation.

### Existing-system UML documentation

AI assistance inspected the current `prisma/schema.prisma`, Next.js root layout, tRPC HTTP route, tRPC root/groups/categories routers, Prisma client/driver adapter, and shared application data services. Based on those source files, it created:

- `design/final/architecture.puml` — existing browser, Next.js App Router, tRPC, application/domain, Prisma, PostgreSQL, and optional integration boundaries.
- `design/final/data-model.puml` — current Prisma entities, scalar fields, enums, and declared relationships.

Both diagrams describe the starter application before F4 Expense Tags. The data-model diagram intentionally records that Activity's participant/expense identifiers and RecurringExpenseLink.groupId are scalar fields without declared Prisma relations. It also calls out the existing Expense.recurringExpenseLinkId scalar separately from the actual currentFrameExpenseId relation.

The files were committed to `feature/zuhair85-final` and fetched back from GitHub to confirm their saved contents.

### UML rendering and visual review

- The student reported that PlantUML previews did not open/render. In the Codespace, `java -version` and `dot -V` initially returned `command not found`.
- The student installed the local rendering dependencies with `sudo apt-get install -y default-jre graphviz`. The student confirmed that PlantUML preview then worked. This was a Codespace-local installation; the repository's `.devcontainer/` configuration was not changed.
- The student reviewed the Architecture diagram and said it looked good.
- During review of the Data Model diagram, the student confirmed that `Group.createdAt`, `Expense.createdAt`, and `Activity.time` existed in the source but were not visible in the rendered output. The diagram was adjusted to show these timestamp attributes without the `now()` default expressions. The Prisma schema and its defaults were not changed.
- The student subsequently shared a refreshed PlantUML preview screenshot. All three timestamp attributes were visible: `Group.createdAt: DateTime`, `Expense.createdAt: DateTime`, and `Activity.time: DateTime`.
- The student-reviewed Architecture and Data Model diagrams are visually accepted at this baseline stage. This review does not validate the diagrams against future F4 changes; the Data Model must be updated after the tags field is implemented.

## Future entries

For each AI-assisted implementation session, record:

- Date and tool/model used.
- The exact prompt or a faithful copy of it.
- Files changed and the purpose of each change.
- Student review or corrections made.
- Tests and commands actually executed, with their results.
- Known limitations or unresolved issues.
