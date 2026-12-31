import{load}from"cheerio";
import{nordicPageFingerprint}from"./nordic-page-fingerprint.mjs";
export const kastrupHarbourSaunaUrl="https://www.taarnby.dk/oplevelser-havnen/";
export function kastrupHarbourSaunaArticle(html,url){
 const $=load(html),component=$("main .js-gridcontentpage[data-model]");
 if(url!==kastrupHarbourSaunaUrl||component.length!==1||$("head title").length!==1||$("head title").text().trim()!=="Oplevelser på havnen"||
    component.closest("[hidden],[inert],[aria-hidden=true i],template").length||$("head meta[http-equiv=refresh i]").length)
   throw Error("Kastrup harbour sauna public model identity changed");
 const model=JSON.parse(component.attr("data-model"));
 const path="/kultur-og-fritid/vandet-i-byen/kastrup-lystbadehavn/aktiviteter-20262027/";
 const grid=model.Components?.[0],accordions=grid?.Accordions;
 if(model.Headline!=="Oplevelser på havnen"||model.Id!==25818||model.CurrentPageId!==25818||
    model.Breadcrumb?.at(-1)?.Url!==path||model.Breadcrumb.at(-1).Id!==25818||typeof model.MainContent!=="string"||
    model.Components.length!==1||grid.Alias!=="gridEditorAccordion"||accordions?.length!==2||
    accordions[0].Title!=="Kastrup Lystbådehavns Sauna"||accordions[1].Title!=="Tidligere afholdte arrangementer"||
    accordions.some(a=>a.IsPublished!==true||a.PublishTime!=="0001-01-01T00:00:00"||
      a.UnpublishTime!=="0001-01-01T00:00:00"||typeof a.Text!=="string"||!/^\s*&lt;/u.test(a.Text)))
   throw Error("Kastrup public accordion set or publication period changed");
 // Public Vue page content, not hidden search-index duplicates or unrelated
 // model properties. Include other published event text to fail closed if
 // an overriding announcement appears.
 const q=load("<html><head><title>Oplevelser på havnen</title></head><body><main><h1>Oplevelser på havnen</h1></main></body></html>");
 q("main").append(model.MainContent);
 for(const a of accordions){q("main").append(q("<h2>").text(a.Title));q("main").append(load(a.Text).text());}
 return nordicPageFingerprint(q.html(),url);
}
