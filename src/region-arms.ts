import type { Market } from "./markets.ts";
import nordicArms from "../data/nordic-arms.json" with { type: "json" };
import municipalArms from "../data/nordic-municipal-arms.json" with { type: "json" };

export function regionArms(market: Market, code: string) {
  const id = `${market}-${code}`;
  return nordicArms.includes(id) ? `${id}.png` : "";
}

export function municipalityArms(market: Market, code: string) {
  return municipalArms.includes(`${market}-${code}`) ? `${market}-town-${code}.png` : "";
}
