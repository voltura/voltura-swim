import { load } from "cheerio";

const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
export const clean = node => node.text().replace(/\s+/gu, " ").trim();
export const closure = (from, to) => ({ kind: "swim", from, to, intervals: [] });
const from = "2026-12-11";

export function pool(id, page, through, read, extraUrl) {
  function verify(ok, reason) {
    if (!ok) throw Error(id + " needs review: " + reason);
  }
  function article(html, title, municipality, selector = "main article", suffix = " kommune") {
    const $ = load(html ?? "");
    $("script,style,template,noscript,nav,footer,[hidden],[inert]").remove();
    $("[style]").filter((_, node) => /(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(node).attr("style"))).remove();
    // Aukra keeps its seven public day tables in collapsed accordion panels.
    for (const panel of $("main article .divFaqSvar[aria-hidden=true]").toArray()) {
      const button = $("main article button[aria-controls]").filter((_, el) => $(el).attr("aria-controls") === panel.attribs.id);
      if (button.length === 1 && button.is(".js-toggle-faq-button") && panel.attribs.id &&
          clean($(panel).find("caption")) === "Opningstider basseng " + clean(button).toLowerCase()) {
        $(panel).removeAttr("aria-hidden");
      }
    }
    $("[aria-hidden=true]").remove();
    const content = $(selector);
    verify(content.length === 1 && clean($("title")) === title + " - " + municipality + suffix &&
      clean(content.find("h1")) === title && !$("[role=alert],meta[http-equiv=refresh i]").length, "page identity or alert");
    return { $, content };
  }
  return {
    id, through, url: key => key === id ? page : undefined, extraUrl,
    parse(html, source, key, extra) {
      const stamp = new Date(source?.checkedAt ?? "");
      const day = Number.isFinite(stamp.getTime()) ? oslo.format(stamp) : "";
      verify(key === id && source?.url === page && day >= from && day <= through, "edition");
      const { week, exceptions, label = "Publikumsbading", entry } = read(article, verify, html, extra);
      const period = { validFrom: from, validTo: through, notes: [], source };
      const hours = [{ kind: "swim", label, facilityOnly: true, week, ...period }];
      if (entry) hours.push({ kind: "entry", label: "Billettsalg", week: entry, ...period });
      return {
        hours,
        exceptions, ...(extraUrl && { hoursSupplement: { ...source, url: extraUrl } }),
      };
    },
  };
}
