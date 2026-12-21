# Release Notes

All notable changes to TimeSync are recorded here, newest first.

**Versioning:** `MAJOR.MINOR.PATCH` — MINOR when a release adds a new capability (even alongside fixes), PATCH when it's fixes only. Dates are when the release was committed/deployed.

---

## v1.7.5 — 2026-12-20

**Fix: entries deleted after "Copy Last Week" came back on submit.** Reported by Gururaja (18 Dec): after copying last week, a day's copied entries replaced by a PTO entry reappeared in the Submit confirmation and were submitted, so the day showed more than 8 hours (one showed 15.5). Copy saves the copied hours at once, but the autosave never sent a cell that had been cleared, and `PUT /timesheets/me/:weekStart` only updates the cells it is sent, so the old hours stayed saved. Cleared or removed entries are now sent as an explicit 0 (with an empty comment, which the API stores as no comment), so they stay deleted and the Submit popup shows exactly what will be submitted. Saves still on their way now land before Copy, before Submit opens, and before Confirm & Submit, and each save goes to the week (or day) it was made in. Same fix in the Fortnight, Monthly and Daily views. "Copy previous period" in Fortnight/Monthly now shows the copy at once instead of after a reload. The Daily view could not save at all on a week with no week notes (the API refused `null`); fixed. Fixed by Nideesh Kayal in the Vivid Express container (`2656e10`) and brought back here unchanged.

---

## v1.7.4 — 2026-12-01

**New: welcome email on account creation.** Raised by Operations after the 27 Nov stand-up: new hires and transfers had no automated "you're set up" notice, so HR had to tell each person by hand that their account existed. Every account created — whether through the single Add User form or a bulk import — now gets an email with the application login URL, their login ID (work email), their reporting manager's name, and the right next step for their password: the current default password with a prompt to change it where password sign-in is allowed, or a note that sign-in is via SSO where it isn't (matches each deployment's `PASSWORD_LOGIN_ENABLED`/`PASSWORD_LOGIN_ALLOWED_EMAILS` setting). Includes the two support contacts for technical vs. application questions. A re-imported existing account (bulk import's update path) does not get a repeat email. See `services/mailer.ts` / `services/welcomeEmail.ts` and the new `SMTP_*` / `APP_URL` settings in `backend/.env.example` — without an SMTP relay configured, the email is logged instead of sent, so this works unchanged in local/demo setups.

---

## v1.7.3 — 2026-11-24

**New: exceptions to Google-only sign-in.** With password sign-in off, the accounts listed in `PASSWORD_LOGIN_ALLOWED_EMAILS` can still sign in with a password, for example a shared administrator account with no Google mailbox. The login page shows its password form again when any account may use it. The shared default password is never accepted for these accounts, so listing one doesn't reopen it to anyone who knows that password. Everyone else still signs in with Google.

---

## v1.7.2 — 2026-11-23

**Security: password sign-in can be turned off.** Every new account starts with the same default password, and there's no way yet to change it, so anyone who knew it could sign in as anyone. The backend setting `PASSWORD_LOGIN_ENABLED=false` now refuses password sign-in, and the login page hides its "use your password instead" link. Production runs with it off, so everyone signs in with their Google account. Local and demo setups are unchanged. Needed before Expense Reporting goes live behind TimeSync's sign-in (the Vivid Express container).

---

## v1.7.1 — 2026-11-19

**Fix:** Pillar and Sub-Pillar were only visible in the Monthly and Fortnight timesheets. The **Columns** button now appears in the Weekly and Daily views too — as columns next to Project / Task in Weekly, and as labelled values under each task's name in Daily — and one choice covers all four views. Reported while setting up the Paessler project.

---

## v1.7.0 — 2026-11-12

**New: Pillar and Sub-Pillar on tasks.** Each task can now be tagged with the kind of work it is — a Sub-Pillar such as "Opkey Automation", which belongs to a Pillar such as "Quality Assurance". Super Admins keep the list under **Settings → Pillars**; Project Admins pick a Sub-Pillar per task on a project's **Tasks** tab, next to Billable. Employees don't enter anything new. Tagging the task rather than the project means one project can still hold both engineering and QA work.

**New: Columns button on the Monthly and Fortnight timesheets.** Adds **Pillar** and **Sub-Pillar** columns next to Project / Task. Off by default, remembered per device; with them on, the grid scrolls sideways and Project / Task stays pinned on the left.

**Fix:** columns scrolled under the pinned Project / Task cell in the Monthly/Fortnight grid showed through its translucent tint and through the grid's left padding.

See **The grid** (Section 1.2) and **Managing projects & clients** (Section 3) in the User Manual.

---

## v1.6.0 — 2026-11-01

