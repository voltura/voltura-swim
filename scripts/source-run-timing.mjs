// Aggregate queue and download durations independently of catalogue data.
// Sum of concurrent service durations can exceed wall time; do not identify
// the slowest wall-clock phase by summing request milliseconds.
export function sourceRunTiming(clock = () => performance.now()) {
  const started = clock(), groups = new Map(), phases = {};
  let cacheHits = 0, queued = 0, startedJobs = 0, finished = 0;
  let active = 0, maxActive = 0, phaseStart = started;
  function group(host) {
    // No path, query, credentials, response body, or raw source URL in output.
    const name = /^[a-z0-9.-]{1,253}$/iu.test(host) ? host.toLowerCase() : "other";
    if (!groups.has(name)) groups.set(name,{host:name,jobs:0,failed:0,attempts:0,queueMs:0,serviceMs:0,maxQueueMs:0,maxServiceMs:0});
    return groups.get(name);
  }
  return {
    cacheHit(){cacheHits++;},
    queue(host){
      queued++;
      const g=group(host), enqueued=clock();
      g.jobs++;
      return {
        start(){
          const now=clock(), wait=Math.max(0,now-enqueued);
          g.queueMs+=wait;g.maxQueueMs=Math.max(g.maxQueueMs,wait);
          startedJobs++;active++;maxActive=Math.max(maxActive,active);
          let done=false;
          return success=>{
            if(done)return;
            done=true;
            const elapsed=Math.max(0,clock()-now);
            active--;finished++;
            if(!success)g.failed++;
            g.serviceMs+=elapsed;g.maxServiceMs=Math.max(g.maxServiceMs,elapsed);
          };
        },
      };
    },
    attempt(host){group(host).attempts++;},
    phase(name){const now=clock();phases[name]=Math.round(Math.max(0,now-phaseStart));phaseStart=now;},
    summary(){
      const top=[...groups.values()].sort((a,b)=>b.serviceMs-a.serviceMs||b.queueMs-a.queueMs||a.host.localeCompare(b.host)).slice(0,12)
        .map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,typeof v==="number"?Math.round(v):v])));
      return {elapsedMs:Math.round(Math.max(0,clock()-started)),cacheHits,queued,started:startedJobs,finished,maxActive,phases:{...phases},topHostsBySummedServiceMs:top};
    },
  };
}
