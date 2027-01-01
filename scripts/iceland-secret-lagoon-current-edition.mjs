// Secret Lagoon's January 1 price list was checked again at 14:50 UTC.
// Both rendered copies of adults 15+ (4750 ISK), children <=14 (280 ISK),
// seniors 67+ and guests with disabilities (3470 ISK), and the accompanying
// adult/maximum three and current-ID conditions match the already-reviewed
// 05:55 UTC edition. The operator's booking FAQ separately confirms 280 ISK.
// The complete current page projection is different: accept only this exact
// alternative for the same successor edition, from its actual observation.
export const secretLagoonCurrentEdition = Object.freeze({
  sectionId: "is-secret-lagoon",
  url: "https://secretlagoon.is/",
  original: "2d14ebe5c67e102ce0f583211c3acc9de728474dce379d319e164ab3aab40fe8",
  from: "2027-01-01T05:55:50.282Z",
  digest: "d83a3f447e1613ffb00eb3e67e41b73026145afaf9cb3afa615cccd3bbe88b93",
  checkedAt: "2027-01-01T14:50:11.024Z",
});

export function matchesSecretLagoonCurrentEdition(rule, digest, checkedAt) {
  const edition = secretLagoonCurrentEdition;
  return rule.sectionId === edition.sectionId && rule.url === edition.url &&
    rule.digest === edition.original && rule.from === edition.from &&
    rule.checkedAt === edition.from && digest === edition.digest &&
    Date.parse(checkedAt) >= Date.parse(edition.checkedAt);
}
