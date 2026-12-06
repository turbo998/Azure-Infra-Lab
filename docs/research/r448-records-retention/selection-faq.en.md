# R448 · Enterprise records: history retention is not disposal authorization

**Finding:** Expired technical retention does not release a legal hold, erase analytical copies or approve disposal. Separate the business records/hold workflow, validated immutable archive and mutable analytical serving layer before selecting Fabric, Databricks, Snowflake, AWS or GCP.

Provenance: **synthetic**, `independently_reproduced=false`; whole-day evidence fixtures only. No real documents, storage-policy changes, legal certifications or deletion. [Workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). AI-assisted planning guide; not legal advice.

## 1. What business decision does this support?

A finance/audit team must preserve approved case records, support authorized analysis and demonstrate controlled disposition. Records/legal owners define classification, retention trigger/duration, active holds, authorized recipients, export controls and disposal proof. Analytics owners track extracts, historical copies, snapshots, caches and derived indexes.

The 365-day duration is an editable synthetic technical example, **not one statutory year or a regulatory recommendation**. The whole-day planner does not compute native expiry timestamps or validate cloud policy limits. Zero record age is valid; an unknown duration or hold is not zero. Resolve conflicting retention, litigation and privacy requirements with qualified owners rather than a calculator.

## 2. How is the reference architecture separated?

The source records workflow owns record identity, approved versions, hold instructions and disposition evidence. A separately validated archive preserves the designated immutable record version. Minimized analytical derivatives feed the selected lakehouse/warehouse and semantic layer; they have their own access, retention and deletion controls. An AI explanation may summarize authorized evidence but cannot release a hold or dispose a record.

Mutable analytical tables and governed history serve different purposes from a protected archive. Do not apply an untested object immutability policy directly to active analytical storage and assume all table operations remain valid. A source archive lock does not automatically govern exported files, BI snapshots or vector indexes.

Microsoft Purview retention policies/labels document specific Microsoft 365 workloads and in-place retained copies [2]. Do not assume those labels automatically enforce an external analytical table or object archive. Validate the actual supported workload, license, policy scope and retained-copy locations.

## 3. How do five platform paths compare?

| Candidate serving path | Archive/control pattern | Boundary to verify |
|---|---|---|
| Microsoft Fabric | Approved records workflow + separately validated Azure Blob immutable archive + minimized Fabric serving | Azure supports time-based retention and legal holds with container/version-specific scope [1]. Validate feature support and archive/OneLake derivative policies separately. |
| Azure Databricks | Approved records workflow + validated Azure object archive + governed analytical derivatives | Databricks documentation explicitly says not to use table history as long-term archival backup [3]. Retrieved history docs are AWS-specific; Azure feature/connector support is unverified here. |
| Snowflake | Approved records workflow + validated archive + warehouse serving | Time Travel is bounded historical query/restore functionality [4], not evidence that the case's immutable-record/legal-hold contract is enforced end to end. |
| AWS composition | Approved records workflow + S3 Object Lock + analytical serving | S3 retention/legal holds protect selected object versions; new versions/delete markers are a different lifecycle [5]. Validate versioning, mode and permissions. |
| GCP composition | Approved records workflow + Cloud Storage retention/holds + analytical serving | Bucket Lock prevents removing/reducing a locked policy; object-level retention/holds need their own scope review [6]. GCP coverage is official search excerpts; full fetch failed transport. |

This is a control/serving bill of materials, not regulatory certification or identical semantics across vendors. Protected content, catalog metadata, derived summaries and downstream copies require explicit scope decisions.

## 4. What does the local review planner check?

Inputs are reported whole-day record age, a positive reviewed technical duration, hold state (`clear`, `active`, `unknown`) and policy/copy evidence (`pass`, `unknown`, `fail`). `remaining days = max(0, policyDays − ageDays)` describes only the configured day-bucket example.

An active hold blocks even after the duration elapsed. Failed policy/copy evidence blocks; unknown hold/evidence remains incomplete. Before the duration, retention has not elapsed. At or after the duration with reported evidence complete, the only result is **records-owner disposal review required**, never deletion approval. The original cloud object/version, real expiry timestamp, lock scope and hold authority are not inspected.

The planner's numerical bound is an implementation guard, not a native cloud policy range. Providers can use different triggers, version creation clocks and hold/retention combinations; map them in the approved production contract. Never shorten/remove a locked production policy based on this page.

## 5. What TCO and operational evidence must be compared?

Use the same seven monthly quoted subtotals: compute, storage, ingestion, network, BI, AI and operations. Include archive versions/retained copies and storage transactions in storage; extraction/export charges in ingestion/network as appropriate; records application subscriptions, review labor and support in the operations subtotal under a consistent scope. `TCO = R × (H + D) + M`; D is extra dual-run months and M migration/validation.

The conservative model duplicates the whole recurring subtotal during dual run and excludes tax, FX, discounting and growth. Fixed-horizon costs cannot predict an indefinite legal hold; unknown hold duration or retained volume is not a zero-cost exit. Quote the original protected archive and new serving copies during migration, not only the destination warehouse.

Test locked/unlocked behavior in an authorized nonproduction setting, separate content/version protection from mutable metadata, verify hold propagation and disposition proof across the copy inventory, and measure access/query latency separately from downstream purge completion. None of these production tests was performed here; there are no purge-latency, savings or legal-compliance bars.

## 6. What evidence is needed before procurement or disposition?

Require the signed records classification/retention/hold contract, exact policy/lock/identity scope, version/content inventory, custody and access evidence, source/derivative copy map, authorized hold-release/disposition workflow, recovery tests and complete regional quotes. Records/legal, privacy/security, archive operations, analytical owners and procurement approve their separate controls.

**Sources — accessed 2026-12-07:** [1] [Azure Blob immutable storage overview](https://learn.microsoft.com/azure/storage/blobs/immutable-storage-overview), Microsoft Learn fetch; [2] [Purview retention policies and labels](https://learn.microsoft.com/purview/retention), fetched workload/in-place retention guidance and official scope search; [3] [Databricks table history](https://docs.databricks.com/aws/en/tables/history), official AWS-specific archive warning; [4] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel); [5] [Amazon S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html); [6] [Google Cloud Bucket Lock](https://docs.cloud.google.com/storage/docs/bucket-lock), official current search excerpts, full fetch failed transport.

**Confidence:** High for the cited technical scope distinctions; medium for GCP excerpt-only coverage and cross-platform composition. Legal applicability, live lock/hold enforcement and disposal completeness are not certified. **Verified on 2026-12-07:** confirm current contracts, documentation and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment.
