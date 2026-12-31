// One ordinary recovery slot after local New Year. These two named public
// products have verified 2027 tariff editions and no previous published
// admission. The existing recovery caller owns the shared request budget.
const start = "2026-12-31T23:00:00Z";
const end = Date.parse(start) + 30 * 60_000;
const exact = new Map([
  ["dk-herfoelge-svoemmehal", "https://www.ksk.dk/page/offentligt-aaben"],
  ["dk-sydthy", "https://www.sydthykurbad.dk/priser-info-sydthy-kurbad"],
]);

export function danishMidnightRecovery(market, section, page, checkedAt) {
  const at = Date.parse(checkedAt);
  return market === "dk" && at >= Date.parse(start) && at < end &&
    !section?.admission?.length && section?.id === page.sectionId &&
    !page.readDocument && exact.get(page.sectionId) === page.url &&
    page.rules.some(rule => rule.sectionId === page.sectionId && rule.url === page.url &&
      rule.from === start && rule.offer?.prices?.length && rule.digest);
}
