import { normal } from "./stockholm.mjs";
import { poolMeasurements } from "./registered-pool-details.mjs";

function block($, pattern) {
  return $("h2.sa-paragraph__title").filter((_, node) => pattern.test(normal($(node).text()))).first().parent();
}

export function varbyPoolDetails($) {
  const overview = block($, /^Vårby simhall$/iu);
  const rows = overview.find("p").toArray().map(node => {
    const row = $(node).clone();
    row.find("br").replaceWith(" ");
    return normal(row.text());
  });
  const inventory = rows.find(text => /^Simhallen har en .*metersbassäng/iu.test(text)) ?? "";
  const pools = [], notes = [], amenities = [];
  for (const row of rows) {
    const name = row.match(/^(Stora bassängen|Undervisningsbassäng)\b/iu)?.[1];
    if (!name) continue;
    const lap = /^Stora/iu.test(name);
    const size = row.match(/Storlek:\s*(\d+(?:[.,]\d+)?)\s*m\s*[*×x]\s*(\d+(?:[.,]\d+)?)\s*m\b/iu);
    const depth = row.match(/Djup:\s*min\s*(\d+)\s*cm\s*[–-]\s*max\s*(\d+)\s*cm/iu);
    const access = row.match(/\((tillgänglig för allmänheten[^)]+)\)/iu)?.[1];
    pools.push({ name, kind: lap ? "lap" : "teaching", ...poolMeasurements(lap ? inventory : ""),
      ...poolMeasurements(row), ...(size && { length: Number(size[1].replace(",", ".")) }) });
    const details = [size && size[1] + " × " + size[2] + " m", depth && "djup " + depth[1] + "–" + depth[2] + " cm", access].filter(Boolean);
    if (details.length) notes.push(name + ": " + details.join(", ") + ".");
  }
  if (!pools.length) throw new Error("Missing Vårby basin descriptions");
  if (rows.some(text => /i duschrummen finns bastu/iu.test(text))) amenities.push("sauna");
  if (rows.some(text => /erbjuder vi [^.]*vattengymnastik/iu.test(text))) amenities.push("classes");
  return { pools, notes, amenities };
}

export function varbyHoursDetails($, source) {
  const schedule = block($, /^Bassängschema\b/iu);
  const schedules = schedule.find("figure a[href]").toArray().flatMap(node => {
    const url = URL.parse($(node).attr("href"), source.url);
    const title = normal($(node).find("img").attr("alt") ?? "");
    return url?.origin === "https://cdn.sportadmin.se" && !url.username && !url.password &&
      /^\/845\/[\w.-]+\.(?:webp|jpe?g|png)$/iu.test(url.pathname) && /^Bassängschema\b/iu.test(title)
      ? [{ title, url: url.href, checkedAt: source.checkedAt }] : [];
  });
  return { schedules, holidays: sodertornClosedHolidays($) };
}

export function sodertornClosedHolidays($) {
  const closed = block($, /^Avvikande öppettider$/iu).find("p").filter((_, node) =>
    /^Stängt följande helgdagar:?$/iu.test(normal($(node).text()))).nextAll("ul").first();
  return closed.find("li").toArray().flatMap(node => {
    const name = normal($(node).text()).toLowerCase().match(/^\d{1,2} (?:december|januari) [–-] (julafton|juldagen|annandag jul|nyårsafton|nyårsdagen|trettondedag jul)$/u)?.[1];
    return name ? [{ name: name === "trettondedag jul" ? "trettondagen" : name, kind: "closed" }] : [];
  });
}

export function varbyReception($, source, contact) {
  const reception = block($, /^Kontakta Vårby simhall$/iu);
  const phone = normal(reception.text()).match(/Telefon:\s*(0\d{1,3}[- ]\d[\d -]{4,11}\d)\s*(?:-|knappval|\.)/iu)?.[1];
  const mailto = reception.find("a[href^='mailto:']").first().attr("href")?.slice(7);
  const encoded = reception.find("a[href^='/cdn-cgi/l/email-protection'] [data-cfemail]").first().attr("data-cfemail");
  let email = mailto;
  if (!email && /^(?:[\da-f]{2}){5,255}$/iu.test(encoded ?? "")) {
    const [mask, ...bytes] = Buffer.from(encoded, "hex");
    email = Buffer.from(bytes.map(byte => byte ^ mask)).toString("utf8");
  }
  return phone || email ? { ...contact, source, ...(phone && { phone }),
    ...(/^[\w.%+-]+@[\w.-]+\.[a-z]{2,}$/iu.test(email ?? "") && { email }) } : contact;
}