**New: Weekly Summary by Employee and Daily Timesheet reports.** Built from an SVP Operations request after reviewing M/I Homes client-billing examples — he'd been hand-building both formats in Excel every month to get client sign-off on billed hours. Weekly Summary by Employee groups billable hours under each employee (name + job title) and then by month, with a subtotal row, matching the summary format used for client billing. Daily Timesheet generates one printable, signable sheet per employee per week — day-by-day hours split billable/non-billable, employee/manager details, and blank signature lines — with the PDF export printing one full page per sheet in the same layout that used to be built by hand. Both are capped to a sane number of rows/sheets by default so an unfiltered export doesn't run away.

**New: customizable report columns.** On any of the dynamic-column reports (Timesheet Summary, Approval Compliance, Missing Timesheets, Overtime, Audit Trail), a **Columns** button next to the export buttons lets you hide columns you don't need and reorder the rest — remembered per report type on your own device, and carried through into whatever you export (PDF/Excel/CSV), not just the on-screen table.

See **Reports & analytics** (Section 7) in the User Manual for both.

---

## v1.5.0 — 2026-10-23

**New: per-client holiday calendars, replacing the single global calendar.** Previously every employee saw the same one company-wide holiday list regardless of who they worked for. HR/Super Admin can now create any number of named, color-coded calendars and assign one to each client (the same calendar can cover several clients, but a client only ever has one at a time) from the Projects page's Clients tab. An employee only ever sees the calendars for clients they actually have a project under — nothing more — so a day covered by more than one of their calendars shows a colored dot for each one, instead of a single generic highlight. See **Holiday Calendars** (Section 5) and **"Your holiday calendars"** (Section 1.4) in the User Manual.

All existing holidays were preserved during the migration — carried forward onto a new "Vivid Edge Corporate Calendar," automatically assigned to the Vivid Edge client, so nothing already on the calendar was lost or changed in how it behaves by default.

---

## v1.4.0 — 2026-10-09

Follow-up pass on the 6 Oct QA log's remaining "Enquiry" items, plus one new standing feature.

**New: a standing "Time Off & Admin" project.** There was previously no answer to "how do I log a leave day?" short of picking an unrelated project. Every employee (existing, backfilled; new, automatic from here on) is now a member of a non-billable, never-expiring project with PTO / Jury Duty / Meeting / Admin tasks — single-create and bulk-imported users are enrolled the moment they're created.

**New: Approvals > All Timesheets.** A Project Admin or HR/Super Admin can now search any in-scope person's (or multiple people's) timesheets by status and date range, including past, already-decided periods — not just what's currently sitting in their own Pending/Approved/Returned queue. Scoped server-side: Super Admin/HR Admin see everyone, a Project Admin sees only people who share a project they administer.

**Fixes**
- Daily view's submit button used a native, unstyled browser confirm and was labeled "Submit week"; now uses the same confirmation modal as Week View and is simply labeled "Submit."
- Schedule Report's Cancel button bypassed the form-reset logic, and even the already-fixed paths never cleared the cadence/recipients fields — a reopened "new" report still showed the last one's values. Both now reset fully.
- The Map Columns step's dropdowns were display-only (no `onChange`, nothing read the selection) — a correction there never stuck and never changed what actually got imported. Now controlled and genuinely applied at commit time.
- Removed the in-page Users/Projects toggle on the Bulk Upload wizard — each entry point (from the Users screen or the Projects screen) now only ever runs its own import, instead of being able to wander into the other type mid-flow.
- A project's **Edit** and **Members** row actions opened the identical modal, just defaulting to a different starting tab, with nothing stopping you from reaching every other tab from either one. **Members** now opens a focused, members-only dialog; **Edit** still opens the full modal.

**Confirmed already correct (no change needed):** duplicate delegate+date-range rejection, a holiday with the same name but a different date (intentionally still allowed — only an exact name+date duplicate is blocked), and approval notifications including the timesheet code.

---

## v1.3.0 — 2026-10-09

QA retest log (6 Oct) — approvals visibility, delegation eligibility, project permissions, bulk import mapping, report pagination.

**Root cause fix:** the "Add a project/task" picker offered every active project org-wide to Super Admin/HR Admin instead of only ones they're actually assigned to, and a cell the server rejected (project window closed, hour cap exceeded, missing note) stayed visible in the grid as if it had saved until the next reload. Together these explained two separate-looking reports: Super Admin/HR Admin unable to submit their own timesheet, and a week over the 70h hard cap still submitting. Project pickers now respect real membership for every role, and a rejected save corrects the grid immediately.

**Approvals**
- Super Admin's Approved/Returned tabs now show org-wide history instead of only timesheets they personally acted on, so a Project Admin's approval is actually visible to oversight.
- Added a "View details" action so an approver can see a timesheet's real day-by-day entries before deciding, instead of approving/rejecting blind.
- Pending/Approved/Returned filters no longer leak across tabs.
- Impersonate confirmation is a proper modal instead of a native, URL-exposing browser `confirm()`.

