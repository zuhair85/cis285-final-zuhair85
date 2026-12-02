# F4 Feature Plan — Expense Tags

**Project:** CIS 285 Final Project — Spliit  
**Repository:** `zuhair85/cis285-final-zuhair85`  
**Feature branch:** `feature/zuhair85-final`  
**Selected feature:** F4 — Expense Tags  
**Status:** Implemented on `feature/zuhair85-final`; unit and manual verification results are recorded below.

## 1. Feature summary

Allow a group member to attach multiple free-text tags to an expense, see those tags on expense cards, and filter the group's expense list by one tag. Tags supplement the existing predefined expense category; they do not replace it.

Examples: an expense may remain in the **Food** category while carrying tags such as `Trip`, `Work`, or `Client dinner`.

## 2. Existing system analysis

### 2.1 Architecture diagram explanation

The current application architecture is documented in [`design/final/architecture.puml`](../../design/final/architecture.puml). The diagram shows the existing Spliit application as a browser-based Next.js App Router application. The browser UI is composed of Next.js-rendered routes and React client components; client components use the typed tRPC React client and TanStack Query to call the tRPC HTTP route at `/api/trpc/[trpc]`. The route uses the tRPC fetch adapter and context to dispatch requests through the root router in `src/trpc/routers/_app.ts`, which composes feature routers such as groups and categories. Expense procedures call shared application data services in `src/lib/api.ts`; validation is defined through shared Zod schemas in `src/lib/schemas.ts`. The shared services use the Prisma Client configured in `src/lib/prisma.ts`, with the PostgreSQL driver adapter, to persist application data in PostgreSQL. The diagram also identifies other route handlers and optional integrations separately from the main expense request path. This is a current-state architecture diagram: it describes the starter application before F4 is implemented.

### 2.2 Data model diagram explanation

The Prisma data model is documented in [`design/final/data-model.puml`](../../design/final/data-model.puml), based on `prisma/schema.prisma`. It includes the eight models `Group`, `Participant`, `Category`, `Expense`, `ExpensePaidFor`, `ExpenseDocument`, `RecurringExpenseLink`, and `Activity`, together with the `SplitMode`, `RecurrenceRule`, and `ActivityType` enums. The diagram shows the declared Prisma relations and their multiplicities, including a group's participants and expenses, the expense payer, the `ExpensePaidFor` join model, optional category relation, expense documents, and the recurring-expense link. It also distinguishes scalar identifiers from declared relations: `Activity.participantId` and `Activity.expenseId` are scalar fields without Prisma relations, and `RecurringExpenseLink.groupId` is also a scalar field without a declared Group relation. The existing `Expense.recurringExpenseLinkId` scalar is not the foreign key for the current-frame relation; that relation uses the unique `RecurringExpenseLink.currentFrameExpenseId`. The current model includes the F4 `Expense.tags` string array, which defaults to empty.

### 2.3 Trace of an existing add-expense request

The existing add-expense flow uses the shared expense form and the established tRPC/API path:

1. The user enters expense details in `src/app/groups/[groupId]/expenses/expense-form.tsx`. The shared form uses React Hook Form with `expenseFormSchema` and submits its parsed values through the supplied `onSubmit` callback.
2. The create-expense caller invokes the groups expense create mutation. The server-side procedure is `src/trpc/routers/groups/expenses/create.procedure.ts`; it validates the request envelope with Zod and validates `expenseFormValues` using the shared `expenseFormSchema` imported from `src/lib/schemas.ts`.
3. The create procedure calls `createExpense` from `src/lib/api.ts`, passing the validated form values, group ID, optional participant ID, and optional pre-generated expense ID.
4. `createExpense` checks that the group exists and that the payer and paid-for participants belong to the group. It then calls Prisma's `expense.create` to persist the expense, its tags, and its related paid-for rows and documents. The Prisma model and database mapping are defined in `prisma/schema.prisma` and the PostgreSQL database.
5. The procedure returns the created expense ID to the caller. F4 tags use this same validation and persistence path rather than a separate expense-creation mechanism.

