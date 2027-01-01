import {readAlhedeConventus,alhedeConventusPage} from "./danish-alhede-conventus.mjs";
import { reviewedFilterArticles } from "./reviewed-filter-articles.mjs";
import { swimOrganiserArticle } from "./swim-organisers-source.mjs";
import { fetchSuomisportSwimEvent, savonlinnaPublicEvent, suomisportSwimArticle } from "./suomisport-public-swim.mjs";
import {badenymfeneBolerUrl,badenymfeneBolerArticle,fetchBadenymfeneBoler} from "./norwegian-badenymfene-public-swim.mjs";
import { fetchSwimProgramme, swimProgrammeArticle } from "./swim-organisers-pdf.mjs";
import { readToerringConventus, toerringConventusPage } from "./danish-conventus-swim.mjs";
import { adultEducationCourseArticle, fetchAdultEducationCourse, isAdultEducationCourse } from "./fi-adult-education-swim.mjs";
import { swimOrganiserReviews } from "./swim-organisers-reviewed.mjs";

export function swimOrganiserCollector(reviews) {
  const documents = new Map(reviews.filter(r => r.market !== "se" && /\.pdf$/iu.test(r.url)).map(r => [r.url, r.digest]));
  const publicEvents = new Set(reviews.filter(r => r.url===savonlinnaPublicEvent && r.market==="fi").map(r=>r.url));
  const boler=reviews.some(r=>r.market==="no"&&r.url===badenymfeneBolerUrl);
  const alhede=reviews.some(r=>r.market==="dk"&&r.url===alhedeConventusPage);
  const toerring=reviews.some(r=>r.market==="dk"&&r.url===toerringConventusPage);
  const adultCourses = new Set(reviews.filter(r => r.market === "fi" && isAdultEducationCourse(r.url)).map(r => r.url));
  const inspect = (body, url) => (alhede&&url===alhedeConventusPage)||(toerring&&url===toerringConventusPage) ? body : documents.has(url) || adultCourses.has(url) || publicEvents.has(url) || boler&&url===badenymfeneBolerUrl ? body : swimOrganiserArticle(body, url);
  const { pages, refreshSweden, refreshNordic } = reviewedFilterArticles(reviews, inspect, "swimOrganisers");

  function refreshNordicSwimOrganisers(options) {
    // The article collector groups every pool using the same programme into
    // one request. Keep binary documents out of the catalogue's HTML cache.
    const sharedDownload = async url => {
      if(alhede&&url===alhedeConventusPage)return readAlhedeConventus(options.sharedDownload,options.canStartSource);
      if(toerring&&url===toerringConventusPage)return readToerringConventus(options.sharedDownload,options.canStartSource);
      if (adultCourses.has(url)) return options.ordinaryDownload
        ? fetchAdultEducationCourse(url, options.fetchImpl)
        : adultEducationCourseArticle(await options.sharedDownload(url), url);
      if (publicEvents.has(url)) return options.ordinaryDownload
        ? fetchSuomisportSwimEvent(url, options.fetchImpl)
        : suomisportSwimArticle(await options.sharedDownload(url),url);
      if(boler&&url===badenymfeneBolerUrl)return options.ordinaryDownload
        ? fetchBadenymfeneBoler(url,options.fetchImpl)
        : badenymfeneBolerArticle(await options.sharedDownload(url),url);
      if (!documents.has(url)) return options.sharedDownload(url);
      const bytes = options.ordinaryDownload
        ? await fetchSwimProgramme(url, options.fetchImpl) : await options.sharedDownload(url);
      return swimProgrammeArticle(bytes, url, documents.get(url));
    };
    return refreshNordic({ ...options, sharedDownload });
  }

  return { swimOrganiserPages: pages, refreshSwimOrganisers: refreshSweden, refreshNordicSwimOrganisers };
}

export const { swimOrganiserPages, refreshSwimOrganisers, refreshNordicSwimOrganisers } =
  swimOrganiserCollector(swimOrganiserReviews);
