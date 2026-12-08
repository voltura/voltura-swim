import { geographyForMarket } from "./market-geography.ts";
import type { Market } from "./markets.ts";

const cityCodes: Partial<Record<Market, readonly string[]>> = {
  ax: ["478"],
  no: ["0301", "4601", "5001", "1103", "5501"],
  fi: ["091", "049", "092", "837", "853", "564", "297", "398"],
  dk: ["101", "751", "461", "851", "561", "630"],
  is: ["0000", "1000", "1400", "6000"],
};

export function featuredNordicCities(market: Market) {
  const municipalities = new Map(geographyForMarket(market).municipalities.map(([code, name]) => [code, name]));
  return (cityCodes[market] ?? []).flatMap(code => {
    const name = municipalities.get(code);
    return name ? [{ code, name, path: `municipalities/${code}/` }] : [];
  });
}