**Delegation**
- The proxy picker is now backed by a real eligibility check (Super Admin, or a real per-project admin) instead of the full user directory, and shows why each person qualifies.
- Duplicate/overlapping delegate + date-range nominations are rejected with a clear message.

**Projects**
- The Tasks tab had no permission gating at all — anyone could see live-looking edit controls, and a rejected status change failed silently as if it had worked. Both fixed.
- Switching projects without closing the modal carried over the previous project's unsaved draft text into the new one.
- Added Name/Start date/End date editing to the Overview tab — the backend already supported it, nothing in the UI exposed it.
- Bulk Import is now HR Admin/Super Admin only (matching Users import), not Project Admin.

**Bulk import**
- The Map Columns step defaulted selections by *position* against an incomplete, outdated field list — fixed to match by real column name against the complete list, which also restores the missing Start Date/Status/Sub-task Name/Project Admin options.
- Review & Confirm row numbers no longer count the header row (was off by one).

**Reports & notifications**
- Added pagination to large reports (Audit Trail, Timesheet Summary, Approval Compliance).
- Approval notifications now include the timesheet code (e.g. "TS-2026-191") so they're distinguishable instead of all reading the same.

---

## v1.2.1 — 2026-10-02

Submission-blocker fixes reported directly off production data.

- Fixed a false "comment required" block on Monthly/Fortnight submit — the period view summed each week's *isolated* comment check instead of the real "one comment anywhere in the period" rule the backend actually enforces.
- Fixed inability to remove or zero out a timesheet entry once its project had closed or its active window had passed — a 0-hour correction was being rejected by the same rule it was trying to clear, so a stale entry could never be deleted.
- Fixed Monthly/Fortnight submit failing entirely when one week in the period was already approved — it now submits the remaining weeks instead of rejecting the whole batch.

---

## v1.2.0 — 2026-09-30

Delegation feature, report/export parity, and an authorization fix.

- Reports: the on-screen preview now matches the PDF/Excel/CSV export for every report type (previously every report was forced into Project Utilization's chart shape).
- Timesheets: added a "Download" button to the Monthly/Fortnight view, exporting the full period grid as Excel.
- Approvals: built the Delegation feature end-to-end (nominate a temporary proxy approver for a date range) — replaced an old delegate endpoint that recorded a proxy but never actually routed anything to them.
- Fixed a real authorization bug surfaced while building Delegation: a user who co-administers a project but holds a different global role (e.g. an HR Admin who is also a project's admin) was completely locked out of approvals, since routes were checking global role instead of real per-project admin status.

---

## v1.1.1 — 2026-09-29

13 bugs fixed from the first QA retest log pass.

- Bulk import (Users & Projects) always failed with a generic validation error — a content-type bug in the upload call.
- A newly created project could land outside the current filter/search, reading as "not created."
- The Projects and Clients tabs shared one search box, silently re-filtering each other.
- Added the missing Max hrs/day / Max hrs/week inputs to the Members tab.
- Added Bulk Reject (the backend endpoint already existed, unused).
- Duplicate holidays (same name + date) are now rejected instead of silently duplicating.
- Schedule Report's confirmation screen no longer shows stale state on reopen.
- Change History now shows role/department/manager names instead of raw IDs.
- Rejected timesheet entries (missing note, outside window, over a cap) now surface a toast instead of failing silently.
- Seed data: gave Super Admin a project membership so his own timesheet can actually be submitted.

---

## v1.1.0 — 2026-09-23

Monthly/Fortnight period views, holidays, and client-send, plus PDF and permission fixes.

- Added Excel-style Monthly/Fortnight grid views spanning multiple weeks, with a Compact view toggle and per-week color grouping.
- Added US federal holiday sync and a Holiday Calendar management page, with holiday columns highlighted in the grid.
- Added project-level "send timesheet to client" review/export flow with send history.
- Added optional Google sign-in and a Super Admin impersonation flow.
- Project Admins now also appear as team members on their own projects (roles are additive, not exclusive).
- Fixed unreadable PDF report exports (borders, zebra striping, formatted dates, real column widths) and branded every PDF with the Vivid Edge logo.
- Fixed the Approval Compliance report miscounting already-decided historical timesheets as pending/SLA-breached.
- Fixed the "Send timesheets to client" checkbox silently failing for non-admins (no error feedback) and, at the root, production 500s on that same action caused by MySQL's default VARCHAR(191) truncating audit-log data — widened the affected columns to `TEXT`.
- Added a branded PDF export of the user manual.

---

## v1.0.0 — 2026-09-10

Initial release: TimeSync timesheet, approval & reporting platform.
