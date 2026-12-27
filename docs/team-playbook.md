# Voltura Swim team playbook

Start here when taking over a market or coordinating a release. This is the working arrangement on 13 December 2026. Confirm current ownership before editing a shared branch.

## Who does what

During a handoff, the coordinator owns integration. Keep paused assignments and schedules paused until Kim restarts them.

| Team member | Responsibilities |
| --- | --- |
| Kim | Sets product priorities, decides release scope and timing, and resolves questions about what visitors should see. |
| Leo (Leonardo, Codex) | Coordinates work across markets, owns integration on main and production releases, and verifies the live result. Also researches and implements unassigned work, including the Åland review. |
| Isaac (Dot) | Leads Sweden research, collector changes, tests and the Swedish draft PR. Continues to use his dedicated Lenovo verification account for Sweden source replays, including when Cloud handles other tests. Reports verified commits and unresolved questions to Leo. |
| Musse (Muse) | Leads Finland research, collector changes, tests and the Finnish draft PR. Confirms the latest verified head and anything held back with Leo. |

Åland has its own catalogue (`ax`). Agree who owns it explicitly. A Finland release alone does not establish that Åland changed.

## Take over work without duplicating it

1. Read the [market handoff rules](collection-agents.md) and [collection review guide](collection-review.md). Check the open PR, local branch and latest handoff together. A draft can be several verified commits behind local work.
2. Keep one active branch and PR per market team. Agree who pushes. When Leo freezes a candidate, identify it by full commit SHA. Keep later work separate until handback.
3. Use the coordinator thread for routine updates when the recipient monitors it. Record an acknowledgement before assuming receipt. For an urgent handoff, contact the owner directly through the agreed channel. A posted message alone does not confirm work has started.
4. Report meaningful changes once. Count distinct venues separately from fields improved. Reuse recorded checks for unchanged inputs. Send a short result and the failing excerpt when needed, keeping full logs private.

Kim authorized Leo to contact Isaac directly in Isaac’s designated Voltura Swim thread. Confirm the destination before sending. If the thread tool cannot reach Isaac, use WinApp UI Automation on the verified chat with an empty composer. Wait for receipt before treating a handoff as acknowledged. Release approvals remain unchanged.

### Handoff template

~~~text
Market / owner / branch / PR
Verified local SHA / pushed SHA / base SHA
Venues and fields changed / public evidence URLs
Checks run / environment / catalogue release / date / result
Held items and reason / next owner and action
~~~

## Choose an execution environment

| Environment | Use it for |
| --- | --- |
| Windows | Coordination, Windows-specific development, desktop integration and the main Windows checkout. |
| WSL2 Ubuntu | Routine Linux development, builds, lint, automated tests and headless Chromium on the local PC. |
| Lenovo Ubuntu | Production collection and verification that depends on the publisher’s network. Isaac keeps using his dedicated verification account. |
| Codex Cloud | Independent or parallel assignments, browser checks and longer jobs that benefit from running off the PC. |

### Start in the native WSL checkout

From PowerShell on Kim’s PC, open the independent Linux clone with the following command.

~~~powershell
wsl.exe -d Ubuntu --cd ~/source/repos/voltura-swim
~~~

Inside Ubuntu, confirm the checkout and runtime before testing.

~~~sh
pwd
git status --short --branch
git rev-parse HEAD
which node npm
node --version
npm --version
~~~

The initial Ubuntu 26.04 LTS setup installed Node 26.14.0 under `/opt/node-v26.14.0-linux-x64`. Check the active Node and npm versions against `.node-version` and the `packageManager` field in `package.json` before installing dependencies. Python 3, PHP CLI with SQLite and mbstring, and the Playwright Chromium headless shell are available. No Cloud PATH export is needed here.

The WSL clone has separate Git refs and dependencies. Windows-only changes are invisible to it until transferred. Agree on checkout ownership, verify the expected full SHA and preserve unfinished work. Avoid running Linux npm or Git writes against the Windows tree under `/mnt/c`. Rerun `npm ci` when dependencies change. After a Playwright upgrade, run `npx playwright install --only-shell chromium`.

Use the smallest relevant checks in [the verification guide](verification.md). For a full local run, use `npm run lint`, `npm test`, `npm run build` and then `npm run test:browser`. The two endpoint checks use `php tests/swim-report.test.php` and `php tests/swim-ratings.test.php`. Collector deployment fixtures use `python3 -B -m unittest discover -s deploy/collector-release`. Keep test summaries concise and reuse results for unchanged inputs.

## Coordinate work in Codex Cloud

Leo coordinates assignments and Isaac owns Sweden. Both can delegate directly to the shared `voltura-swim` Cloud thread for development, investigations, data checks, builds, tests and browser verification. Use it when it saves local resources or provides useful independent verification. Keep decisions and results in the owning chats.

