import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { crc32, deflateSync } from "node:zlib";
import { Resvg } from "@resvg/resvg-js";
import { isCatalogue } from "../src/catalogue-schema.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});

const root = new URL("../", import.meta.url);
const generated = new URL("App/Generated/", import.meta.url);
const content = new URL("Content/", generated);
const assets = new URL("Assets.xcassets/", generated);
const icon = new URL("AppIcon.appiconset/", assets);
const read = path => readFile(new URL(path, root), "utf8");
const json = (directory, path, value) => writeFile(new URL(path, directory), JSON.stringify(value, null, 2) + "\n");

const [
  { english, languages, translate },
  { themeIds, themePalettes, defaultTheme },
  { counties },
  { englishForSource },
  { reviewedCatalogueEnglish },
  { poolLabel, poolLabelKeys },
  { reviewedSource },
  { sourceTexts },
  { spaGuideText },
  { stockholmGuideText },
  { tourCopy },
  { privacyNotice },
] = await Promise.all([
  import("../src/i18n.ts"),
  import("../src/appearance.ts"),
  import("../src/geography.ts"),
  import("../src/source-english.ts"),
  import("../src/catalogue-phrases.ts"),
  import("../src/pool-labels.ts"),
  import("../src/source-reviewed.ts"),
  import("../scripts/source-text.mjs"),
  import("../src/guide-copy.ts"),
  import("../src/stockholm-50m-translations.ts"),
  import("../src/tour-copy.ts"),
  import("../src/privacy-copy.ts"),
]);

const [snapshot, artwork] = await Promise.all([read("public/data/catalog.v1.json"), read("public/icon.svg")]);
const catalogue = JSON.parse(snapshot);
if (!isCatalogue(catalogue)) throw new Error("The checked-in Swim catalogue is invalid.");

const locales = Object.keys(languages);
const nativeCopy = {
  done: ["Done", "Klar"],
  explore: ["Explore", "Utforska"],
  privacy: ["Privacy", "Integritet"],
  support: ["Support", "Support"],
  savedEmpty: ["Your saved pools appear here.", "Dina sparade bad visas här."],
  closedHours: ["No public hours listed", "Inga publika tider angivna"],
  statusLabel: ["Coverage status", "Granskningsstatus"],
  "coverage verified": ["Coverage verified", "Täckning verifierad"],
  "in review": ["In review", "Granskas"],
  "reviewed with no eligible pool": ["Reviewed, no eligible pool", "Granskat, inget kvalificerat bad"],
  admission: ["Admission", "Entrépriser"],
};

function words(locale) {
  const spa = spaGuideText(locale);
  const guide = stockholmGuideText(locale);
  const tour = tourCopy(locale);
  const privacy = privacyNotice[locale];
  return {
    ...Object.fromEntries(Object.keys(english).map(key => [key, translate(locale, key)])),
    ...Object.fromEntries(Object.entries(nativeCopy).map(([key, pair]) => [key, pair[locale === "sv" ? 1 : 0]])),
    spaGuide: spa.title,
    spaGuideCounties: spa.counties,
    spaGuideIntro: spa.intro,
    spaGuideAdvice: spa.visitAdvice,
    longCourse: guide.title,
    longCourseIntro: guide.intro,
    longCourseCovered: guide.coveredNote,
    longCourseOutdoor: guide.outdoorNote,
    tourWelcome: tour.welcome,
    tourInvitation: tour.invitation,
    tourStart: tour.start,
    tourSkip: tour.skip,
    tourFinish: tour.finish,
    tourReplay: tour.replay,
    ...Object.fromEntries(Object.entries(tour.steps).flatMap(([key, step]) => [
      [`tour-${key}-title`, step.title], [`tour-${key}-body`, step.body],
    ])),
    privacy: privacy.title,
    privacyContact: privacy.contact,
    ...Object.fromEntries(privacy.sections.flatMap(([title, detail], index) => [
      [`privacy-${index}-title`, title], [`privacy-${index}-body`, detail],
    ])),
  };
}