The corresponding edit path uses `src/trpc/routers/groups/expenses/update.procedure.ts` and `updateExpense` in `src/lib/api.ts`, with the same shared expense form schema.

### 2.4 Existing files and behavior relevant to F4

The starter application is a Next.js App Router application using React, TypeScript, Tailwind/shadcn UI, tRPC, Zod, Prisma 7, and PostgreSQL.

- `prisma/schema.prisma`: defines the `Expense` model, including the optional/predefined category relation through `categoryId` and the F4 tags array.
- `src/lib/schemas.ts`: defines `expenseFormSchema`, the shared Zod validation schema used by create and update.
- `src/app/groups/[groupId]/expenses/expense-form.tsx`: shared create/edit expense form.
- `src/trpc/routers/groups/expenses/create.procedure.ts` and `update.procedure.ts`: server-side create and update tRPC procedures.
- `src/lib/api.ts`: contains `createExpense`, `updateExpense`, and `getGroupExpenses`, which handle persistence and expense retrieval.
- `src/trpc/routers/groups/expenses/list.procedure.ts`: validates list input and passes list options to the data layer.
- `src/app/groups/[groupId]/expenses/expense-list.tsx`: renders the group expense list and its existing search/pagination behavior.
- `src/app/groups/[groupId]/expenses/expense-card.tsx`: renders an individual expense in the list.
- `src/components/category-selector.tsx`: selects the existing predefined category; tags will remain a separate field and concept.

This design extends those established paths rather than introducing a separate tagging subsystem.

## 3. Functional requirements and acceptance criteria

### FR-001 — Add tags when creating an expense

A user creating an expense can enter zero or more free-text tags.

**Given** a user is creating an expense in a group  
**When** the user enters valid tags and saves the expense  
**Then** the expense is saved with those tags, and the existing category, amount, payer, split, and other expense behavior remains unchanged.

### FR-002 — Edit and remove expense tags

A user editing an expense can add, change, or remove its tags.

**Given** an expense already has tags  
**When** the user edits the tags and saves the expense  
**Then** the saved expense reflects the new tag list, including an empty list if all tags were removed.

### FR-003 — Display tags on expense cards

The expense list displays an expense's tags on its card.

**Given** an expense has one or more tags  
**When** the group expense list is displayed  
**Then** each tag is visibly associated with the correct expense. Expenses without tags continue to display normally.

### FR-004 — Filter expenses by one tag

The group expense list provides a dedicated tag-filter control that accepts one tag value at a time.

**Given** a group contains expenses with different tags  
**When** the user applies a tag filter  
**Then** the list contains only expenses in that group whose tag list contains the requested tag. Clearing the tag filter restores the unfiltered list. The existing title/notes search continues to work and can be combined with the tag filter.

## 4. Non-functional requirement

### NFR-001 — Validation, compatibility, and data integrity

Tag input must be validated on the server using the existing Zod/tRPC validation path. The implementation trims surrounding whitespace, rejects blank tag entries, enforces the limits below, and prevents duplicate tags within one expense without regard to letter case. Existing expenses remain valid and behave as untagged expenses after migration. Tag changes do not alter expense amounts, shares, balances, or category assignments.

**Implemented input limits:** up to 10 tags per expense; each tag up to 30 characters. These are implementation limits, not additional professor-specified requirements.

## 5. Proposed data and API design

### Data model

Add a PostgreSQL string-array field to Prisma's existing `Expense` model:

```prisma
tags String[] @default([])
```

Use a new Prisma migration generated from the schema change. Do not edit or rewrite any existing migration under `prisma/migrations/`. The default empty array preserves compatibility with existing expenses.

### Validation and form

