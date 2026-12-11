// Keep relative URLs and default fact pages identical in collection and planning.
export function registeredSources(venue) {
  return {
    hours: new URL(venue.hoursUrl ?? venue.url, venue.url).href,
    facts: new URL(venue.factsUrl ?? venue.url, venue.url).href,
  };
}
