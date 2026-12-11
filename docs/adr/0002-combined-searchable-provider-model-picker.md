# ADR 0002: Combined Searchable Provider and Model Picker

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision owners:** Project maintainers

## Context

The Hub and IDE select the AI provider and model through native `<select>`
elements. Model lists can be large, but the controls provide no search. Two
separate dropdowns also consume space and do not match the internal dialog UI.

A temporary approach was considered: keep the native selects hidden and
synchronize them with a new picker button. That would create two sources of
truth, extra markup, and a synchronization risk in future changes.

## Decision

Use a single button-field labelled `provider & model`. Clicking it opens the
application's internal `app-dialog` UI with:

- search across providers and models;
- grouped `Providers` and `Models` lists;
- provider selection that loads that provider's models;
- model selection that closes the dialog and updates the button label.

Keep selection state in explicit variables:

- Hub: `currentProvider`, `currentModel`;
- IDE: `formProvider`, `formModel`.

Remove the native `<select>` elements. Do not keep hidden selects.

## Considered options

1. **Hidden selects synchronized with the new button.**
   Rejected: two sources of truth, unnecessary synchronization, and a higher
   risk of regressions during future edits.

2. **Native select with a separate search field.**
   Rejected: it does not match the internal dialog UI and works poorly with
   long model lists.

3. **One searchable dialog with explicit state.**
   Selected: one source of truth, consistent UI, and a small local refactor.

## Consequences

- Reads of `select.value` are replaced by explicit state variables.
- A shared picker helper is used by both the Hub and the IDE.
- Provider display names are centralized in `shared/providers.js`.
- No external dependencies are added.
- Multi-Model Setup search filters already loaded data on the client.
- Adding a provider only requires updating `shared/providers.js`.
