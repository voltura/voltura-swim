import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { reviewSlot } from "./nordic-review-slots.mjs";
import { retirePriceNote } from "./nordic-ticket-notes.mjs";

// These sites have either two different tariffs in the same section or a
// public page that only displays its rates after the site scripts have run.
// Keep each independent offer and only check the edition in effect today.
const fontana = {
  sectionId: "is-laugarvatn-fontana",
  destination: ["Laugarvatn Fontana", "", "8721", "Laugarvatn Fontana", "Hverabraut 1 Fontana, 840 Laugarvatni", "mixed", false],
  website: "https://fontana.is/",
  url: "https://fontana.is/baths",
  digest: "0ada0d267722caba228a7ea9c4fb0e9790bd8e18030889aabb0e4c38fea325c5",
  slot: 1,
};
const editions = [
  {
    ...fontana,
    from: "2026-12-30T09:22:15.748Z", through: "2026-12-30",
    ticket: {
      title: "Verð Laugarvatns Fontana 2026", scope: "Stakur aðgangur að böðunum 2026",
      prices: ["16 ára og eldri 7.490 ISK", "Eldri borgarar og öryrkjar 6.490 ISK", "6–15 ára 4.990 ISK", "2–5 ára frítt"],
      terms: ["Lágmarksaldur 2 ár."],
    },
  },
  {
    ...fontana,
    from: "2027-01-01T00:00:00Z",
    retiredPriceNote: "Fullorðinsgjald í jarðböðin (16 ára og eldri) er 7.490 ISK samkvæmt verðlista. Aldurstakmark er 2 ár. Aðgangur að brauðferðinni er seldur sérstaklega.",
    remainingNote: "Aldurstakmark er 2 ár. Aðgangur að brauðferðinni er seldur sérstaklega.",
    ticket: {
      title: "Verð Laugarvatns Fontana frá 2027", scope: "Stakur aðgangur að böðunum frá 2027",
      prices: ["16 ára og eldri 8.900 ISK", "Eldri borgarar og öryrkjar 7.900 ISK", "6–15 ára 5.900 ISK", "2–5 ára frítt"],
      terms: ["Lágmarksaldur 2 ár."],
    },
  },
  {
    sectionId: "is-sundlaug-hafnar-i-hornafirdi",
    destination: ["Sundlaug Hafnar í Hornafirði", "", "8401", "Sundlaug Hafnar í Hornafirði",
      "Víkurbraut 9, 780 Höfn í Hornafirði", "outdoor", false],
    website: "https://www.hornafjordur.is/thjonusta/ithrottir-og-fristundir/ithrottamannvirki/sundlaug-hafnar",
    url: "https://www.hornafjordur.is/stjornsysla/fjarmal/gjaldskrar",
    digest: "617c2248550adf4920f43f68baaba88ee6b5e16317a84b48f35d2942d6637bea",
    slot: 7,
    retiredPriceNote: "Í gjaldskrá 2026 kostar eitt sund 1.450 kr. fyrir fullorðna. Gestir 67 ára og eldri greiða 620 kr. og frítt er fyrir börn að 18 ára aldri og öryrkja.",
    from: "2027-01-01T00:00:00Z", through: "2027-12-30",
    ticket: {
      title: "Gjaldskrá sundlaugar 2027", scope: "Stakt sund 2027",
      prices: ["Fullorðnir 1.485 ISK", "67 ára og eldri 635 ISK", "Börn að 18 ára og öryrkjar ókeypis"],
      terms: ["Frítt fyrir börn miðast við árið."],
    },
  },
  {
    sectionId: "is-krossneslaug",
    destination: ["Krossneslaug", "", "4901", "Krossneslaug", "Krossneslaug, 524 Árneshreppi", "outdoor", false],
    url: "https://krossneslaug.is/",
    shell: "8cc8f99e08982099a8598e69c1fb8bc416c14c128ac277ecd45b0bf9e4394c62",
    digest: "e88b6616928c245e52f176b514568673ca8d83d902f15c26794f7ad0ce80d4a4",
    slot: 13,
    from: "2026-12-30T09:38:30Z",
    ticket: {
      title: "Verðskrá Krossneslaugar", scope: "Stakur aðgangur í sundlaug",
      prices: ["Fullorðnir 1.000 ISK", "Frítt fyrir börn"], terms: [],
    },
  },
  {
    sectionId: "is-sky-lagoon",
    destination: ["Sky Lagoon", "", "1000", "Sky Lagoon", "Vesturvör 44, 200 Kópavogi", "outdoor", false],
    website: "https://www.skylagoon.com/",
    url: "https://www.skylagoon.com/is/leidir-til-ad-njota/",
    shell: "0f8deac000cd116fee94a76f79cdd7e29c83e27550096c7f61b0fb15659d39dd",
    digest: "c9892292c01cefe34c8fa77660a9c1cb2d79dcfc7b650b422d68e2961272e9cd",
    slot: 19,
    retiredPriceNote: "Saman starts at 14,990 ISK and includes the lagoon, cold plunge, Skjól ritual and a towel. Sér adds private changing and shower facilities.",
    remainingNote: "Sér adds private changing and shower facilities.",
    from: "2026-12-30T09:38:30Z",
    ticket: {
      title: "Saman aðgangur í Sky Lagoon", scope: "Venjulegur Saman-miði",
      prices: ["Saman fyrir fullorðna frá 16.990 ISK", "Saman fyrir ungmenni 8.495 ISK"],
      terms: ["Aðgangur í lónið, sjö skrefa Skjól, sameiginleg búningsaðstaða og handklæði. Sér með einkaklefa er annar pakki."],
    },
    former: {
      title: "Saman aðgangur í Sky Lagoon", scope: "Venjulegur Saman-miði",
      prices: ["Saman frá 14.990 ISK"],
      terms: ["Aðgangur í lónið, Skjól, kaldur pottur og handklæði. Sér með einkaklefa er annar pakki. Tímabókun er háð framboði."],
    },
  },
];

