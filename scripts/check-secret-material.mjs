import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// Deliberately detect provider-shaped credential strings even when copied
// from a public website. A public browser key is still not our data to
// redistribute in a source fixture. Match strings, never print them.
const patterns = [
  "AIza[0-9A-Za-z_-]{35}",
  "(gh[pours]_[0-9A-Za-z]{30,}|github_pat_[0-9A-Za-z_]{40,})",
  "(AKIA|ASIA)[A-Z0-9]{16}",
  "(sk_live_|rk_live_)[0-9A-Za-z]{16,}",
  "(^|[^0-9A-Za-z_-])sk-(proj-|svcacct-)[0-9A-Za-z_-]{40,}",
  "(^|[^0-9A-Za-z_-])sk-[0-9A-Za-z]{40,}",
  "-----BEGIN ([A-Z0-9 ]+ )?PRIVATE KEY-----",
];
function runGit(args, options={}) {
  try {
    return execFileSync("git", args, {encoding:"utf8",stdio:["ignore","pipe","pipe"],maxBuffer:32*1024*1024,...options});
  } catch (error) {
    if(args[0]==="grep"&&error.status===1)return "";
    throw Error("Could not verify Git secret scan ("+args[0]+"); refusing to continue.");
  }
}
function redactPath(path) {
  return patterns.reduce((value,pattern)=>value.replace(new RegExp(pattern,"gu"),"[redacted]"),path);
}
function report(paths) {
  if(paths.length) {
    for(const path of paths)process.stderr.write("Potential credential material in "+redactPath(path)+"\n");
    process.stderr.write("Secret check failed. Remove credential material before committing or pushing; never bypass this check.\n");
    process.exitCode=1;
  }
}
function scan(refs) {
  const found=runGit(["grep","-a","-l","-z","-E",...patterns.flatMap(p=>["-e",p]),...refs,"--"]);
  return found.split("\0").filter(Boolean);
}
// Every outgoing tree remains covered, including a credential introduced
// and removed by intermediate commits. Git blobs are immutable and content
// addressed: scanning each distinct blob once with the exact same Git grep
// flags and patterns is equivalent to repeating the content scan per commit.
// Preserve all offending revision/path locations in the failure report.
function treeBlobs(sha) {
  const rows=runGit(["ls-tree","-r","--full-tree","-z",sha]).split("\0").filter(Boolean);
  return rows.flatMap(row=>{
    const tab=row.indexOf("\t"), meta=tab<0?[]:row.slice(0,tab).split(" ");
    if(meta.length!==3||!meta[0].match(/^[0-7]{6}$/u)||!meta[2].match(/^[0-9a-f]{40,64}$/u)||
       !["blob","commit"].includes(meta[1])||!row.slice(tab+1))throw Error("Invalid outgoing tree entry; refusing to continue.");
    // Gitlinks contain a commit pointer, not a local tracked file blob.
    return meta[1]==="blob"?[[meta[2],row.slice(tab+1)]]:[];
  });
}
function scanOutgoingTrees(commits) {
  const blobs=new Set();
  for(const sha of commits)for(const [blob] of treeBlobs(sha))blobs.add(blob);
  const list=[...blobs], matches=new Set(), batch=256;
  for(let offset=0;offset<list.length;offset+=batch){
    const refs=list.slice(offset,offset+batch), allowed=new Set(refs);
    for(const found of scan(refs)){
      if(!allowed.has(found))throw Error("Unexpected outgoing blob scan result; refusing to continue.");
      matches.add(found);
    }
  }
  if(!matches.size)return [];
  const paths=new Set();
  for(const sha of commits)for(const [blob,path] of treeBlobs(sha))if(matches.has(blob))paths.add(sha+":"+path);
  return [...paths];
}
const [mode,tree]=process.argv.slice(2);
try {
  if(mode==="--staged"&&!tree)report(scan(["--cached"]));
  else if(mode==="--tree")report(scan([tree??"HEAD"]));
  else if(mode==="--push"&&!tree) {
    const input=readFileSync(0,"utf8"),commits=new Set();
    for(const line of input.split(/\r?\n/u).filter(Boolean)){
      const fields=line.split(" ");
      if(fields.length!==4||!fields[1].match(/^[0-9a-f]{40,64}$/u)||!fields[3].match(/^[0-9a-f]{40,64}$/u))throw Error("Invalid pre-push ref input.");
      const [,tip,,old]=fields;
      if(/^0+$/u.test(tip))continue;
      // For a new ref (or remote commit not present locally), every newly
      // reachable commit must be checked, not just its final clean tree.
      let base;
      if(!/^0+$/u.test(old)) {
        try{runGit(["cat-file","-e",old+"^{commit}"]);base=old;}catch{/* scan the complete history if base is unavailable */}
      }
      const result=runGit(["rev-list",tip,...(base?["^"+base]:[])]);
      const outgoing=result.split(/\r?\n/u).filter(Boolean);
      for(const sha of outgoing)commits.add(sha);
      // Every unchanged/outgoing ref must still be safe, even alongside
      // another ref that introduces commits.
      if(!outgoing.length)commits.add(tip);
    }
    report(scanOutgoingTrees(commits));
  }else throw Error("Use --staged, --tree [revision], or --push.");
}catch(error) {
  process.stderr.write(error.message+"\n");
  process.exitCode=1;
}
