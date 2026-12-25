# Enterprise Data+AI scenarios and five-platform selection workshop · 2026-12-25

[中文](README.md) · [Canonical bilingual Data Lab package](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225) · [Fabric learning path](https://github.com/turbo998/microsoft-fabric-learning-plan/blob/main/deep-dives/enterprise-data-ai-20261225.en.md)

For Cloud & AI Solution Architects. Define the business outcome, separate data/control planes, then run same-metric PoCs and complete horizon quotations. Historical simulation claims are not vendor evidence. Public sources and explicitly synthetic budgets are separate; cloud performance is unmeasured.

| Study | Customer decision | Canonical guide |
| --- | --- | --- |
| Retail member analytics and questions | Reuse Power BI/OneLake, Unity Catalog or Snowflake metrics; keep online recommendation separate | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-member-analytics-governed-questions-selection-faq.en.md) |

## Review retail analytics in four steps

1. **Business contract:** define member keys, order grain, net sales/returns/calendar and visible stores. Separate identity management, analytical questions and online recommendations.
2. **End-to-end architecture:** sources→bronze raw data→silver orders/member mapping→gold metrics→semantic layer→read-only questions. Recommendations consume approved features through independent application serving.
3. **Candidates:** evaluate Fabric first for mature Power BI/OneLake, Genie for Unity Catalog, Cortex Analyst for Snowflake, and native paths for Google/AWS. Ontology, Chat/Agent mode and BI dataset permissions are not one capability.
4. **Acceptance and cost:** test effective users, metrics/periods, freshness, language and peak load separately. Include compute, storage, ingestion, networking, BI, AI, support, migration and overlap. Blank is not zero; incompatible billing units do not establish a performance ratio.

### Three current public contracts to explain

- Fabric Data Agent concepts says GA, while ontology and selected semantic-model configurations/templates remain Preview. Qualify maturity per feature.
- Fabric Data Agent does not directly read PDF/DOCX/TXT, and its current guide states no non-English question support. Chinese learning content is not Chinese product acceptance.
- Current Databricks docs use Genie Agents; structured Chat and configured Agent-mode document/tool paths differ. A renamed product does not prove customer deployment.

Sources and limitations are in the [canonical FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-member-analytics-governed-questions-selection-faq.en.md); SVG, interactive H5 and seven cards are in the [study assets](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/retail-member-analytics-governed-questions).

## Solution review checklist

- [ ] Agree one metric/order/member/calendar contract
- [ ] Separate data flow from identity, policies, versions, audit and budgets
- [ ] Give read-only questions no CRM-merge, marketing or order-write authority
- [ ] Test the same questions under three effective roles and denied access
- [ ] Qualify GA/Preview, region and language per actual entry point
- [ ] Obtain cloud latency, throughput and horizon quotations from the customer PoC

This repository curates the workshop without copying Data Lab code. No internal slides, customer data or credentials are published. AI-assisted public-source synthesis.
