import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { load } from "cheerio";

export const sodraKajenWellnessUrl = "https://www.scandichotels.com/sv/hotell/scandic-sodra-kajen/wellness";

export const nestWellnessEn = "https://www.scandichotels.com/en/hotels/downtown-camper-by-scandic/wellness";
const nestHotelSv = "https://www.scandichotels.com/sv/hotell/downtown-camper-by-scandic";
export const nestWellnessSv = nestHotelSv + "/wellness";

async function recoverScandicWellness(url, run, signal) {
  const args = [
    "--disable", "--fail", "--silent", "--show-error", "--max-time", "8",
    "--max-filesize", "2000000", "--proto", "=https", "--max-redirs", "0",
    "-A", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
    "-H", "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
    "-H", "Accept-Language: sv-SE,sv;q=0.9,en;q=0.8",
    "-H", "Upgrade-Insecure-Requests: 1",
    "-H", 'Sec-CH-UA: "Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
    "-H", "Sec-CH-UA-Mobile: ?0",
    "-H", 'Sec-CH-UA-Platform: "Windows"',
    "-H", "Sec-Fetch-Dest: document",
    "-H", "Sec-Fetch-Mode: navigate",
    "-H", "Sec-Fetch-Site: none",
    "-H", "Sec-Fetch-User: ?1",
    "--write-out", "\n%{http_code}\t%{num_redirects}\t%{url_effective}\t%{content_type}",
    url,
  ];
  const { stdout } = await run(process.platform === "win32" ? "curl.exe" : "curl", args, {
    encoding: "utf8", maxBuffer: 2_000_000, timeout: 10_000, windowsHide: true, signal,
  });
  const split = stdout.lastIndexOf("\n");
  const [status, redirects, effective, type] = stdout.slice(split + 1).split("\t");
  if (split < 1 || status !== "200" || redirects !== "0" || effective !== url ||
      !/^text\/html(?:;|$)/iu.test(type)) throw Error("Scandic wellness fallback rejected response");
  const html = stdout.slice(0, split);
  const $ = load(html);
  $("script,style,noscript,template,nav,footer,[hidden],[aria-hidden=true i]").remove();
  // The hotel exposes the details of its two public dialogs in matching
  // server-rendered blocks. Verify both visible links and their section
  // headings before considering these particular dialog contents.
  const panel = (key, title) => {
    const links = $('main a[href="?s=' + key + '"]').filter((_, node) => !$(node).parents("[inert]").length);
    const blocks = $("main div.sr-only[inert]").filter((_, node) =>
      !$(node).parents("[inert]").length && $(node).children("h2").first().text().trim() === title);
    if (links.length !== 1 || blocks.length !== 1) throw Error("Downtown Camper visitor panel changed");
    const result = blocks.clone();
    result.find("[inert]").remove();
    return result;
  };
  const amenities = url === nestHotelSv && panel("amenities", "Bekvämligheter");
  const wellness = url === nestHotelSv && panel("wellness", "Gym & Wellness");
  $("[inert]").remove();
  const h1 = $("main h1");
  const body = $("main").text().replace(/\s+/gu, " ");
  if ($("meta[http-equiv=refresh i]").length || h1.length !== 1) throw Error("Scandic wellness identity changed");
  if (url === sodraKajenWellnessUrl) {
    if (h1.text().trim() !== "Wellness" || !body.includes("Uppe på Scandic Södra Kajens wellness")) {
      throw Error("Södra Kajen wellness identity changed");
    }
  } else if (url === nestHotelSv) {
    const canonical = $('link[rel="canonical"]');
    const pool = amenities.find("details > summary").filter((_, node) => $(node).text().trim() === "Utomhuspool");
    if (canonical.length !== 1 || canonical.attr("href") !== url || h1.text().trim() !== "Downtown Camper by Scandic"
      || pool.length !== 1 || !pool.parent().text().includes("Poolens längd:")
      || !wellness.find("li").toArray().some(node => $(node).text().trim() === "Könsneutral bastu")) {
      throw Error("Downtown Camper pool identity changed");
    }
  } else {
    const english = url === nestWellnessEn;
    const canonical = $('link[rel="canonical"]');
    const language = english ? {
      name: "The Nest Wellness", slots: "Bookable slot hours", booking: "Pre-booking required (also for hotel guests)",
      dayAccess: "visiting for the day",
    } : {
      name: "The Nest – en urban retreat", slots: "Bokningsbara tider", booking: "Boka i förväg (även hotellgäster).",
    };
    const heading = $("main h3").filter((_, node) => $(node).text().trim() === language.slots);
    if (canonical.length !== 1 || canonical.attr("href") !== url || h1.text().trim() !== language.name ||
      !body.includes("Downtown Camper by Scandic") || !body.includes(language.booking) ||
      english && !body.includes(language.dayAccess) || heading.length !== 1 || heading.next("ul").children("li").length !== 3) {
      throw Error("The Nest wellness identity changed");
    }
  }
  return html;
}

// The cached Swedish importer shares this exact public page across hours,
// admissions and amenities. The independently hosted Boka page is untouched.
export async function recoverSodraKajen403(target, response, format, options, run = promisify(execFile)) {
  if (target !== sodraKajenWellnessUrl || format !== "text" || response.status !== 403 ||
      response.url !== sodraKajenWellnessUrl || response.redirected || (options.method ?? "GET") !== "GET") return undefined;
  await response.body?.cancel();
  const timeout = AbortSignal.timeout(10_000);
  return recoverScandicWellness(target, run, options.signal ? AbortSignal.any([options.signal, timeout]) : timeout);
}

// The two wellness pages and Swedish hotel amenities were verified on Lenovo
// after direct 403. Do not retry other destinations or formats here.
export async function recoverNest403(target, response, format, options, run = promisify(execFile)) {
  if ((target !== nestWellnessEn && target !== nestWellnessSv && target !== nestHotelSv) || format !== "text" || response.status !== 403 ||
      response.url !== target || response.redirected || (options.method ?? "GET") !== "GET") return undefined;
  await response.body?.cancel();
  const timeout = AbortSignal.timeout(10_000);
  return recoverScandicWellness(target, run, options.signal ? AbortSignal.any([options.signal, timeout]) : timeout);
}
