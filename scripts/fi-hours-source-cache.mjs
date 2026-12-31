// Only ordinary Finnish timetable HTML readers sharing an exact URL can
// reuse one successful download. Each venue still validates its own parser,
// identity, edition and previous programme. No cross-run cache; the
// six-location shared policy has an explicit per-run retry bound.
export function sharedFinnishHoursUrls(facilities, routeFor) {
  const counts=new Map();
  for(const facility of facilities){
    const route=routeFor(facility), entry=route?.finnish;
    // The city/Oulu branches and custom document/browser readers have
    // different request rules and are excluded unless the custom reader
    // explicitly identifies its ordinary public primary/supplement URLs.
    if(!entry||route.finnishCity||route.oulu||entry.fetch)continue;
    const ordinary=[route.url,...(entry.extraUrl&&!entry.extra?[entry.extraUrl]:[])];
    const urls=entry.readPages?ordinary.filter(url=>Array.isArray(entry.sharedOrdinaryUrls)&&entry.sharedOrdinaryUrls.includes(url)):ordinary;
    for(const url of new Set(urls)){
      if(url)counts.set(url,(counts.get(url)??0)+1);
    }
  }
  return new Set([...counts].filter(([,n])=>n>1).map(([url])=>url));
}

// Six independent locations use this policy. At most two ordinary
// retry sequences are justified after a failed shared read in one run.
const failureLimits=new Map([["https://www.loylykontti.fi/fi/saunas/espoo",2]]);
export function finnishHoursPageReader(sharedUrls, read) {
  const pages=new Map(),failures=new Map();
  return async url=>{
    if(!sharedUrls.has(url))return read(url);
    if(!pages.has(url)){
      const request=Promise.resolve().then(()=>read(url)).then(html=>{
        if(typeof html!=="string"||!html.trim())throw Error("Missing required Finnish timetable source page");
        return html;
      });
      pages.set(url,request);
      // The next venue may recover a transient failure using the same
      // ordinary retry and fetch policy. For the six-location policy,
      // cap retries of a persistently failing shared source in this run.
      request.catch(()=>{
        const n=(failures.get(url)??0)+1;failures.set(url,n);
        if(n<(failureLimits.get(url)??Infinity)&&pages.get(url)===request)pages.delete(url);
      });
    }
    return pages.get(url);
  };
}
