# R452 · Customer 360: one candidate is not identity or CRM merge authorization

**Finding:** Analytical profile unification, field-winner selection, household grouping and authoritative CRM record merge are different operations. A single reported candidate still requires identity-steward review; candidate counts do not measure match precision or authorize customer activation.

Provenance: **synthetic**, `independently_reproduced=false`. [Stewardship/TCO workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). No real customer data, native match/unification, CRM merge, consent inheritance or customer activation.

## 1. What business decision does this support?

A customer-data team wants a Customer 360 view across CRM, loyalty and commerce without treating every shared contact point as one person or writing analytical matches back to CRM automatically. Define person/account/household grain, legal entity and recipient scope, source identifiers, stable crosswalks, field provenance, match review, consent and downstream dependency versions.

An email/phone/address candidate is a review signal, not identity proof or authentication. Household clustering is distinct from merging people into a single identity. The local planner reports only candidate cardinality and reviewed evidence, not similarity scores, true/false matches or source permissions.

## 2. What does native analytical unification actually update?

Customer Insights - Data distinguishes running matching conditions only, updating unified profiles, and updating unified profiles plus dependencies [1]. Matching-only does not update the unified profile; profile-only does not immediately rerun dependent segments/measures/enrichments, which follow their schedule. Do not treat one successful job as proof every dependency is current. The matching-only option is not offered for a single selected table.

Unified fields can use importance/recency winner policies. Field-by-field first-non-null selection can mix related address components; grouping related fields chooses a group winner instead [2]. That is attribute integrity, not proof of personal identity.

Default CustomerId is system-generated. Optional input-based generation depends on selected fields and source-table ordering; changed inputs/source can change the resulting ID [2]. Avoid treating mutable email/phone/address or an analytical key as a globally permanent CRM identity. Maintain a versioned crosswalk and review identity-affecting changes.

## 3. Why is CRM merge a separate control-plane operation?

The referenced Dataverse admin merge flow covers Account, Contact and Lead records, choosing a master and fields. The subordinate is **deactivated**, and the master inherits subordinate child records [3]; it is not generic physical deletion or an arbitrary-table operation.

The admin guidance describes ownership/sharing/access-team consequences. Former subordinate owners/users can retain access to the merged master in documented scenarios even without appearing in a master team subgrid [3]. Do not use the subgrid alone as access evidence or assume the analytical field winner preserves the old security boundary.

An identity/CRM owner validates related records, sharing, consent, audit/retention, supported entity/merge path and reversible correction procedure before any operational change. This workbench performs no merge, sharing change or source-record deactivation.

## 4. How should the five architectures be selected?

| Candidate | Reference path | Fit / boundary |
|---|---|---|
| Microsoft Fabric | Approved CRM/CDP output → curated identity crosswalk → scoped Customer 360 BI | Microsoft-centered CDP/BI; Customer Insights unification is a separate source capability, not automatically a Fabric CRM merge feature. |
| Azure Databricks | Approved multi-source identity evidence → lakehouse stewardship → BI | Complex event/provenance normalization; an approved resolver/steward workflow must define identity semantics. |
| Snowflake | Approved source/crosswalk data → governed customer warehouse → BI | Warehouse-centered Customer 360; candidate ranking cannot substitute for authorized CRM merge or consent. |
| AWS composition | Approved sources → identity/stewardship evidence → analytical serving | AWS-centered enterprise platform; explicitly validate resolver, authorization, transfer and operational ownership. |
| GCP composition | Approved sources → curated crosswalk/evidence → analytical serving | GCP-centered enterprise platform; quote approved identity workflow, data governance and BI separately. |

These are candidate compositions, not equivalent native matching engines, verified regions or precision rankings. No platform choice resolves a failed anchor, conflicting field provenance or unverified source/recipient scope.

## 5. What does the planner verify and what belongs in TCO?

Enter an explicit whole candidate count, anchor evidence (`pass/unknown/fail`), source/recipient scope evidence and field-conflict state (`clear/detected/unknown`). Failed anchor/scope blocks review; detected conflicts require resolution; unknown evidence remains incomplete. Zero candidates requires steward review, not new-record creation; one requires single-candidate review; multiple require ambiguity review. No result approves a match, merge or message.

All evidence is reported, not actively enforced. A count of zero from an unverified search scope is not a verified absence; blank/null is not zero. Numerical bounds are implementation guards, not vendor limits.

Fill seven monthly USD subtotals: compute, storage, ingestion, network, BI, AI and operations. Consistently include source CRM/CDP/MDM allocation, identity history/crosswalk retention, privacy/access review, stewardship labor, dependency refresh and correction/audit work. `TCO = R × (H + D) + M`; conservative dual run duplicates the recurring subtotal. Excludes tax, FX, discounting and growth; no precision, false-merge rate, savings or real quote was measured.

## 6. What acceptance evidence is required?

Require the signed identity/grain/scope contract, representative labeled match review, shared-contact/household cases, field-group integrity, key-change crosswalk, source/recipient access tests, CRM related-record/sharing consequences, consent/retention reconciliation and dependency freshness. Measure extraction, match-job duration, BI query and steward correction separately; a smaller profile count or faster job is not accuracy.

**Sources — accessed 2026-12-07:** [1] [Update unification settings](https://learn.microsoft.com/dynamics365/customer-insights/data/data-unification-update), fetched run modes and dependency behavior; [2] [Unify customer fields](https://learn.microsoft.com/dynamics365/customer-insights/data/data-unification-merge-tables), fetched winner/group policies, clusters and CustomerId generation; [3] [Dataverse: Merge data](https://learn.microsoft.com/power-platform/admin/merge-data), full fetch covering master/subordinate behavior and ownership/sharing/access-team scenarios.

**Confidence:** High for cited native workflow distinctions; medium for proposed cross-platform composition pending source/region/access validation. Identity correctness, live merge behavior and permissions were not tested. **Verified on 2026-12-07:** confirm current documentation, licensing and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment.
