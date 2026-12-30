import { createHash } from "node:crypto";
import { fetchSourceResponse, readSourceResponse, sourceChecks } from "./source-response.mjs";
import { matchesAlandSite } from "./aland-filter-pages.mjs";

// These editions establish physical details and activities, never opening times.
// Page 2 of the city guide also specifies eight 25 m lanes. The accessibility
// report describes the staff-operated pool lift on page 24.
const documents = [
  {
    key: "babysim", url: "https://www.mariehamn.ax/sites/default/files/attachments/guidedocument/folder-mariebad_web.pdf",
    etag: '"213a9c-5bc2ca1853d80"', digest: "6f62c7f8e10df009c52f407f724cab86764bc6473b6242eb57f57fe9d65359b3",
  },
  {
    key: "accessible", url: "https://handicampen.ax/app/uploads/2025/05/rapport-mariebad.pdf",
    etag: '"681c77aa-35fafe"', digest: "ab2307117bab408ab69d9891238490b5aad0b9cfccf7a97fad3f5a680f610b5e",
  },
];

export function mariebadDocuments(market, facility) {
  return market === "ax" && facility.id === "ax-mariebad" && matchesAlandSite(facility) ? documents : [];
}

// Monitor for drift without redating the original review or overwriting a later decision.
export async function verifyMariebadDocument(document, fetchImpl) {
  const { url, etag, digest } = document;
  const response = await fetchSourceResponse(url, {
    headers: { accept: "application/pdf", "if-none-match": etag },
    signal: AbortSignal.timeout(16000),
  }, fetchImpl);
  if (response.url === url && !response.headers.has("refresh")) {
    if (response.status === 304 && response.headers.get("etag") === etag) {
      // Response.ok excludes 304. Only a matching strong validator at the
      // exact URL confirms that this conditional document check succeeded.
      sourceChecks.publish({ key: url, status: 304, ok: true });
      return;
    }
    if (response.status === 200 && /^application\/pdf\b/i.test(response.headers.get("content-type") ?? "")) {
      const bytes = await readSourceResponse(response, "bytes");
      if (createHash("sha256").update(bytes).digest("hex") === digest) return;
      throw Error("Mariebad document edition changed");
    }
  }
  await response.body?.cancel();
  throw Error("Unverified Mariebad document response (HTTP " + response.status + ")");
}
