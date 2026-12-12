import { escape as e } from "./html";
import { translate, type Language } from "./i18n";
import { marketStatistics } from "./live-catalogue";
import { geographyForMarket } from "./market-geography";
import { availableMarkets, localizedMarketName, marketChooser, marketFlag, type Market } from "./markets";
import { emptyCounts, sumCounts, type Counts, type Statistics } from "./pool-statistics";

export const isStatistics = () => new URLSearchParams(location.search).get("view") === "statistics";
const metrics = ["listedPools", "spa", "sauna", "hotTub"] as const;

export function statisticsView(locale: Language) {
  return `<section class="nordic-stats">
    <nav><a data-chooser-view href="${marketChooser()}">${e(translate(locale, "chooseMarket"))}</a></nav>
    <div class="title"><h1 id="statistics-heading" tabindex="-1">${e(translate(locale, "poolStatistics"))}</h1></div>
    <div id="nordic-results"><p role="status">${e(translate(locale, "loading"))}</p></div>
  </section>`;
}

function breakdown(market: Market, statistics: Statistics, locale: Language) {
  const { regions, municipalities } = geographyForMarket(market);
  const grouping = new Map(municipalities.map(([code, , region]) => [code, region]));
  const rows = regions.map(([id, name]) => ({
    name, counts: sumCounts(Object.entries(statistics).filter(([code]) => grouping.get(code) === id).map(([, row]) => row)),
  })).sort((a, b) => b.counts.listedPools - a.counts.listedPools || a.name.localeCompare(b.name, locale));
  const counts = sumCounts(Object.values(statistics));
  if (sumCounts(rows.map(row => row.counts)).listedPools !== counts.listedPools) throw Error("Unknown region");
  return { market, counts, rows };
}

export async function showStatistics(target: HTMLElement, locale: Language) {
  const t = (key: Parameters<typeof translate>[1]) => e(translate(locale, key));
  const number = new Intl.NumberFormat(locale);
  const results = await Promise.all([...new Set(availableMarkets)].map(async market => {
    try { return breakdown(market, await marketStatistics(market), locale); }
    catch { return { market, counts: emptyCounts(), rows: undefined }; }
  }));
  if (!target.isConnected) return;
  const complete = results.every(result => result.rows);
  const total = sumCounts(results.map(result => result.counts));
  const cells = (counts: Counts) => metrics.map(key =>
    `<span><span class="sr-only">${t(key)} </span>${number.format(counts[key])}</span>`).join("");
  const overview = complete ? `<dl class="coverage-summary">${metrics.map(key =>
    `<div><dt>${t(key)}</dt><dd>${number.format(total[key])}</dd></div>`).join("")}</dl>`
    : `<p role="alert">${t("failed")} <a href="${e(location.href)}">${t("retry")}</a></p>`;
  target.innerHTML = overview + `<div class="stats-row stats-head" aria-hidden="true">
    <span>${t("region")}</span>${metrics.map(key => `<span>${t(key)}</span>`).join("")}</div>` +
    results.sort((a, b) => b.counts.listedPools - a.counts.listedPools).map(({ market, counts, rows }) => {
      const label = `${marketFlag(market)}${e(localizedMarketName(market, locale))}`;
      if (!rows) return `<p>${label} · ${t("failed")}</p>`;
      return `<details><summary class="stats-row"><span>${label}</span>${cells(counts)}</summary>
        <ul role="list">${rows.map(row =>
          `<li class="stats-row"><span>${e(row.name)}</span>${cells(row.counts)}</li>`).join("")}</ul>
      </details>`;
    }).join("");
}
