// These are leads for a human or research agent, never proof for another venue.
function safe(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password &&
        !/(^|\.)(creativecommons\.org|fbcdn\.net|cdninstagram\.com)$/iu.test(url.hostname)) return url;
  } catch { /* Missing or unusable reference. */ }
}

export function discovery(catalogue, registry) {
  const market = catalogue.market ?? "se";
  const sections = new Map(registry.map(row => [row.section,row]));
  const operators = new Map(), references = new Map(), results = [];
  for (const facility of catalogue.facilities) {
    const operator = facility.operator?.trim();
    if (operator) {
      if (!operators.has(operator)) operators.set(operator,[]);
      operators.get(operator).push(facility);
    }
    for (const section of facility.sections) {
      const row = sections.get(section.id);
      const pages = new Map();
      function add(value, kind, role) {
        const url = safe(value);
        if (!url) return;
        const existing = pages.get(url.href);
        if (existing) {
          if (role && !existing.roles.includes(role)) existing.roles.push(role);
          return;
        }
        if (url.hostname === "api.lipas.fi") kind = "LIPAS inventory";
        else if (/(^|\.)(facebook|instagram)\.com$/iu.test(url.hostname)) kind = "Social profile";
        else if (/\.(pdf|jpg|jpeg|png|webp)$/iu.test(url.pathname)) kind = "Document or image";
        const key = url.origin + url.pathname + url.search;
        if (!references.has(key)) references.set(key,new Set());
        references.get(key).add(facility.id);
        pages.set(url.href,{kind,url:url.href,key,roles:role ? [role] : []});
      }
      add(section.website,"Website");
      add(facility.directory,"Directory");
      for (const link of section.visit?.links ?? []) add(link.url,link.title || "Visitor page");
      add(section.contact?.facebook,"Facebook");
      add(section.contact?.instagram,"Instagram");
      for (const source of row.sources) add(source.url,"Collector",source.field + " (" + source.adapter + ")");
      for (const [field,proof] of Object.entries(row.evidence)) add(proof.url,"Evidence",field);
      for (const [field,source] of Object.entries(section.sources ?? {})) add(source?.url,"Evidence",field);
      for (const group of section.hours ?? []) add(group.source?.url,"Timetable","hours");
      for (const entry of section.admission ?? []) add(entry.url,"Prices","admission");
      const site = safe(section.website);
      const candidates = [];
      if (site && site.hostname !== "api.lipas.fi" && !/(^|\.)(facebook|instagram)\.com$/iu.test(site.hostname)) {
        const parts = site.pathname.split("/").filter(Boolean);
        while (parts.length && candidates.length < 4) {
          parts.pop();
          const url = site.origin + "/" + parts.join("/") + (parts.length ? "/" : "");
          if (!pages.has(url)) candidates.push(url);
        }
      }
      results.push({market,facility:facility.id,section:section.id,name:facility.name,
        municipality:facility.municipality,operator,pages:[...pages.values()],candidates});
    }
  }
  for (const item of results) {
    item.peers = (operators.get(item.operator) ?? []).filter(f=>f.id!==item.facility)
      .map(f => ({facility:f.id,name:f.name,url:safe(f.sections[0]?.website)?.href}));
    for (const page of item.pages) {
      page.facilities = references.get(page.key).size;
      delete page.key;
    }
  }
  return results;
}
