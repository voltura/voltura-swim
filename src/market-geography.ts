import nordic from "../data/nordic-geography.json" with { type: "json" };
import sweden from "../data/sweden-geography.json" with { type: "json" };
import type { Market } from "./markets.ts";

type Geography = { regions: string[][]; municipalities: string[][] };
const swedishGeography = {
  regions: sweden.counties,
  municipalities: sweden.municipalities.map(([code, name]) => [code, name, code.slice(0, 2)]),
};

const formerEast = ["084", "085"];
const east = "086";
// 1 January 2027 at midnight in Copenhagen. Both the visitor and the
// static publisher need the same boundary, independent of the host zone.
const easternDenmarkFrom = Date.parse("2027-01-01T00:00:00+01:00");

export function alternativeRegionRoutes(market: Market, at = new Date()): Map<string, string[]> {
  if (market !== "dk") return new Map();
  return at.getTime() < easternDenmarkFrom
    ? new Map([[east, formerEast]]) : new Map(formerEast.map(code => [code, [east]]));
}

const mergedDenmark = {
  regions: nordic.dk.regions.filter(([code]) => !formerEast.includes(code)).concat([[east, "Region Østdanmark"]]),
  municipalities: nordic.dk.municipalities.map(row => formerEast.includes(row[2]) ? [row[0], row[1], east, ...row.slice(3)] : row),
};

export function geographyForMarket(market: Market, at = new Date()): Geography {
  if (market === "se") return swedishGeography;
  if (market === "dk" && at.getTime() >= easternDenmarkFrom) return mergedDenmark;
  return nordic[market];
}
