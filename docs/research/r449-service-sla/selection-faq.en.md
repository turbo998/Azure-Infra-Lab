# R449 · Customer-service SLA operations: wall-clock age is not native failure

**Finding:** A case's wall-clock age, KPI active duration, paused duration and native SLA status are different evidence. Preserve KPI instance/window and calendar versions before combining customer-service analytics with Fabric, Databricks, Snowflake, AWS or GCP.

Provenance: **synthetic**, `independently_reproduced=false`. [Reported-minute workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). AI-assisted planning only; no real cases, calendar changes, SLA mutations or escalation.

## 1. What business decision does this support?

A service manager wants comparable first-response/resolution evidence, realistic staffing discussions and authorized queue follow-up. The operational Customer Service application remains authoritative for SLA KPI instances, applicable starts, warning/failure times, pause/resume events and native statuses [1]. Analytics can flag evidence for an owner to inspect; it cannot infer contractual failure solely from a warehouse age column.

Define a single KPI/episode/window and cutoff, target-policy version, business/holiday calendar and time zone, source-native status, active/paused field semantics, extraction freshness and final-instance rules. One case can have multiple tracked KPIs [1]; a KPI-instance count is not automatically a case count. No breach percentage is calculated here.

## 2. How are the source, analytical and action planes separated?

The operational source controls cases, KPI timers, calendars and approved escalation. Authorized extraction preserves KPI IDs, timestamps, calendar/policy versions and native status. A curated evidence layer distinguishes unavailable/null durations from explicit zero and keeps event/window provenance. The analytical platform serves scoped operational BI or authorized AI explanations.

An owner follows an approved application workflow after reviewing the native record; this page does not send reminders, change case priority, pause/resume a KPI or reapply an SLA. A query result and source-native status can differ because of asynchronous field calculation or stale extraction; costs and a persuasive explanation cannot repair missing evidence.

## 3. What native SLA details must not be flattened?

In the current Customer Service guide, **Active Duration (min)** means active KPI time, while **Elapsed Time (min)** means time the timer was paused [1]. They are not interchangeable general wall-clock fields. Their population depends on KPI state; active calculation is asynchronous, final values are associated with the last instance after terminal state, and some instances created in Failure/Succeeded have null active duration. These fields do not apply to legacy SLAs.

Calendar changes do not automatically recalculate existing warning/failure times. Pause/resume, SLA/item updates or terminal recalculation can use a newer calendar; combining old pause calculations with new calendars can create complex mixed-version results [2]. Do not bulk pause/resume production cases just to make a report consistent. Preserve existing definitions and review a versioned migration with the source owner.

The local `eligibleMinutes` is a **reported same-window business-active measure with an approved mapping**, not a direct alias for either native field. The wall-minus-eligible gap is arithmetic only, not a measured split of holidays, out-of-hours or pauses.

## 4. How should the five platform paths be selected?

| Candidate | Reference serving path | Required boundary / fit |
|---|---|---|
| Microsoft Fabric | Approved Dataverse Link/exports → curated KPI evidence → semantic BI | Strong candidate for Microsoft-centered service BI; verify exact table availability, identity, freshness and separate analytical access. |
| Azure Databricks | Approved exports → curated lakehouse evidence → operational BI | Candidate for complex multi-source event/window normalization; native calendar/status authority remains in CRM. |
| Snowflake | Approved exports → governed warehouse evidence → BI | Candidate for warehouse-centered reporting; preserve KPI grain and nulls rather than treating every case age as failure. |
| AWS composition | Approved exports → lake/warehouse evidence → BI | Candidate when enterprise platform/skills are AWS-centered; quote approved movement, region and operational ownership. |
| GCP composition | Approved exports → analytical evidence → BI | Candidate when enterprise platform/skills are GCP-centered; quote source extraction, governance and BI separately. |

These are candidate compositions, not equivalent native connectors, verified regions, production latency or vendor rankings. Current Link to Fabric supports cross-region/geography, but that does not approve a jurisdictional transfer [3]. Workspace identity must be an application user in Dataverse; workspace admin alone is not enough for required capacity permissions. The current wizard selects tables and has a standalone Manage tables surface; do not assume every SLA table is supported, that all tables must be copied, or that source per-user access automatically protects the analytical workspace.

## 5. What does the workbench measure and what belongs in TCO?

Enter same-window whole wall minutes, reported eligible minutes, a positive reviewed budget and calendar/KPI evidence. Eligible minutes cannot exceed wall minutes. `gap = wall − eligible`, `remaining = max(0, target − eligible)`, `variance = eligible − target`. The synthetic 60-minute budget is not a universal SLA. At 59 minutes, one remains; at 60 or 61, the local result is owner budget review, **not native SLA failure**. Unknown/failed calendar or KPI evidence overrides that result. Blank/null is not zero.

Complete seven monthly USD subtotals: compute, storage, ingestion, network, BI, AI and operations; include the allocated source service application license/support and manual review scope consistently across all paths. `TCO = R × (H + D) + M`; duplicate the full recurring subtotal during dual run. Quote extraction, retained KPI history, semantic capacity, user licensing, security/admin work and calendar-version validation. Excludes tax, FX, discounting and growth; no prices, savings or ranking are fabricated.

Measure source-field availability, extraction/semantic freshness, query latency and owner-action delay separately. A fast query does not establish a correct timer, contractual compliance or improved first-response time; live values remain null in this report.

## 6. What acceptance evidence is required?

Require the source-native SLA/KPI/calendar contract, episode/window mapping, null/population rules, time-zone/DST and holiday cases, pause/resume/reapplication provenance, extraction and access evidence, source-to-semantic reconciliation and approved owner escalation workflow. Validate terminal-instance duplicates and calendar migration before publishing compliance denominators. Operations, service owner, security/privacy, analytics and procurement own separate approvals.

**Sources — accessed 2026-12-07:** [1] [Understand SLAs](https://learn.microsoft.com/dynamics365/customer-service/use/customer-service-hub-user-guide-case-sla), current Microsoft Learn full fetch covering KPI states, duration semantics, null/asynchronous population and legacy exclusions; [2] [Manage changes to customer service and holiday schedules](https://learn.microsoft.com/dynamics365/customer-service/administer/change-schedules), full fetch covering existing-instance recalculation and mixed-calendar scenarios; [3] [Link to Microsoft Fabric](https://learn.microsoft.com/power-apps/maker/data-platform/fabric-link-to-data-platform), fetched prerequisites, current identity/table-selection flow and cross-region/geography support.

**Confidence:** High for the cited native field/calendar distinctions; medium for candidate cross-platform architecture pending exact table/connector/region validation. No live SLA status or contractual compliance was verified. **Verified on 2026-12-07:** recheck current documentation, licensing and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment.
