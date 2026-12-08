import nordic from "../data/nordic-geography.json" with { type: "json" };
import sweden from "../data/sweden-geography.json" with { type: "json" };
import type { Market } from "./markets.ts";

type Geography = { regions: string[][]; municipalities: string[][] };
const swedishGeography = {
  regions: sweden.counties,
  municipalities: sweden.municipalities.map(([code, name]) => [code, name, code.slice(0, 2)]),
};

export function geographyForMarket(market: Market, at = new Date()): Geography {
  if (market === "se") return swedishGeography;
  const geography = nordic[market];
  if (market !== "dk" || new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(at) < "2027-01-01") return geography;
  const merged = (code: string) => code === "084" || code === "085";
  return {
    regions: geography.regions.filter(([code]) => !merged(code)).concat([["086", "Region Østdanmark"]]),
    municipalities: geography.municipalities.map(row => merged(row[2]) ? [row[0], row[1], "086", ...row.slice(3)] : row),
  };
}