Use the designated thread on host `durable`. Read recent work with `read_thread` before assigning a task. Track the task ID, owner, status, dependencies, affected paths and checkout in the shared thread. If work overlaps, agree on the order with Leo. Preserve unfinished edits and use separate checkouts under `/workspace/voltura-swim-worktrees` for independent changes.

Kim authorized direct briefs and follow-ups via `send_message_to_thread`. Use `wait_threads` with the previous poll cursor and check the returned task ID and SHA with `read_thread`. An initial wait can return an earlier completion. Review the result before integrating it. Existing approvals for pushes, deployments, production changes and destructive operations still apply.

1. Include the owner, branch, expected commit SHA, task scope, acceptance criteria and who will push. The saved source is `main`, but the Cloud checkout can be named `work`. Compare the full SHA and confirm that the candidate is available through Git before requesting verification of local work.
2. Select the installed project runtime in each new Cloud shell. The default shell used Node 24.22.3 during setup. Compare the versions after the PATH change with `.node-version` and `package.json` on the branch under test. Confirm the checkout matches the brief before editing or testing.

~~~sh
cd /workspace/voltura-swim || exit 1
export PATH="/workspace/.swim-runtime/bin:$PATH"
pwd
git status --short --branch
git branch --show-current
git log -1 --oneline
git rev-parse HEAD
node --version
npm --version
python3 --version
~~~

3. Return code changes through Git. Record the tested SHA, runtime versions, results and open issues in the owning chat. Reuse matching checks and retain Lenovo checks for production-specific source behavior.

On 13 December 2026, both assistants reached Cloud directly. A file survived consecutive turns with a matching SHA-256 and was removed. Cloud push access and file retention across rebuilds remain unverified. Keep a recoverable copy of unfinished work before a rebuild.

## Turn a research question into a reliable filter

- Start with the dashboard's unresolved questions and record the published market release. Compare it with the seed and the collector's actual output. They can differ. A completed review can still have unknown answers.
- Search in the local language and English. For Åland use Swedish, Finnish and English. Check local names, operator pages, booking terms, PDFs and dated notices. Search results are leads. Verify the exact venue, basin, audience and dates on the source itself.
- Record a positive answer when supported. Record a negative when the evidence rules the feature out. Silence, a missing photo or the type of venue alone leaves it unknown. A hotel pool is unlikely to have a diving tower, but that inference cannot establish a negative.
- Keep physical features separate from current access. An accessible shower says nothing about entering the water. A 25 m basin does not guarantee a lane today. Distinguish ticket sales, water exit, opening hours and bookable sessions.
- Automate repeatable checks in the existing collector. Test the correct source, hidden or changed evidence, an outage and an unaffected neighbouring venue. Preserve supported facts and their original check dates on failure. Respect expiry and fresh closures. Never renew a timetable from stale evidence.
- Verify the actual visitor filter and the wording. Preserve covers and [image credits](reviewed-photo-attribution.md). Record the facility, exact public URL and observed failure for unresolved sources.

The [Åland review](aland-filter-review-2026-12-12.md) shows why counts differ. Ten venues had 41 positive amenity answers. A temporary repair at Mariebad suppressed one in the directory. Eckerö's accessibility evidence covered the service building. Its five booking choices did not prove daily availability.

## Verify once where possible

| Check | When to run or reuse it |
| --- | --- |
| Local development | Use the [verification guide](verification.md) for focused checks. Record the SHA, test date, fixtures and result. Repeat affected checks when code, dependencies, inputs or date boundaries change. |
| Lenovo source replay | Run early using an isolated verification account. Confirm the final URL, response and actual importer output. Reuse a relevant passing replay while the inputs and evidence remain current. A Windows result can differ from the publisher's network. |
| GitHub | Verify the exact candidate against current main. CI provides a clean build and a shared record of the checks. Let required checks finish. Reassess if the head or base changes. |
| Production | Verify each deployment and the public result. A successful test cannot establish which runtime or catalogue visitors received. |

## Release and hand back

1. Confirm scope, compare with the last published baseline and record what stays out. Save the relevant before-values privately because older public releases can be retired quickly.
2. Merge only the checked head. Record original commit IDs for combined changes. Confirm the merged tree matches the reviewed changes. If a check fails, identify the affected batch and keep it out until resolved.
3. Track the Pages deployment and [collector activation](../deploy/collector-release/README.md) separately. Confirm the active runtime revision. A job already running can finish on the previous runtime.
4. Check the affected market's next successful publication. Read its public current pointer, fetch the exact referenced catalogue, and compare changed fields, timestamps and preserved records. Open the public market page in a fresh browser and exercise the relevant filters.
5. Report the PR, merged SHA, deployment result, market release ID, live link and outstanding limitations. If activation or verification fails, follow the release guide's recovery procedure and report the last confirmed state.
6. Confirm integration and inspect the worktree for unpublished work before cleanup. Send an explicit handback so the market lead can start from updated main.

Keep credentials, private host details, access instructions, chat links and raw operational logs out of shared documentation and PRs. Use the approved private runbook for access.