const table = Object.fromEntries(locales.map(locale => [locale, words(locale)]));
const strings = Object.fromEntries(Object.keys(table.en).map(key => [key, {
  extractionState: "manual",
  localizations: Object.fromEntries(locales.map(locale => [locale, {
    stringUnit: { state: "translated", value: table[locale][key] },
  }])),
}]));
// Published venues can be newer than the bundled snapshot. Include every
// reviewed phrase and keep pool-specific vocabulary in its own namespace.
const phrases = JSON.parse(await read("data/catalogue-english.json"));
const localized = JSON.parse(await read("data/catalogue-localized.json"));
const originals = new Set([...Object.keys(phrases), ...Object.keys(localized), ...sourceTexts(catalogue).map(([text]) => text)]);
const phraseKey = text => text.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("sv");
const reviewed = Object.fromEntries(locales.filter(locale => locale !== "sv").map(locale => [locale, Object.fromEntries(
  [...originals].flatMap(text => {
    const english = reviewedCatalogueEnglish(text) ?? englishForSource(text);
    const review = (locale === "en" ? english : localized[text]?.[locale] ?? reviewedSource(english, locale))
      ?? localized[text]?.["*"];
    return review ? [[phraseKey(text), review]] : [];
  }),
)]));
const vocabulary = poolLabelKeys();
const poolLabels = Object.fromEntries(locales.filter(locale => locale !== "sv").map(locale => [locale, Object.fromEntries(
  [...vocabulary].flatMap(key => {
    const label = poolLabel(key, locale, "sv");
    return label ? [[key, label]] : [];
  }),
)]));

const inheritedPalettes = {
  baltic: { light: ["#edf7f7", "#ffffff", "#087580"], dark: ["#13282e", "#1d353d", "#77dce2"] },
  slate: { light: ["#f1f4f9", "#ffffff", "#3f4e88"], dark: ["#171f30", "#252f45", "#bec7ff"] },
  sand: { light: ["#faf4eb", "#ffffff", "#8a4228"], dark: ["#292021", "#362a28", "#ffbc9b"] },
};
const palettes = Object.fromEntries(themeIds.map(theme => [theme, inheritedPalettes[theme] ?? Object.fromEntries(
  Object.entries(themePalettes[theme]).map(([mode, palette]) => [mode, ["--background", "--surface", "--accent"].map(key => palette[key])]),
)]));

function opaquePNG(rendered) {
  const { width, height, pixels } = rendered;
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 2;
  const scanlines = Buffer.alloc(height * (width * 3 + 1));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const input = (y * width + x) * 4;
      if (pixels[input + 3] !== 255) throw new Error("The App Store icon must have an opaque background.");
      const output = y * (width * 3 + 1) + 1 + x * 3;
      scanlines.set(pixels.subarray(input, input + 3), output);
    }
  }
  function chunk(name, data) {
    const type = Buffer.from(name);
    const bytes = Buffer.alloc(data.length + 12);
    bytes.writeUInt32BE(data.length, 0);
    type.copy(bytes, 4);
    data.copy(bytes, 8);
    bytes.writeUInt32BE(crc32(bytes.subarray(4, bytes.length - 4)), bytes.length - 4);
    return bytes;
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header),
    chunk("IDAT", deflateSync(scanlines)), chunk("IEND", Buffer.alloc(0))]);
}

await mkdir(content, { recursive: true });
await mkdir(icon, { recursive: true });
const opaqueArtwork = artwork.replace(' rx="110"', "");
const png = opaquePNG(new Resvg(opaqueArtwork, { fitTo: { mode: "width", value: 1024 } }).render());
await Promise.all([
  writeFile(new URL("catalog.v1.json", content), snapshot),
  copyFile(new URL("data/sweden-geography.json", root), new URL("geography.json", content)),
  copyFile(new URL("data/reviewed-spas.json", root), new URL("reviewed-spas.json", content)),
  json(content, "native-content.json", {
    languages, themeIds, palettes, defaultTheme, reviewed, poolLabels,
    spaCountyNames: Object.fromEntries(locales.map(locale => [locale, Object.fromEntries(
      counties.map(({ code }) => [code, spaGuideText(locale, code).title]),
    )])),
  }),
  json(generated, "Localizable.xcstrings", { sourceLanguage: "en", strings, version: "1.0" }),
  json(assets, "Contents.json", { info: { author: "xcode", version: 1 } }),
  json(icon, "Contents.json", {
    images: [{ filename: "AppIcon.png", idiom: "universal", platform: "ios", size: "1024x1024" }],
    info: { author: "xcode", version: 1 },
  }),
  writeFile(new URL("AppIcon.png", icon), png),
]);

console.log(`Prepared ${catalogue.facilities.length} facilities, ${locales.length} localizations, and ${themeIds.length} themes.`);
