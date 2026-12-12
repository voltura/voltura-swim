import { createHash } from "node:crypto";
import { pathId } from "./collection-receipts.mjs";

const fields = new Set(["hours","admission","amenities","photos","documents"]);
const opaque = value => typeof value === "string" && /^[a-f0-9]{20}$/u.test(value);
export function monitorEvents(journal, now) {
  const events = new Map();
  for (const line of journal.split(/\r?\n/u)) {
    if (line.length>12000 || !line.includes("Swim monitor ")) continue;
    try {
      const {MESSAGE, _SYSTEMD_INVOCATION_ID:id} = JSON.parse(line);
      if (!/^[a-f0-9]{32}$/u.test(id) || !MESSAGE.startsWith("Swim monitor ")) continue;
      const {market,sourceChanges,sourceLeads} = JSON.parse(MESSAGE.slice(13));
      if (!/^(se|fi|no|dk|ax|is)$/u.test(market)) continue;
      for (const change of [true,false]) {
        for (const item of (change ? sourceChanges : sourceLeads) ?? []) {
          const time = Date.parse(item.at);
          if (!opaque(item.pathId) || !(time <= +now && time > +now-86400000)) continue;
          if (!change && !opaque(item.targetId)) continue;
          for (const field of change ? item.fields : [item.kind]) {
            if (!fields.has(field)) continue;
            const key = [market,item.pathId,field,change ? "change" : item.targetId].join(":");
            if ((events.get(key)?.time ?? 0)<time) events.set(key,{
              market,pathId:item.pathId,field,time,change,targetId:change?undefined:item.targetId
            });
          }
        }
      }
    } catch { /* Partial journal line. */ }
  }
  return [...events.values()];
}

const unique = list => [...new Set(list.filter(Boolean))].sort();
const digest = value => createHash("sha256").update(value).digest("hex").slice(0,20);
function sourceKey(value) {
  try {
    const url = new URL(value);
    url.hash="";
    return url.href;
  } catch { return ""; }
}

export function plan(report, events=[], now=new Date()) {
  const {summary,registry,queue,discovery=[]} = report;
  const {market} = summary;
  const pages = new Map(discovery.map(row=>[row.section,row]));
  const rows = new Map(registry.map(row=>[row.section,row]));
  const byPath = new Map();
  for (const event of events) if (event.market===market) {
    if (!byPath.has(event.pathId)) byPath.set(event.pathId,[]);
    byPath.get(event.pathId).push(event);
  }
  const tasks = new Map();
  for (const task of queue) {
    if (!tasks.has(task.section)) tasks.set(task.section,[]);
    tasks.get(task.section).push(task);
  }
  const due = new Map((summary.upcoming??[]).filter(x=>Date.parse(x.date)<=+now+3*86400000).map(x=>[x.section,x]));
  // Only a primary task URL or an explicit operator joins work. A shared
  // directory linked as background evidence must not merge a whole country.
  const groups = new Map(), owners = new Map();
  for (const row of rows.values()) {
    const d = pages.get(row.section);
    const all = tasks.get(row.section)??[];
    const urls = unique([...all.map(t=>t.url),...(d?.pages??[]).map(p=>p.url),row.evidence.hours?.url]);
    const changes = urls.flatMap(url=>(byPath.get(pathId(url))??[]).map(e=>({...e,url})));
    for (const task of all) {
      const field = ["hours","admission","photos"].includes(task.field) ? task.field : "amenities";
      if (task.deferredUntil && changes.some(e=>e.change && e.time>Date.parse(task.deferredAt) &&
          (e.field===field || e.field==="documents"))) {
        delete task.deferredUntil;
        task.reopened = true;
      }
    }
    const active = all.filter(t=>!t.deferredUntil);
    const check = (field,action,url,priority) => {
      if (!all.some(t=>t.field===field && (t.deferredUntil || active.includes(t)))) {
        active.push({field,action,priority,url});
      }
    };
    if (due.has(row.section)) check("hours","programme-review",row.evidence.hours?.url,2);
    if (report.photoGaps?.has(row.facility)) check("photos","find-credited-cover",urls[0],3);
    for (const e of changes) if (e.change) {
      // Existing collectors handle successful automatic rechecks. Surface
      // changes to outstanding questions and uncovered documents/photos.
      if (["documents","photos"].includes(e.field)) check(e.field,"review-change",e.url,3);
    }
    if (!active.length) continue;
    const keys = unique(["f:"+row.facility,d?.operator && "o:"+d.operator.toLowerCase(),
      ...active.map(t=>sourceKey(t.url)).filter(Boolean).map(u=>"u:"+u)]);
    const prior = unique(keys.map(k=>owners.get(k)));
    const key = prior[0] ?? keys[0];
    const group = groups.get(key) ?? {keys:new Set(),items:[]};
    for (const other of prior.slice(1)) {
      const merged = groups.get(other);
      group.items.push(...merged.items);
      for (const k of merged.keys) { group.keys.add(k); owners.set(k,key); }
      groups.delete(other);
    }
    for (const k of keys) { group.keys.add(k); owners.set(k,key); }
    group.items.push({section:row.section,facility:row.facility,name:row.name,operator:d?.operator,
      urls,parents:d?.candidates,changes,due:due.get(row.section)?.date,
      questions:active.map(({field,action,priority,url,id,adapter,download,checkedAt})=>
        ({field,action,priority,url,id,adapter,download,checkedAt}))});
    groups.set(key,group);
  }
  return [...groups.values()].map(({items})=>{
    const questions = items.flatMap(i=>i.questions);
    const operators = unique(items.map(i=>i.operator));
    const facilities = unique(items.map(i=>i.facility));
    const changes = items.flatMap(i=>i.changes).filter(e=>e.change);
    const priority = Math.min(...questions.map(q=>q.priority),changes.length?2:5,items.some(i=>i.due)?2:5);
    const urls = unique(questions.map(q=>q.url));
    const id = digest(JSON.stringify([market,facilities]));
    return {market,id,priority,operators,facilities,urls,fields:unique(questions.map(q=>q.field)),
      count:questions.length,changed:unique(changes.map(e=>e.field)),items};
  }).sort((a,b)=>a.priority-b.priority || b.changed.length-a.changed.length ||
    b.facilities.length-a.facilities.length || b.count-a.count || a.id.localeCompare(b.id));
}
