import { createHash } from "node:crypto";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const paaluCafeDirectoryUrl = "https://paalupartners.fi/toimipaikat";

// Paalu's public directory renders its official location rows from a flat
// data literal. Parse the limited literal format without running any source
// script; ignore phone/contact data and never store the downloaded page.
function parseLocationRow(line) {
  const shape = /^\{\s*(.*?)\s*\}\s*,?$/u.exec(line);
  if (!shape) throw Error("Unexpected Paalu location row");
  const fields = Object.create(null);
  const field = /\s*([A-Za-z]+)\s*:\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*(,|$)/uy;
  let index = 0;
  while (index < shape[1].length) {
    field.lastIndex = index;
    const match = field.exec(shape[1]);
    if (!match || Object.hasOwn(fields, match[1])) throw Error("Invalid Paalu location field");
    // All values are literal strings. Decode only the reviewed simple escapes;
    // other formats require a new source review.
    const raw = match[2].slice(1, -1);
    if (/\\(?![nrt'"\\])/u.test(raw)) throw Error("Unknown Paalu location escape");
    fields[match[1]] = raw.replace(/\\([nrt'"\\])/gu, (_, value) => ({ n: "\n", r: "\r", t: "\t" })[value] ?? value).normalize("NFC");
    index = field.lastIndex;
    if (!match[3] && index !== shape[1].length) throw Error("Incomplete Paalu location row");
  }
  return fields;
}

export function paaluCafeDirectoryFingerprint(html, url, identity) {
  if (url !== paaluCafeDirectoryUrl || typeof html !== "string" || !html.trim()) throw Error("Unexpected Paalu directory");
  const $ = load(html);
  if ($("head > title").length !== 1 || $("head > title").text().trim() !== "Paalu Partners – Toimipaikat" ||
      $('meta[http-equiv]').toArray().some(node => node.attribs["http-equiv"].trim().toLowerCase() === "refresh")) throw Error("Unexpected Paalu directory title");
  const page = $("template#tpl-Page");
  const template = page.html() ?? "";
  if (page.length !== 1 || !["{{p.name}}", "{{p.addr}}", "{{p.hours}}"].every(value => template.includes(value))) throw Error("Unknown Paalu directory template");
  const sources = $("script:not([src])").toArray().map(node => $(node).text()).filter(script => /\bconst places\s*=/u.test(script));
  if (sources.length !== 1 || (sources[0].match(/\bconst places\s*=/gu) ?? []).length !== 1) throw Error("Ambiguous Paalu location data");
  const body = /\bconst places\s*=\s*\[\s*([\s\S]*?)\n\s*\];/u.exec(sources[0])?.[1];
  if (!body) throw Error("Missing Paalu location list");
  const rows = body.split("\n").map(line => line.trim()).filter(Boolean).map(parseLocationRow);
  const matches = rows.filter(row => row.name === identity.name);
  if (matches.length !== 1) throw Error("Ambiguous Paalu café");
  const { biz, name, city, addr, hours } = matches[0];
  if (biz !== "kahvilat" || city !== identity.city || addr !== identity.address || !hours ||
      /suljettu toistaiseksi|lopettanut|pysyvästi suljettu/u.test(hours.toLowerCase())) throw Error("Unconfirmed Paalu café");
  return createHash("sha256").update(JSON.stringify([url, name, city, addr, biz, hours])).digest("hex");
}

export const tgCafeDirectoryUrl = "https://www.tgcafe.fi/kahvilat";

// The exact location panels are present in the operator's HTML and are
// displayed by the site's local navigation. Select only the panel explicitly
// linked from the current public list; never treat arbitrary hidden content as
// a verified location. Both reviewed venues reuse one weekly source fetch.
export function tgCafeDirectoryFingerprint(html, url, panelId) {
  if (url !== tgCafeDirectoryUrl || !/^[a-z]+$/u.test(panelId) || typeof html !== "string" || !html.trim()) throw Error("Unexpected TG Café directory");
  const $ = load(html);
  if ($("head > title").length !== 1 || $("head > title").text().trim() !== "TG Café" ||
      $('meta[http-equiv]').toArray().some(node => node.attribs["http-equiv"].trim().toLowerCase() === "refresh")) throw Error("Unexpected TG Café directory title");
  const panel = $('section.cafe-view[data-page-view]').filter((_, node) => node.attribs["data-page-view"] === panelId);
  const article = panel.children("article.location").filter((_, node) => node.attribs.id === panelId);
  const nav = $("a[href]").filter((_, node) => node.attribs.href === "#" + panelId);
  if (panel.length !== 1 || article.length !== 1 || $("#" + panelId).length !== 1 || !nav.length ||
      !article.find("h3").length) throw Error("Ambiguous TG Café location panel");
  // The parent uses a dynamic hide/show switch. The active location article
  // itself is not hidden; preserve and honor any hidden descendants.
  if (article.is("[hidden],[aria-hidden=true i],[inert]")) throw Error("Inactive TG Café location panel");
  return nordicPageFingerprint("<title>TG Café</title><article>" + article.html() + "</article>", url);
}
