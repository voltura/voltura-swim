import { sourceLatencies } from "./source-response.mjs";

// Measurement only. Each timed source operation ends on response headers;
// body reads, browser operations, parsing, and local work are captured in
// wall-clock phases instead. Concurrent host sums may exceed wall time.
export function nordicRunTiming(clock=()=>performance.now()) {
  const started=clock(),hosts=new Map(),phases={};
  let phaseStarted=started,observed=0;
  const record=event=>{
    if (!/^[a-z0-9.-]{1,253}$/iu.test(event?.host??"") || !Number.isFinite(event.ms) || event.ms<0) return;
    const host=event.host.toLowerCase(),row=hosts.get(host)??{host,operations:0,failed:0,headersMs:0,maxHeadersMs:0};
    observed++;row.operations++;if(!event.ok)row.failed++;
    row.headersMs+=event.ms;row.maxHeadersMs=Math.max(row.maxHeadersMs,event.ms);hosts.set(host,row);
  };
  return {
    phase(name){const now=clock();phases[name]=Math.round(Math.max(0,now-phaseStarted));phaseStarted=now;},
    async measure(operation){sourceLatencies.subscribe(record);try{return await operation();}finally{sourceLatencies.unsubscribe(record);}},
    summary(){return {elapsedMs:Math.round(Math.max(0,clock()-started)),observedSourceOperations:observed,
      phases:{...phases},topHostsBySummedHeaderMs:[...hosts.values()].sort((a,b)=>b.headersMs-a.headersMs||a.host.localeCompare(b.host)).slice(0,12)
        .map(row=>({...row,headersMs:Math.round(row.headersMs),maxHeadersMs:Math.round(row.maxHeadersMs)}))};},
  };
}
