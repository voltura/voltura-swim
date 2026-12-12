import { createHash } from "node:crypto";
import { readFile, appendFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const file = "reports/collection-followups.jsonl";

export function annotateTasks(tasks, log, now) {
  const followups = new Map();
  for (const line of log.split("\n")) {
    if (!line) continue;
    try {
      const row = JSON.parse(line);
      if (/^[0-9a-f]{24}$/u.test(row.id)) followups.set(row.id,row);
    } catch { /* A partial entry should never suppress a task. */ }
  }
  for (const task of tasks) {
    const evidence = [task.market,task.facility,task.section,task.field,task.action,task.url,
      task.mode,task.adapter,task.checkedAt,task.download?.status,task.diagnostic,task.reviewBy,task.reservationOnly];
    task.id = createHash("sha256").update(JSON.stringify(evidence)).digest("hex").slice(0,24);
    const row = followups.get(task.id);
    delete task.deferredUntil;
    delete task.deferredAt;
    if (row && typeof row.until === "string" && Date.parse(row.until) > now.getTime()) {
      task.deferredAt = row.at;
      task.deferredUntil = new Date(row.until).toISOString();
    }
  }
  tasks.sort((a,b) => Number(Boolean(a.deferredUntil)) - Number(Boolean(b.deferredUntil)));
}

export async function applyFollowups(tasks, now) {
  const log = await readFile(file, "utf8").catch(error => {
    if (error.code !== "ENOENT") throw error;
    return "";
  });
  annotateTasks(tasks, log, now);
}

if (pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [id, date, note] = process.argv.slice(2);
  if (!/^[0-9a-f]{24}$/u.test(id) || !note?.trim() || note.length > 500 ||
      !(date === "resume" || /^\d{4}-\d\d-\d\d$/u.test(date) && Date.parse(date) > Date.now() &&
        new Date(date).toISOString().startsWith(date))) {
    throw Error("Use TASK_ID followed by a future UTC date YYYY-MM-DD or resume and a quoted review note");
  }
  const queue = JSON.parse(await readFile("reports/collection-dashboard/queue.json","utf8"));
  const task = queue.find(t => t.id === id);
  if (!task) throw Error("Task no longer present in the dashboard. Refresh and recheck.");
  const row = { id, market:task.market, section:task.section, field:task.field, at:new Date().toISOString(),
    until:date === "resume" ? null : new Date(date).toISOString(), note };
  await appendFile(file,JSON.stringify(row)+"\n",{mode:0o600});
  console.log("Recorded locally. Refresh the dashboard to see the change.");
}
