// Only ordinary Finnish timetable HTML readers sharing an exact URL can
// reuse one successful download. Each venue still validates its own parser,
// identity, edition and previous programme. No cross-run cache or errors.
export function sharedFinnishHoursUrls(facilities, routeFor) {
  const counts=new Map();
  for(const facility of facilities){
    const route=routeFor(facility), entry=route?.finnish;
    // The city/Oulu branches and custom document/browser readers have
    // different request rules and are intentionally not included.
    if(!entry||route.finnishCity||route.oulu||entry.readPages||entry.fetch)continue;
    for(const url of new Set([route.url,...(entry.extraUrl&&!entry.extra?[entry.extraUrl]:[])])){
      if(url)counts.set(url,(counts.get(url)??0)+1);
    }
  }
  return new Set([...counts].filter(([,n])=>n>1).map(([url])=>url));
}

export function finnishHoursPageReader(sharedUrls, read) {
  const pages=new Map();
  return async url=>{
    if(!sharedUrls.has(url))return read(url);
    if(!pages.has(url)){
      const request=Promise.resolve().then(()=>read(url)).then(html=>{
        if(typeof html!=="string"||!html.trim())throw Error("Missing required Finnish timetable source page");
        return html;
      });
      pages.set(url,request);
      // The next venue may recover a transient failure using the same
      // ordinary retry and fetch policy. Never reuse an error.
      request.catch(()=>{if(pages.get(url)===request)pages.delete(url);});
    }
    return pages.get(url);
  };
}
