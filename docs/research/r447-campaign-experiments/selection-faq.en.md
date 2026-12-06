# R447 · Campaign experiments: an observed difference is not a certified winner

**Finding:** Normalizing two assigned cohorts can reveal a descriptive conversion difference, but cannot prove a causal effect, reproduce native A/B confidence bands or authorize customer activation. Keep experiment ownership, contact-point consent and analytical access independent of platform selection.

Provenance: **synthetic**, `independently_reproduced=false`; aggregate fixtures only, no customer identities, journey execution or model/cloud benchmark. [Workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). AI-assisted architecture guide.

## 1. What business decision does this support?

A retail marketing team wants to compare two email journey variants using a defined business goal, not simply raw clicks. Define assignment, unique converted people, common outcome window/cutoff, late outcomes and exclusion rules. Consent and purpose owners define lawful collection/use and activation controls; an experiment owner defines allocation, power, stopping and inference methods.

The local fixture has 1,000 assigned people per arm, 100 versus 120 unique conversions: 10% versus 12%, an observed **+2 percentage points**. These are synthetic counts, not a measured campaign effect or forecast of additional sales. Explicit zero conversions are valid; a missing or zero assigned denominator is not a 0% result. Counts alone cannot verify randomization, disjoint identities, noninterference or consistent goal definitions.

## 2. What is the reference architecture and source authority?

Journey/CRM assignment metadata, interaction telemetry, business-goal outcomes and consent controls are distinct sources. Controlled analytical access joins a versioned experiment contract, deduplicates unique converted people, freezes a common cutoff and exposes aggregate evidence through the chosen analytical/semantic layer. A narrative can describe observed frequencies; rollout remains with the experiment/marketing owner and the source application.

Customer Insights - Journeys documents native two-variant A/B testing and its own confidence-band/winner lifecycle [1]. This local planner does **not** reproduce that algorithm or replace its native lifecycle. The separately documented Journeys–Fabric integration exposes generated interaction types in the Customer Insights Journeys folder [2]; do not assume ordinary Dataverse tables contain every interaction type or that absence of a type means zero events.

The integration article says Dataverse shortcuts use a delegated credential with System Administration permission, and data access through the shortcut uses that credential [2]. Therefore secure the workspace/OneLake/semantic model before sharing. Do not assume each viewer inherits the source application's contact-level access or send-consent checks. Verify the current integration's identity model rather than transplanting a different Dataverse Link setup recipe.

## 3. How do five analytical platform paths differ?

| Candidate | Useful fit | Boundary to verify |
|---|---|---|
| Microsoft Fabric | Customer Insights/Power BI estate and supported native interaction integration | Validate GA folder, available interaction types, delegated connection, analytical access, semantic refresh and distribution licenses. Native consent/experiment lifecycle stays in Journeys. |
| Azure Databricks | Existing engineering/experiment data products and a supported source export | Validate licensed export, cloud/region connector and governance; SQL scaling evidence cited in R445 is AWS-specific, not Azure certification. |
| Snowflake | Existing warehouse/marketing analytics and isolated serving | Quote source export, warehouse/serverless and BI separately; independently validate purpose, row access and aggregate release. |
| AWS composition | Existing AWS data products and compatible BI audience | Validate source export contract, attribution/cutoff and identity mapping; don't treat analytical access as permission to send. |
| GCP composition | Existing GCP analytical/semantic ownership | Validate source export and region support; quote analytical engine and BI platform/users separately. GCP evidence remains official excerpt-only coverage. |

These are reference compositions, not equivalent integrations or causal-analysis certifications. Cross-platform cost/serving sources and limitations are retained from [R445](../r445-bi-distribution/selection-faq.en.md).

## 4. What does the experiment workbench actually verify?

Inputs are two positive assigned cohort counts and nonnegative unique conversion counts no greater than each cohort. `rateA = convertedA / assignedA`; likewise B. `observed difference (pp) = 100 × (rateB − rateA)`. Unequal cohort sizes require normalization: 100/1,000 and 200/2,000 have the same rate despite different raw conversion counts.

Failed consent evidence blocks activation review; failed assignment/window evidence blocks inference review; any unknown evidence remains incomplete. Even all reported evidence passed permits **experiment-owner review only**, not a statistically significant winner or sending. There is no confidence interval, causal estimate, power calculation, multiple-testing correction or stopping rule; those fields are null.

Microsoft's A/B documentation warns that very small audiences can distribute unevenly [1]. Audience size alone is not proof of power. Reported assignment evidence is not independently verified here. Review selection bias, spillover, repeated peeking, late outcomes, tracking exclusions and business relevance with the approved experiment method.

## 5. How should consent, freshness and full TCO be accepted?

Customer Insights - Journeys consent is contact-point based; for email, purpose/optional topic and the configured enforcement model are checked immediately before sending. Sending and tracking purposes are distinct; product defaults are not legal recommendations [3]. Do not equate segment membership, a generic contact flag, analytical access or this page's evidence dropdown with consent approval.

Use the same seven monthly quoted subtotals and horizon for all candidates: compute, storage, ingestion, network, BI, AI and operations. Include licensed source exports in ingestion; include incremental/source journey subscriptions and support in the operations subtotal under the same accounting boundary. `TCO = R × (H + D) + M`; D is extra dual-run months, conservatively duplicating the whole recurring subtotal; tax, FX, discounting and growth are excluded. Do not double-charge the same BI/storage subscription or claim savings from conversion differences.

Measure interaction availability, delayed goals, cutoff reconciliation, semantic refresh and query latency separately. The integration documentation records GA on 2024-07-31 and a preview-folder removal date of December 7, without a year in that notice [2]. Confirm the applicable tenant/version and transition status; do not infer an imminent 2026 removal from the month/day alone. Do not delete production shortcuts from this reference. Live freshness, connector support, vendor prices and workload latency remain unmeasured.

## 6. What evidence is needed before rollout or procurement?

Require a versioned assignment/goal contract; disjoint-person and deduplication evidence; outcome-window and late-event handling; approved power/stopping/inference method; contact-point sending/tracking consent controls; least-privilege analytical access and exports; source/GA migration recovery; and complete regional quotes. Experiment owner, marketing, privacy/security, BI and procurement approve their respective boundaries.

**Sources — accessed 2026-12-07:** [1] [Customer Insights - Journeys A/B tests](https://learn.microsoft.com/dynamics365/customer-insights/journeys/real-time-marketing-ab-tests-in-marketing-journeys), full Microsoft Learn fetch; [2] [Journeys integration with Microsoft Fabric](https://learn.microsoft.com/dynamics365/customer-insights/journeys/fabric-integration), fetched integration/identity and transition guidance; [3] [Manage consent for email and other channels](https://learn.microsoft.com/dynamics365/customer-insights/journeys/real-time-marketing-email-text-consent), fetched contact-point/email/tracking guidance; [4] [R445 cross-platform serving and cost evidence](../r445-bi-distribution/selection-faq.en.md).

**Confidence:** High for the cited native product distinctions; medium for cross-platform compositions. Causal validity, live authorization, year applicability of the preview notice and deployment economics are not certified. **Verified on 2026-12-07:** confirm current documentation/contracts and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment.
