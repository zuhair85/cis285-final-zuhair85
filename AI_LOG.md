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

## 2026-12-01 — Step 2 documentation alignment

After the student re-shared Step 2 of the professor's project instructions, AI assistance compared the feature plan and AI log against the requested existing-system analysis and planning deliverables.

### Feature plan revision

Updated `docs/final/feature-plan.md` to expand its existing-system section with:

- A paragraph explaining the current Architecture diagram and its main browser-to-database components.
- A paragraph explaining the current Prisma Data Model diagram, its eight models, three enums, key relationships, and scalar-only identifiers that are not Prisma relations.
- A filename-specific trace of the existing add-expense path: shared expense form, shared Zod schema, create tRPC procedure, `createExpense` data service, Prisma create operation, and PostgreSQL persistence.
- A concise inventory of the existing files and behaviors that F4 will extend.

The plan continues to describe the two baseline UML diagrams as the existing starter system, while the separate sequence diagram describes the proposed F4 behavior. F4 implementation has not started.

### Prompt record

The following are faithful reconstructions of the prompts' substance from the work session, not verbatim transcripts of every original chat message. They are recorded to make the AI-assisted work and intended outputs reviewable.

**Prompt A — Existing application architecture diagram**

> Inspect the existing Spliit repository and reverse-engineer its current application architecture from the actual source files. Create a PlantUML component diagram at `design/final/architecture.puml`. Show the browser/UI, Next.js App Router, tRPC client and HTTP route, root and feature routers, shared application/domain services, validation, Prisma Client/adapter, and PostgreSQL. Include important external integrations only where supported by the repository. Label components with their actual source paths, show request/data-flow arrows, and do not invent components or describe proposed F4 functionality as existing behavior.

**Prompt B — Existing Prisma data-model diagram**

> Inspect `prisma/schema.prisma` and create `design/final/data-model.puml` as a PlantUML class diagram of the existing Prisma data model. Include every model, its persisted scalar fields, primary/foreign-key markers, enums, and declared relationships with appropriate multiplicities. Distinguish scalar ID fields from actual Prisma relations; do not invent relationships. Add concise notes for unusual relation details where helpful. This is the pre-F4 baseline model.

**Prompt C — F4 feature plan and sequence diagram**

> Review the existing Spliit application and plan the selected F4 Expense Tags feature without implementing it. Prepare `docs/final/feature-plan.md` with testable functional requirements and Given/When/Then acceptance criteria, one non-functional requirement, out-of-scope items, proposed database/API/UI changes, files expected to change, and a test plan. Keep tags separate from the existing predefined expense category. Create `design/final/sequence.puml` for the proposed create/edit/display/filter flow. Identify assumptions and proposed limits as proposals for student review, not professor requirements. Preserve the existing app and do not modify application code during planning.

**Prompt D — Step 2 cross-check and documentation alignment**

> Compare the current Step 2 planning artifacts against the professor's project instructions. Check that the feature plan explains the existing Architecture and Data Model diagrams and traces an actual add-expense request through the real source files. Check that `AI_LOG.md` records the AI prompts and completed work accurately. Identify gaps, make only documentation changes needed to align with the instructions, and do not begin F4 implementation or claim unperformed tests.

### Status after this revision

- Baseline Architecture diagram: rendered and student-reviewed.
- Baseline Data Model diagram: rendered and student-reviewed, including the three timestamp fields.
- Feature plan: expanded to explain both diagrams and trace the existing add-expense flow.
- Prompt record: faithful reconstructions added; these are explicitly not represented as verbatim transcripts.
- F4 source implementation and feature-specific tests: not started.
- Proposed tag limits and one-tag filter behavior: still require student approval.
- Required idempotent `npm run seed:demo`: still outstanding; the current starter `package.json` did not define it at the time of inspection.

## Future entries

For each AI-assisted implementation session, record:

- Date and tool/model used.
- The exact prompt or a faithful copy of it.
- Files changed and the purpose of each change.
- Student review or corrections made.
- Tests and commands actually executed, with their results.
- Known limitations or unresolved issues.

## 2026-12-02 — F4 expense tags implementation

**Prompt:** Read `docs/final/feature-plan.md`, inspect its referenced implementation files, implement F4 exactly to the approved design (including 10 tags maximum, 30 characters per tag, and a single exact tag filter combined with existing title/notes search), add tests, run the requested checks, add the idempotent `seed:demo`, and document results. Do not change `.devcontainer/`, commit, or push.

**Implementation:** Added the PostgreSQL `Expense.tags` array and generated/applied migration `20261202070530_add_expense_tags`; added shared Zod trimming, limits, blank rejection, and case-insensitive deduplication; persisted tags through existing create/update flows; selected and filtered tags in expense listing; added localized form/filter/card UI; added the stable-ID demo seed; updated README and the Data Model diagram. No `.devcontainer/` or old migration files were modified.

**Tests and verification actually run at this implementation checkpoint:** `npx prisma migrate dev --name add_expense_tags` succeeded and applied the migration. `npm test -- --runInBand` passed (44 suites, 528 tests), including validation, create/update persistence, display (including an empty tag list), and filtering coverage. `npm run check-types` passed. `npm run lint` exited successfully with warnings (including pre-existing warnings in the expense form and other files). The initial two-run `npm run seed:demo` attempt failed with PostgreSQL P1010; the cause and successful follow-up are recorded in the next entry. Later validation-feedback tests raised the final Jest result to 534 tests, recorded below. No commit or push was performed.

## 2026-12-02 — Demo seed environment loading

Investigation showed the Prisma CLI loads `.env` from `prisma.config.ts`, while the `tsx` seed entry point does not. In a bare Node process, `POSTGRES_PRISMA_URL` was unset. Added `import 'dotenv/config'` at the beginning of `src/scripts/seedDemo.ts`; no database settings, migrations, schema, or application logic were changed.

**Verification:** `npm run check-types` passed. `npm run seed:demo` succeeded twice. A subsequent read-only database check found one `final-demo` group, all three expected distinct participant IDs, all three expected distinct expense IDs, and nine paid-for rows. No reset or deletion was used; no commit or push was performed.

## 2026-12-02 — Tag validation feedback follow-up

The initial form displayed the Tags helper text but did not show item-level validation errors for blank tags or tags longer than 30 characters. The errors were stored at `tags[index]`, while the existing parent-level message handled the 10-tag array limit.

The form now renders `FormMessage` for each `tags[index]` using `FormFieldScope`, retaining the parent-level `FormMessage` for the 10-tag maximum. Three Jest tests were added to `src/components/ui/form.test.tsx` for overlong-tag feedback, blank-tag feedback, and the existing 10-tag limit message.

The student completed browser checks for creating an expense with tags, editing to add a tag, removing a tag, filtering by one exact tag, combining tag filtering with title search, and confirming tags remain separate from the expense category. The student also confirmed that a 31-character tag and a blank tag were rejected with their expected validation messages.

**Verification:** Focused form tests passed (2 suites, 10 tests). Final `npm test` passed (44 suites, 534 tests). `npm run check-types` and `git diff --check` passed. No commit or push has been performed.
