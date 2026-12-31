import { load } from "cheerio";

export const nesoddenEventUrl = "https://nesodden.friskus.com/events/2a14f6c6-f27c-466a-8043-37bf2d5416e4";
const title = "Friskus - Nesodden folkebad - Sunnaas - Arrangement";
const name = "Nesodden folkebad - Sunnaas";
const address = "Sunnaas sykehus HF, Bjørnemyrveien 11, 1453 Bjørnemyr, Norge";
const plain = el => el.text().replace(/\s+/gu, " ").trim();

// The municipality publishes the exact public programme in this event's
// description. The platform's generic recurring time and rolling dates
// are not the public programme. Preserve the recurring metadata, the
// complete visible description and the actual event identity, while
// excluding the changing list of example dates. Reject cancellation or a
// changed identity rather than applying the old programme to another event.
export function nesoddenEventDocument(html) {
  const $ = load(html);
  const event = $("friskus-event-details");
  const about = event.find("friskus-event-tab-about");
  const heading = event.find("h1");
  const organiser = about.find(".host-button-text");
  const organiserLabel = about.find("span.text-label").filter((_, el) => plain($(el)) === "Arrangeres av:");
  const description = about.find("div.description.rich-text-content");
  const status = about.find("div.text-pre-wrap").not(description);
  const practical = event.find("friskus-practical-info");
  const location = practical.find("span.text-break");
  const recurrence = practical.find(".dates-container");
  const elements = [event, about, heading, organiser, organiserLabel, description, status, practical, location, recurrence];
  const unavailable = /(?:avlyst|cancelled|canceled|utgår|innstilt)/iu;
  const hidden = el => el.closest('[hidden],[inert],[aria-hidden=true i],[disabled],[aria-disabled=true i]').length ||
    el.add(el.parents()).filter((_, node) => /(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test(node.attribs?.style ?? "")).length;
  if ($("head title").length !== 1 || plain($("head title")) !== title ||
      $("meta[http-equiv=refresh i]").length || $("base").length !== 1 || $("base").attr("href") !== "/" ||
      $("link[rel=canonical]").length ||
      plain($("[role=alert]")) || elements.some(el => el.length !== 1 || hidden(el)) ||
      plain(heading) !== name || plain(organiser) !== "Nesodden kommune" ||
      plain(status) !== "Active" || plain(location) !== address ||
      !plain(recurrence).includes("Gjentakende aktivitet") ||
      !plain(description).includes("Her finner du til enhver tid oppdatert informasjon om folkebadet.") ||
      unavailable.test(plain(event)) ||
      description.find("script,iframe,[hidden],[inert],[aria-hidden=true i],s,del,strike,[style]").filter((_,node) =>
        !node.attribs?.style || /display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test(node.attribs.style)).length) {
    throw Error("Nesodden public event identity or visibility changed");
  }
  const main = $("<main>").append(heading.clone(), organiserLabel.clone(), organiser.clone(), description.clone(),
    status.clone(), recurrence.clone(), location.clone());
  $("base").remove();
  $("body").empty().append(main);
  return $.html();
}