- Extend `expenseFormSchema` in `src/lib/schemas.ts` with the tags array and the agreed limits.
- Extend the shared create/edit form in `expense-form.tsx` with a tag-entry control.
- Initialize edit-form values from the saved expense tags and submit the selected tags through the existing form value object.
- Keep tags separate from the existing predefined `category` field.

### Persistence and retrieval

- Persist tags in both `createExpense` and `updateExpense` in `src/lib/api.ts`.
- Include tags in the expense-list selection returned by `getGroupExpenses`.
- Preserve existing expense create/update behavior and existing search by title and notes.

### Filtering

- Extend the expense-list tRPC input with an optional single-tag filter.
- Pass the filter to `getGroupExpenses` and apply it alongside the existing group and text-search conditions.
- Use exact tag-value matching after trimming the filter input. The UI must make clear that the filter is for one tag at a time.
- Reset/reload the infinite query when either search text or tag filter changes, so stale pages from the previous filter are not mixed into the results.

### User interface

- Show tags as compact, readable labels on `ExpenseCard`.
- Add one dedicated tag filter control to `ExpenseList`; do not replace the existing search bar.
- Provide a clear/reset action and an understandable empty-result state.

## 6. Files expected to change

| File | Expected change |
|---|---|
| `prisma/schema.prisma` | Add `Expense.tags String[] @default([])`. |
| `prisma/migrations/<new-migration>/migration.sql` | New generated migration only; leave existing migrations untouched. |
| `src/lib/schemas.ts` | Add tag input validation and inferred form typing. |
| `src/lib/api.ts` | Save/update tags and select tags for expense listing. |
| `src/trpc/routers/groups/expenses/list.procedure.ts` | Accept and pass the optional tag filter. |
| `src/app/groups/[groupId]/expenses/expense-form.tsx` | Add tag entry to shared create/edit form. |
| `src/app/groups/[groupId]/expenses/expense-card.tsx` | Display tags. |
| `src/app/groups/[groupId]/expenses/expense-list.tsx` | Add one-tag filter and query-state handling. |
| Relevant tests under `src/lib`, `src/trpc`, and/or component test locations | Cover validation, persistence, display, and filtering. |
| `package.json` and a seed implementation file, if needed | Add the professor-required idempotent `seed:demo` script. |
| `README.md` | Document feature behavior and setup/demo instructions after implementation. |
| `AI_LOG.md` | Record prompts, AI assistance, decisions, and actual verification results. |

The exact test file locations should follow the repository's existing Jest conventions after inspecting adjacent tests.

## 7. Test plan

At minimum, add and run tests covering:

1. Creating an expense with multiple tags persists the tags.
2. Updating an expense replaces its tag list, including removing all tags.
3. Tag validation trims whitespace, rejects blank/overlong entries, enforces the maximum count, and removes case-insensitive duplicates.
4. Expense cards display tags and handle an empty tag list.
5. Filtering returns only expenses with the selected tag, while preserving group scoping and existing title/notes search.
6. Existing expenses with no tags continue to load and display.

Also run the repository checks:

```bash
npm test
npm run check-types
npm run lint
```

Record the actual results; do not claim a check passed unless it was executed.

## 8. Required project-level demo setup

The professor's starter README says the final project must define an idempotent `npm run seed:demo` command that creates the demo group with the ID/route `final-demo`. The script is implemented in `src/scripts/seedDemo.ts` and defined in `package.json`. It succeeded twice; read-only database counts verified one group, three distinct participants, and three distinct expenses.

The seed uses stable IDs and upserts, so it can be run more than once without creating duplicate demo groups, participants, or expenses. Final verification in a fresh Codespace on merged `main` remains pending the pull request and merge.

## 9. Out of scope

- Group-wide tag administration or a separate tag entity.
- Tag colors, icons, permissions, or analytics.
- Applying multiple tag filters simultaneously.
- Replacing or modifying the existing expense category system.
- Changes to expense-splitting calculations, balances, currencies, or payment behavior.
- Authentication or deployment changes unrelated to the assignment.

