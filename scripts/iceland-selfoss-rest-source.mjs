import {createHash} from "node:crypto";
import {load} from "cheerio";

export const selfossRestArticle="https://www.ruv.is/frettir/innlent/2026-05-16-mikil-anaegja-med-nyja-gufubadsadstodu-a-selfossi-475283";
const slug="2026-05-16-mikil-anaegja-med-nyja-gufubadsadstodu-a-selfossi-475283";
const title="Mikil ánægja með nýja gufubaðsaðstöðu á Selfossi";
const published="2026-05-16T12:50:16.253472Z";
const managerProof="forstöðumaður Sundhallar Selfoss";
const roomProof="svo gott hvíldarherbergi";
const normalize=s=>s.replace(/\s+/gu," ").trim();
export function selfossRestFingerprint(html,url){
  const $=load(html),data=$("script#__NEXT_DATA__[type='application/json']");
  if(url!==selfossRestArticle||data.length!==1||$("head > title").length!==1||
    $("head > title").text().trim()!==title+" - RÚV.is"||$("meta[http-equiv=refresh i]").length)
    throw Error("Wrong Selfoss public article");
  // RÚV's Next page renders this public, article-specific model. Do not
  // consume unrelated page state, raw code, embeds, script or image data.
  const page=JSON.parse(data.text()),props=page.props?.pageProps,article=props?.data?.article;
  if(page.page!=="/frettir/[slug]/[newsId]"||page.query?.slug!=="innlent"||page.query?.newsId!==slug||
    page.isFallback!==false||props.preview!==null||props.error||
    article?.__typename!=="Article"||article.id!==475283||article.slug!==slug||article.title!==title||
    article.first_published_at!==published||article.last_published_at!==published||article.is_custom_layout!==false||
    article.custom_css!==""||article.custom_js!==""||article.parent?.slug!=="innlent"||article.body?.length!==1||
    typeof article.body[0]?.text_block?.html!=="string")
    throw Error("Changed Selfoss public article identity");
  const block=article.body[0],p=load(block.text_block.html);
  if(block.raw_code_block||block.reusable_code_block||block.rich_text_block||
    p("script,style,template,noscript,iframe,[hidden],[inert],[aria-hidden=true i],s,del,strike,[style]").length)
    throw Error("Changed Selfoss published article content");
  const paragraphs=p("body > p").toArray().map(node=>normalize(p(node).text()));
  const manager=paragraphs.filter(text=>text.includes(managerProof));
  const room=paragraphs.filter(text=>text.includes(roomProof));
  // The actual opening and attribution are in the same witness; the manager's
  // quoted rest-room fact is distinct from generic wellness language.
  if(paragraphs.length!==11||manager.length!==1||room.length!==1||
    !paragraphs[0].includes("opnað í Sundhöll Selfoss")||!paragraphs[1].includes(managerProof)||
    !paragraphs[4].includes("segir Magnús og bætir við.")||!paragraphs[5].includes(roomProof))
    throw Error("Changed Selfoss rest-room witness");
  const text=paragraphs.join(" ");
  return {title,text,digest:createHash("sha256").update(JSON.stringify([article.id,article.first_published_at,title,paragraphs])).digest("hex")};
}