function shellDigest(html, rule) {
  // Sky Lagoon's empty response includes a per-request Rocket Loader nonce.
  // Any other change to the original response prevents a browser retry.
  const nonce = rule.sectionId === "is-sky-lagoon" && /type="([a-f0-9]{24})-text\/javascript"/u.exec(html)?.[1];
  return createHash("sha256").update(nonce ? html.replaceAll(nonce, "{nonce}") : html).digest("hex");
}

async function renderPrices(rule) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ timeout: 15000 });
  try {
    const page = await browser.newPage({ serviceWorkers: "block", timezoneId: "Atlantic/Reykjavik", locale: "is-IS" });
    const origin = new URL(rule.url).origin;
    await page.route("**/*", route => {
      const request = route.request();
      const allowed = request.resourceType() === "document"
        ? request.frame() === page.mainFrame() && request.url() === rule.url
        : ["script", "xhr", "fetch", "stylesheet"].includes(request.resourceType()) && new URL(request.url()).origin === origin;
      return allowed && request.method() === "GET" ? route.continue() : route.abort();
    });
    const response = await page.goto(rule.url, { waitUntil: "domcontentloaded", timeout: 16000 });
    if (response?.status() !== 200 || response.url() !== rule.url || response.request().redirectedFrom() ||
        response.headers().refresh !== undefined || !/^text\/html\b/iu.test(response.headers()["content-type"] ?? "")) {
      throw new Error("Unverified Iceland ticket browser response");
    }
    const sky = rule.sectionId === "is-sky-lagoon";
    await page.getByText(sky ? /Samanburður aðgangsleiða/iu : /Fullorðnir/iu).first().waitFor({ state: "visible", timeout: 11000 });
    const visible = (await page.locator("body").innerText()).replace(/\s+/gu, " ");
    const html = await page.content();
    const expected = sky ? /Saman .*?16,990 .*?8,495/iu : /Fullorðnir 1000 kr Frítt fyrir börn/iu;
    if (page.url() !== rule.url || Buffer.byteLength(html) > 4000000 || !expected.test(visible)) {
      throw new Error("Missing visible Iceland ticket prices");
    }
    return html;
  } finally {
    await browser.close();
  }
}

function sameScope(entry, rule) {
  return entry.url === rule.url && entry.scope === rule.ticket.scope;
}

function inEffect(rule, checkedAt) {
  // Prices stay visible for 24 hours. End checks one full day before expiry.
  const instant = Date.parse(checkedAt);
  return instant >= Date.parse(rule.from) && (!rule.through || new Date(instant).toISOString().slice(0, 10) <= rule.through);
}

function matchesPrior(section, rule, checkedAt) {
  if (section.id !== rule.sectionId || section.website !== (rule.website ?? rule.url)) return false;
  const existing = section.admission?.filter(entry => sameScope(entry, rule)) ?? [];
  if (existing.length !== 1) return false;
  const [prior] = existing;
  return Date.parse(prior.checkedAt) <= Date.parse(checkedAt) && [rule.ticket, rule.former].some(ticket =>
    ticket && same(prior, { url: rule.url, checkedAt: prior.checkedAt, ...ticket }));
}

export function icelandTicketEdition(facility, now, plan, allowBrowser) {
  const checkedAt = now.toISOString();
  const rule = editions.find(entry => facility.id === entry.sectionId && inEffect(entry, checkedAt));
  if (!rule || facility.sections.length !== 1) return;
  const [section] = facility.sections;
  if (!matchesNordicReviewPin(facility, section, rule.destination) || !matchesPrior(section, rule, checkedAt)) return;
  if (plan) {
    plan(section.id, "admission", "icelandTicketEdition", rule.url, undefined, rule.through);
    return;
  }
  if (reviewSlot(checkedAt) % 24 !== rule.slot) return;
  return { url: rule.url, async verify(html) {
    if (rule.shell && allowBrowser && shellDigest(html, rule) === rule.shell) html = await renderPrices(rule);
    if (nordicPageFingerprint(html, rule.url).digest !== rule.digest) {
      throw new Error("Iceland ticket edition or conditions changed");
    }
    return { url: rule.url, checkedAt, ...structuredClone(rule.ticket) };
  } };
}

export function applyIcelandTicketEdition(section, offer) {
  const rule = editions.find(entry => section.id === entry.sectionId && sameScope(offer, entry));
  if (!rule || !inEffect(rule, offer.checkedAt) || !matchesPrior(section, rule, offer.checkedAt) ||
      !same(offer, { url: rule.url, checkedAt: offer.checkedAt, ...rule.ticket })) return false;
  section.admission = section.admission.map(item => sameScope(item, rule) ? structuredClone(offer) : item);
  retirePriceNote(section, rule, offer.checkedAt);
  return true;
}
