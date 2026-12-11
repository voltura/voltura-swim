# Raw official HTML mutation contract

Use `raw-official-html.mjs` to mutate a captured operator response before it reaches the real importer. The HTML parser locates exact elements; the mutation splices the original string without serializing other markup. Selectors must point to a unique, explicit element. A missing, ambiguous or unchanged mutation throws.

- `hideOfficialRoot` hides the whole proof element or an ancestor wrapper. Supply the actual proof selector; testing hidden conflicting prose is a separate positive control.
- `moveOfficialRoot` moves the raw element to an explicit destination. Assert the new location and that the importer still expects the original scope.
- `insertOfficialMarkup` places operator-specific notices before/after `main` or at the top of a `footer`. Keep the exact alert text, role, scope and expected treatment explicit.
- `replaceOfficialHref` requires the decoded original target and modifies only the raw attribute value, retaining the caption and markup. Select the authoritative anchor, not an arbitrary link to the same host.
- `assertOfficialReplayIsolation` checks the entire failed venue against its prior record and requires a distinct healthy sibling to advance to the stated timestamp. A skipped refresh or a missing output record is not a pass.

`tests/raw-official-html.test.mjs` demonstrates these operations against an existing municipal HTML fixture and the real import entry point. The default tests never use the network. Keep venue-specific rules, proof selection, choice of sibling and refresh timing in the caller; this is not a universal source parser or policy.
