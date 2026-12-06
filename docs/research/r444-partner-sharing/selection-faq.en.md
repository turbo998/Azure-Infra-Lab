# R444 — B2B partner analytics sharing: scope, aggregation and revocation FAQ

[中文](selection-faq.zh-CN.md) · [Release/TCO workbench](workbench.en.html) · [Seven cards](cards.en.html) · [Architecture](architecture.svg)

Reference design for retailer/supplier sell-through analysis, joint campaign measurement and partner performance reporting. Verified 2026-12-07 BJT. **Synthetic evidence-state fixtures only; no anonymization, legal compliance or revocation-latency guarantee.** AI-assisted; data owners, security, privacy/legal and procurement must review real releases.

## 1. Executive summary: sharing and clean-room collaboration are not equivalent

Choose between a deliberately curated partner dataset and controlled collaborative computation. A shared storage object can grant broader access than the invited person's job role. A clean room can constrain approved computations, but output policy, purpose and downstream copies still require review.

Fabric external data sharing is not a drop-in substitute for a clean room. Its documented mechanism grants read-only access across tenants; consumer governance is separate and the provider cannot control which consumer users receive access [S1]. If the contract requires named-person or row-level provider control, redesign the release boundary rather than assuming provider RLS follows the share.

A minimum aggregation-cell policy is one control, not proof of anonymization. The local planner can request suppression or further review; it never authorizes disclosure.

## 2. What data-flow and entitlement contract is required?

Define purpose, parties, approved columns/grain, identity/join-key custody, residency, output recipients, retention and revocation responsibilities. Minimize data before sharing; pseudonymous IDs must not be described as anonymous by default. Do not include raw customer identifiers in the demo or release.

Map source → approved dataset/computation → outputs → caches/exports → retention/deletion. Specify whether the consumer may persist outputs, redistribute them or combine them with other data. Revoking source access cannot be assumed to erase already exported results.

Cross-organization sharing, sensitive information or profiling may need a deeper privacy/legal assessment. This guide is review preparation, not a formal DPIA or legal interpretation. Record decision owner, evidence, policy version and contractual restrictions.

## 3. What are the five candidate collaboration patterns?

![Five alternative collaboration paths preserve purpose, recipient and output-review boundaries](architecture.svg)

| Candidate | Verified pattern / proposed composition | Selection boundary |
| --- | --- | --- |
| Microsoft Fabric | External sharing creates a read-only cross-tenant OneLake shortcut; consumer governance does not automatically inherit provider controls [S1] | Curated datasets only where the broader receiving-tenant access model fits the contract; not assumed equivalent to controlled clean-room execution. |
| Databricks | Clean Rooms use approved notebook execution and governed shared assets; retrieved docs require all collaborators to have suitable Databricks workspaces [S2] | Candidate for engineering-led collaboration when all parties meet platform requirements; docs retrieved are AWS-specific, not Azure-region certification. |
| Snowflake | Data Clean Rooms define data providers, analysis runners, templates and policies; documented provider edition requirements differ from runner requirements [S3] | Candidate for warehouse-centered collaboration; check every party's edition and activation/output policy. |
| AWS | Clean Rooms provide configurable analysis rules/output constraints and audit support [S4] | Candidate for AWS-centered partner ecosystems; separately validate permitted queries, identity and result handling. |
| GCP composition | Selected warehouse + approved query gateway/output controls | An explicit reference composition, not a verified native clean-room equivalent. Selected services and identity/output guarantees require separate evidence. |

The comparison is a shortlist, not certified feature parity. SVG boxes use text labels, not substitute vendor icons; arrows denote proposed flows. No service is credited with automatic legal compliance.

## 4. What does the release workbench test, and what TCO matters?

The [workbench](workbench.en.html) records purpose approval, recipient scope, revocation evidence and a synthetic minimum-cell policy:

```text
tenant-wide recipient scope → redesign scope
purpose/revocation failed → block release review
any unknown evidence → incomplete
cell population < reviewed minimum → suppression review
otherwise → release review required, NOT disclosure approved
```

The illustrative minimum of 10 is editable, not a legal threshold. The tool does not execute joins, suppress actual query output, protect against repeated/differencing queries or enforce authorization. A large cell cannot override unknown purpose or failed revocation evidence.

Quote compute, storage, ingestion, networking, BI, AI and operations per candidate. Include partner onboarding/edition costs, cross-region execution, output persistence, policy review, audits and fully loaded labor. Add migration/validation and extra dual run via the [R440 formula](../r440-revenue-close/selection-faq.en.md). Unknown is not zero; the USD model excludes tax, FX, discounting and growth.

## 5. What pilot evidence demonstrates an enforceable sharing boundary?

Test permitted and denied recipients, unauthorized queries/notebooks, row/column exposure, permitted outputs and export paths. Validate actual tenant boundaries and provider/consumer responsibilities; a successful invitation is not proof of restricted onward access.

Review joins, overlapping cohorts and repeated queries for disclosure risk; use privacy specialists to select appropriate controls rather than treating minimum cells as sufficient. Test source revocation, active jobs, consumer shortcuts, cached outputs and exported copies separately against approved contractual deadlines.

Measure query latency, execution region, egress, policy-review effort and billed usage with disclosed workload and repeats. **This round measures none of those cloud behaviors or privacy outcomes.** All such observations remain null; no SLA or privacy-risk percentage is invented.

## 6. How do architects reproduce and govern this round?

From the repository root:

```powershell
node .\docs\research\r440-revenue-close\build.cjs
node .\docs\research\r444-partner-sharing\build.cjs
node --test .\docs\research\r440-revenue-close\calculator.test.cjs .\docs\research\r444-partner-sharing\release.test.cjs
git diff --check
```

The generator validates four independent synthetic states before sealing `report.json`. Every 900×1125 card includes its digest. The offline workbench performs no sharing, query, export, identity lookup or permission modification.

**Sources, retrieved 2026-12-07 BJT:** [S1: Fabric external sharing](https://learn.microsoft.com/fabric/governance/external-data-sharing-overview), full page; [S2: Databricks Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms), requirements and approved-code excerpt; [S3: Snowflake Data Clean Rooms](https://docs.snowflake.com/en/user-guide/cleanrooms/overview), requirements and roles excerpt; [S4: AWS Clean Rooms](https://docs.aws.amazon.com/clean-rooms/latest/userguide/what-is.html), overview and controls excerpt.

High confidence in these retrieved architectural boundaries; the GCP composition is not service-certified. Recheck region, edition, billing and contracts using the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and selected vendor tools. Privacy/legal approval remains independent of platform selection.
