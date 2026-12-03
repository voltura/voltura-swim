import { execFile } from "node:child_process";
import { promisify } from "node:util";

export const ersbodabadetHoursUrl = "https://ersbodabadet.valei.com/";

export async function fetchErsbodabadetHours() {
  const curl = process.platform === "win32" ? "curl.exe" : "curl";
  const { stdout } = await promisify(execFile)(curl, [
    "--disable", "--fail", "--silent", "--show-error", "--max-time", "8",
    "--max-filesize", "2000000",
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
    ersbodabadetHoursUrl,
  ], { encoding: "utf8", maxBuffer: 2_000_000, timeout: 10_000, windowsHide: true });
  return stdout;
}