## 10. Implementation sequence

1. Review the approved tag limits and one-tag filter behavior.
2. Inspect the remaining relevant create/edit tRPC procedures and nearby Jest test conventions.
3. Implement the Prisma field and create a new migration.
4. Implement schema validation, create/update persistence, and list retrieval/filtering.
5. Implement the form, expense-card labels, and filter UI.
6. Add tests and run all required checks.
7. Implement and verify idempotent `seed:demo`.
8. Update this plan with actual implementation details and test results; update README and AI_LOG.
9. Commit and push to `feature/zuhair85-final`, open a pull request to `main`, merge only after review, and verify the merged application in a completely new Codespace on `main`.

## 11. Constraints and safeguards

- Do not modify `.devcontainer/`.
- Do not modify existing migration files; add a new migration.
- Do not create another project or replace the existing application.
- Do not implement before the student has reviewed and approved this plan.
- Preserve existing expense behavior and the original starter architecture wherever practical.
- The final fresh-Codespace check on merged `main` is essential to the professor's grading requirements.

## 12. Implementation

Implemented tags as a default-empty PostgreSQL `String[]`; create/edit validation trims tags, rejects blank or overlong values, limits input to 10 tags, and removes case-insensitive duplicates. Expense cards display tags. The group list supports a trimmed, exact one-tag filter alongside title/notes search, with the existing group scope and infinite-query key. Added a repeatable `seed:demo` command for `final-demo`. A follow-up added visible messages for item-level blank and overlong tag errors while retaining the parent-level 10-tag message.

### Test results

| Requirement | Type | Verification | Outcome |
|---|---|---|---|
| FR-001 — Create an expense with tags; keep tags separate from category | Unit, Manual | Unit: `createExpense tags`; Manual: created a tagged expense and confirmed category remained separate | Pass |
| FR-002 — Add and remove tags while editing | Unit, Manual | Unit: `updateExpense` replacement and empty-list tests; Manual: edited an expense to add and remove a tag | Pass |
| FR-003 — Display tags and keep untagged expenses usable | Unit | `ExpenseCard tags` tests for tagged and empty tag lists | Pass |
| FR-004 — Filter by one exact tag and combine with title search | Unit, Manual | Unit: `getGroupExpenses` checks exact tag, group scope, title/notes search; Manual: filtered by one exact tag and combined it with title search | Pass |
| NFR-001 — Reject blank tags and tags over 30 characters | Unit, Manual | Unit: `expenseTagsSchema`; Manual: a 31-character tag and blank tag were rejected with the expected messages | Pass |
| NFR-001 — Enforce the 10-tag maximum and case-insensitive deduplication | Unit | `expenseTagsSchema` maximum, trimming, and deduplication tests | Pass; no manual test of more than 10 tags is claimed |
| Prisma migration | Check | `npx prisma migrate dev --name add_expense_tags` | Pass; migration applied |
| Complete Jest suite | Unit | `npm test` | Pass: 44 suites, 534 tests |
| TypeScript | Check | `npm run check-types` | Pass |
| Lint | Check | `npm run lint` | Exited successfully with warnings; no errors |
| Diff formatting | Check | `git diff --check` | Pass |
| Seed environment loading | Check | `npm run check-types` after adding `import 'dotenv/config'` to `src/scripts/seedDemo.ts` | Pass |
| Demo seed repeatability | Check | `npm run seed:demo` twice, followed by read-only database counts | Pass: 1 group, 3 distinct participants, 3 distinct expenses, 9 paid-for rows |

The reported FR-004 browser checks cover exact-tag filtering and combining it with title search. A separate manual check of clearing the tag filter was not reported and is not claimed here.

**Pending final verification:** Create a fresh Codespace on the merged `main` branch, confirm setup completes, start the application, and verify that `/groups/final-demo` loads with the F4 expense-tags feature.
