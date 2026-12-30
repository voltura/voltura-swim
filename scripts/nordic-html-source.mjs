import { fetchNordicSource } from "./nordic-source-resilience.mjs";

export function readNordicHtml(url, options, provider, language = "fi-FI,fi;q=0.9,en;q=0.8") {
  const request = options.fetchImpl ?? globalThis.fetch;
  return fetchNordicSource(url, { ...options, retries: 0, fetchImpl: async (target, init) => {
    if (target !== url) throw Error("Unexpected " + provider + " destination");
    const response = await request(target, { ...init, headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
      "Accept-Language": language,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    } });
    if (response.status !== 200 || response.url !== url || response.redirected || response.headers.has("refresh") ||
        !/^text\/html\b/iu.test(response.headers.get("content-type") ?? "")) {
      await response.body?.cancel();
      throw Error("Unexpected " + provider + " response (HTTP " + response.status + ")");
    }
    return response;
  } });
}

// Lenovo returned HTTP 403 for this public spa page on 30 December
// 2026. A normal HTML request to the exact English page returned 200.
export async function fetchNorwegianArticle(url, options) {
  try {
    return await fetchNordicSource(url, options);
  } catch (error) {
    if (error.status === 403 && url === "https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa") {
      return readNordicHtml(url, options, "Hotel Norge spa", "en-GB,en;q=0.9,is;q=0.8");
    }
    throw error;
  }
}
