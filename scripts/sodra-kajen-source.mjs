import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { load } from "cheerio";

export const sodraKajenWellnessUrl = "https://www.scandichotels.com/sv/hotell/scandic-sodra-kajen/wellness";

async function recoverSodraKajen(run, signal) {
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
    sodraKajenWellnessUrl,
  ];
  const { stdout } = await run(process.platform === "win32" ? "curl.exe" : "curl", args, {
    encoding: "utf8", maxBuffer: 2_000_000, timeout: 10_000, windowsHide: true, signal,
  });
  const split = stdout.lastIndexOf("\n");
  const [status, redirects, effective, type] = stdout.slice(split + 1).split("\t");
  if (split < 1 || status !== "200" || redirects !== "0" || effective !== sodraKajenWellnessUrl ||
      !/^text\/html(?:;|$)/iu.test(type)) throw Error("Södra Kajen fallback rejected response");
  const html = stdout.slice(0, split);
  const $ = load(html);
  $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  if ($("meta[http-equiv=refresh i]").length ||
      $("main h1").length !== 1 || $("main h1").text().trim() !== "Wellness" ||
      !$("main").text().replace(/\s+/gu, " ").includes("Uppe på Scandic Södra Kajens wellness")) {
    throw Error("Södra Kajen wellness identity changed");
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
  return recoverSodraKajen(run, options.signal ? AbortSignal.any([options.signal, timeout]) : timeout);
}
