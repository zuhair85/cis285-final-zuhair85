# F4 Feature Plan — Expense Tags

**Project:** CIS 285 Final Project — Spliit  
**Repository:** `zuhair85/cis285-final-zuhair85`  
**Feature branch:** `feature/zuhair85-final`  
**Selected feature:** F4 — Expense Tags  
**Status:** Proposed plan for student review; implementation has not started.

## 1. Feature summary

Allow a group member to attach multiple free-text tags to an expense, see those tags on expense cards, and filter the group's expense list by one tag. Tags supplement the existing predefined expense category; they do not replace it.

Examples: an expense may remain in the **Food** category while carrying tags such as `Trip`, `Work`, or `Client dinner`.

## 2. Existing application architecture

The starter application is a Next.js App Router application using React, TypeScript, Tailwind/shadcn UI, tRPC, Zod, Prisma 7, and PostgreSQL.

The current-state diagrams are maintained in [`design/final/architecture.puml`](../../design/final/architecture.puml) and [`design/final/data-model.puml`](../../design/final/data-model.puml). They document the starter architecture and Prisma schema before F4 changes; update them only when the approved implementation changes those structures.

The relevant existing flow is:

1. The shared expense form in `src/app/groups/[groupId]/expenses/expense-form.tsx` validates form data with `expenseFormSchema`.
2. Create and update tRPC procedures pass validated values to `createExpense` and `updateExpense` in `src/lib/api.ts`.
3. `Expense` records are stored through Prisma. The current model has a single `categoryId` relation and no tag field.
4. The expense-list query in `src/trpc/routers/groups/expenses/list.procedure.ts` calls `getGroupExpenses`.
5. `getGroupExpenses` in `src/lib/api.ts` currently searches expense title and notes.
6. `ExpenseCard` in `src/app/groups/[groupId]/expenses/expense-card.tsx` renders each expense.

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

Tag input must be validated on the server using the existing Zod/tRPC validation path. The implementation must trim surrounding whitespace, reject blank tag entries, enforce the proposed limits below, and prevent duplicate tags within one expense without regard to letter case. Existing expenses must remain valid and behave as untagged expenses after migration. Tag changes must not alter expense amounts, shares, balances, or category assignments.

**Proposed input limits for implementation:** up to 10 tags per expense; each tag up to 30 characters. These are implementation limits for review, not additional professor-specified requirements.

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

The professor's starter README says the final project must define an idempotent `npm run seed:demo` command that creates the demo group with the ID/route `final-demo`. The current `package.json` does not define this script. Implement and verify this requirement as part of project completion, even though it is not part of F4 itself.

The seed must be safe to run more than once and must not create duplicate demo groups, participants, or expenses. Confirm that the feature works at `/groups/final-demo` after a fresh Codespace is created from the merged `main` branch.

## 9. Out of scope

- Group-wide tag administration or a separate tag entity.
- Tag colors, icons, permissions, or analytics.
- Applying multiple tag filters simultaneously.
- Replacing or modifying the existing expense category system.
- Changes to expense-splitting calculations, balances, currencies, or payment behavior.
- Authentication or deployment changes unrelated to the assignment.

## 10. Implementation sequence

1. Review this plan and confirm the proposed tag limits and one-tag filter behavior.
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
