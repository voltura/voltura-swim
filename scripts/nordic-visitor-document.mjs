import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

// A fresh document check must reach the exact reviewed PDF. Consent pages,
// redirects and oversized replies never renew the existing observation.
export async function readNordicVisitorDocument(url, fetchImpl, { label = "Nordic", fallback } = {}) {
  let response;
  try {
    response = await fetchSourceResponse(url, {
      headers: { accept: "application/pdf" },
      signal: AbortSignal.timeout(16000),
    }, fetchImpl);
  } catch (error) {
    if (fallback && fetchImpl === globalThis.fetch) {
      const result = fallback(url, error);
      if (result) return result;
    }
    throw error;
  }
  if (response.status !== 200 || response.url !== url || response.headers.has("refresh") ||
      !/^application\/pdf\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw new Error("Unverified " + label + " visitor document (HTTP " + response.status + ")");
  }
  return readSourceResponse(response, "bytes");
}
