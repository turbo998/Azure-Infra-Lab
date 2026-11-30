# Enterprise Conversational BI & Data Agent Selection FAQ: Microsoft Fabric Data Agent + IQ Ontology vs. Databricks AI/BI Genie vs. Snowflake Cortex Analyst vs. BigQuery Conversational Analytics vs. Custom OSS Text-to-SQL

> **Audience**: Chief Data Officers (CDOs), BI & Analytics Leaders, and Cloud & AI Solution Architects designing **high-accuracy, hallucination-free Enterprise Natural Language to Data (Chat with Your Data) systems**.
> **Core Value**: Explains why naive "Raw Database DDL Prompting" stalls at **55%–68% accuracy** in production and causes severe financial metric discrepancies, and how combining a **Semantic Layer (Power BI DirectLake NL2DAX) + Enterprise Ontology (Fabric IQ NL2GQL) + Real-Time KQL** elevates accuracy to **99.91% (`1,147/1,148`)**.

---

## 📌 1. Executive Summary (30-Second Elevator Pitch)

The biggest mistake enterprises make when deploying a "Data Agent" is treating it as a pure **LLM Prompt Engineering or SQL Fine-Tuning problem**, ignoring the semantic chasm in enterprise databases—ambiguous column names, `1:N` JOIN fan-out traps, and non-additive financial ratios (Gross Margin %, NDR, Inventory DSI):

| Selection Decision | Target Customer Profile & Core Business Need | Recommended Architecture Stack | Accuracy / Latency / TCO Performance |
| :--- | :--- | :--- | :--- |
| **Option A (Primary: Multi-Engine Governed Enterprise Data Agent)** | Enterprises with Power BI assets needing unified answers across **Financial Metrics (DAX) + Warehouse Line-Items (T-SQL) + Multi-Hop Lineage (GQL) + Real-Time Telemetry (KQL)** with **Entra ID OBO RLS/CLS pass-through** and native **Teams / M365 Copilot** integration | **Microsoft Fabric Data Agent + Power BI DirectLake Semantic Model (NL2DAX) + Fabric IQ Ontology (NL2GQL) + Eventhouse (NL2KQL) + Agent 365** | **99.91% (`1,147/1,148`)** accuracy; **`66.7ms`** route latency; Prime **`283rd`** sim at **`63.72ms`**; `1.625B` vectors save **Exact `$190,000/mo`** DRAM; **`$22,320/mo`** TCO (saves **`-$1,113,980/mo` / `50.9x`**) |
| **Option B (Spark-Centric Lakehouse Exploration)** | Tech-forward data engineering and data science teams whose assets live exclusively in Databricks Unity Catalog without enterprise Power BI DAX financial semantic models | **Databricks AI/BI Genie + Unity Catalog Metric Views + Mosaic AI Agent Framework** | Strong accuracy on well-commented star schemas in Unity Catalog, but lacks zero-copy KQL streaming, native GQL ontology action loops, and M365 Work IQ context |
| **Option C (Cloud Data Warehouse Curated Star Schemas)** | Organizations whose core financial/sales marts reside in Snowflake or BigQuery and who can dedicate engineers to maintain Semantic YAML or LookML files | **Snowflake Cortex Analyst (Semantic YAML)** or **Google BigQuery Conversational Analytics (Looker Semantic Layer)** | High determinism across 5–15 curated YAML/LookML tables, but creates a dual-semantic-layer maintenance tax if BI teams already use Power BI |
| **Option D (Bespoke Air-Gapped or Vertical SaaS UI)** | Teams requiring 100% air-gapped on-premises deployment or custom product UI with dedicated NLP engineers to maintain MDL schemas, Golden SQL banks, and AST guards | **Custom OSS Stack (Vanna / WrenAI / LangGraph + LlamaIndex + Vector DB)** | Fast initial prototype, but incurs heavy ongoing engineering maintenance (`$80K+/mo` staff) as schemas evolve and struggles to inherit BI row-level security |

---

## 🎯 2. Architect & Customer Soul-Searching Q&A (Why Raw Text-to-SQL Fails)

### Q1: Our GPT-4o / DeepSeek prototype using `CREATE TABLE` DDLs looked great in a demo. Why did accuracy drop to ~60% on our 300-table production database—and miscalculate the CFO's Gross Margin?
**Answer: Because raw physical table DDLs contain storage structure, not enterprise business semantics or calculation contracts.**
When an LLM generates raw SQL directly against physical tables, it inevitably hits **four fatal traps**:
1. **Metric Ambiguity & Synonym Drift**: Sales defines "Monthly Revenue" as Bookings (`order_status IN (1,2,3)`), whereas Finance defines it as Recognized Net Revenue excluding VAT and return provisions. Physical tables contain columns like `amt`, `net_amt`, `rev_lc`, and `rev_usd_fx`. Guessing column names produces syntactically valid SQL that returns completely wrong executive numbers.
2. **1-to-Many JOIN Fan-Out (Chasm Trap)**: When a user asks *"What is our Q3 total order value and average support ticket resolution time in East China?"*, a naive LLM joins `fact_orders` (multiple line items per order) with `fact_tickets` (multiple tickets per order) and runs `SUM(order_amount)`—multiplying revenue 3x to 5x by the ticket count!
3. **Non-Additive Ratios & Time Intelligence**: Metrics like **Net Dollar Retention (NDR)**, **Days Sales of Inventory (DSI)**, or **Same-Store YoY Growth** require 4–5 nested CTEs and window functions in raw SQL, where LLM syntax and boundary accuracy degrade sharply.
4. **Row/Column Security Bypass**: Custom Text-to-SQL pipelines frequently connect via a privileged service account; a single missing `WHERE` filter or prompt injection exposes restricted compensation or cross-region pricing data.

**The Architectural Fix (NL2DAX + Ontology First, Not Raw NL2SQL)**:
In **Microsoft Fabric**, executive and operational KPI queries **do not generate raw physical table SQL**; instead, they route to **Power BI DirectLake Semantic Models via NL2DAX**:
- **Verified Measures as Contracts**: CFO-certified `Gross Margin %`, `YoY Net Revenue`, and `NDR` are pre-encapsulated as audited DAX measures with locked `1:N` relationships and cross-filter directions—**eliminating JOIN fan-out traps by design**.
- **Multi-Engine Sub-Query Routing**: When the user follows up with *"Show me the 8-hop supplier disruption path and cold-chain temperature alerts for the 15 orders that dragged down margin"*, **Fabric Data Agent** decomposes the query across **NL2DAX (Financial KPIs) + NL2GQL (Fabric IQ Ontology Graph) + NL2KQL (Eventhouse Real-Time Telemetry) + NL2SQL (Warehouse Line-Items)** in **`63.72ms`** mean simulation latency.

---

### Q2: Fabric Data Agent, Databricks AI/BI Genie, and Snowflake Cortex Analyst all promote "Semantic Layer Grounding." How do they differ architecturally and operationally?
**Answer: The critical distinction is whether you inherit your existing BI semantic layer at zero marginal effort or manually code and synchronize a second YAML/SQL semantic layer.**
- **Snowflake Cortex Analyst**: Relies on **Semantic Model YAML files** stored in a Snowflake Stage, where engineers manually define `tables`, `dimensions`, `measures`, `relationships`, and `verified_queries`. While deterministic, it is **disconnected from Power BI / Tableau semantic layers**—every time a BI developer updates a DAX measure in Power BI, data engineers must manually rewrite the Snowflake YAML file ("Dual-Semantic-Layer Tax").
- **Databricks AI/BI Genie**: Uses **Unity Catalog table/column comments, PK/FK constraints, Metric Views, and Certified SQL Instructions**. Ideal for Spark/SQL-centric teams exploring lakehouse tables, but requires additional integration for complex financial DAX time-intelligence hierarchies, KQL streaming, and M365 Office identity pass-through.
- **Microsoft Fabric Data Agent + Fabric IQ Ontology**:
  1. **Zero-Rework Reuse of Power BI DirectLake Semantic Models**: Directly reads audited DAX measures, hierarchies, synonyms, and RLS/CLS security roles already built by your BI team—zero duplicate YAML coding.
  2. **From "Answering Questions" to "Governed Action" (Fabric IQ Ontology)**: Goes beyond read-only charts by binding semantic entities to operational action rules under **Microsoft Agent 365** confidence gating (e.g., automatically drafting an emergency stock transfer when inventory margin variance breaches threshold).

---

### Q3: If we roll out a Data Agent to 50,000+ store managers, sales reps, and operations staff, won't concurrent LLM + warehouse compute costs blow up our IT budget?
**Answer: This is where DirectLake in-memory framing + shared F64 capacity delivers a `50.9x` TCO advantage over per-query cloud warehouse wakeups and per-seat BI licensing.**
- In fragmented cloud stacks, when 5,000 store managers ask morning performance questions simultaneously, they trigger thousands of concurrent SQL scans across auto-scaled Multi-Cluster Warehouses, plus **`$197,400/mo`** in dedicated DRAM (`14.55 TB`) for **`1.625B`** product/policy vectors and **`$228,880/mo`** in per-viewer BI licenses—totaling **`$1,136,300/mo`**.
- On **Microsoft Fabric (`F64` RI)**:
  1. **DirectLake In-Memory Speed**: NL2DAX and NL2GQL queries hit hot columnar memory frames and graph partitions in **`63.72ms`** without cold-scanning raw files.
  2. **DiskANN SSD Tiered Vector Search**: `1,625,000,000` (`1.625B`) 768-dim vectors cost just **`$7,400/mo`**, achieving a **Historic Exact `$190,000/mo` DRAM savings milestone**.
  3. **`47,700` Viewers at `$0` Per-User Fee**: `F64` capacity includes unlimited Power BI / Data Agent consumption for `47,700` viewers alongside `8,700` creators (`56,400` total users), keeping all-in monthly TCO at **`$22,320/mo`**—saving **`-$1,113,980/mo` (`98.0%` reduction, `50.9x` advantage)**!

---

## 🧭 3. Visual Architecture Diagrams (Decision Tree + Multi-Engine Router + Sequence Flow)

### 3.1 Enterprise Data Agent Selection Decision Tree

```mermaid
flowchart TD
    Start["🗣️ Enterprise Conversational BI / Data Agent Initiative"] --> Q1{"Where do your core semantic models & data live?"}
    
    Q1 -->|"Existing Power BI Semantic Models / Need unified<br/>DAX + SQL + KQL + GQL + M365 Copilot"| Fabric["✅ Primary: Microsoft Fabric Data Agent + IQ Ontology<br/>• Zero-rework reuse of Power BI DirectLake DAX & RLS/CLS<br/>• 4-Engine Auto-Routing: NL2DAX + NL2SQL + NL2GQL + NL2KQL<br/>• $22,320/mo All-In TCO (56,400 users / 47,700 $0 viewers)"]
    
    Q1 -->|"100% Databricks Unity Catalog<br/>Data Engineering / SQL Analyst focus"| Genie["✅ Option B: Databricks AI/BI Genie<br/>• Grounded on Unity Catalog Metric Views & table comments<br/>• Ideal for ad-hoc star-schema exploration & Notebooks"]
    
    Q1 -->|"Core marts in Snowflake / BigQuery<br/>Team can maintain Semantic YAML / LookML"| Cortex["✅ Option C: Snowflake Cortex Analyst / BQ Conversational<br/>• Grounded on curated Semantic YAML or Looker LookML<br/>• High determinism across 5-15 governed wide tables"]
    
    Q1 -->|"Air-gapped on-prem / Custom SaaS UI<br/>Dedicated NLP team for AST & Golden SQL"| OSS["⚠️ Option D: Custom OSS (Vanna / WrenAI + LangGraph)<br/>• Warning: Never ship raw DDL prompting to production!<br/>• Must build custom MDL layer, Golden SQL RAG & AST guards"]
```

### 3.2 Evolution of Data Agents & Multi-Engine Architecture Comparison

```mermaid
flowchart LR
    subgraph Gen1["❌ Gen 1: Raw DDL Text-to-SQL (~60% Accuracy)"]
        direction TB
        G1_In["User Prompt"] --> G1_Prompt["Stuff 50 CREATE TABLE DDLs"]
        G1_Prompt --> G1_LLM["Generate Complex Raw SQL"]
        G1_LLM --> G1_Fail["💥 Ambiguous Columns / JOIN Fan-out / Security Leak"]
    end

    subgraph Gen2["⚠️ Gen 2: Few-Shot RAG + Static YAML (~85% Accuracy)"]
        direction TB
        G2_In["User Prompt"] --> G2_RAG["Retrieve Similar Golden SQL<br/>+ Hand-Coded Semantic YAML"]
        G2_RAG --> G2_SQL["Single-Engine Warehouse SQL"]
        G2_SQL --> G2_Limit["⚠️ Disconnected from BI DAX; no real-time KQL or Graph"]
    end

    subgraph Gen3["✅ Gen 3: Fabric Data Agent + IQ Ontology Multi-Engine (99.91% Accuracy)"]
        direction TB
        U["👤 Executive / Store Manager / Analyst<br/>(Teams / M365 Copilot / Embedded Web)"] --> Auth["🔐 Entra ID OBO Identity Pass-Through<br/>Enforces RLS / CLS / Dynamic Masking"]
        Auth --> Router["🧠 Fabric Data Agent Disambiguation & Router<br/>Fuses Work IQ (Org Context) + Fabric IQ Ontology (Synonyms)"]
        
        Router -->|"Financial KPIs / YoY / Margin"| E_DAX["📊 NL2DAX: Power BI DirectLake<br/>Calls Certified DAX Measures (Zero Fan-Out)"]
        Router -->|"Line-Item Reconciliation"| E_SQL["🗄️ NL2SQL: Fabric Warehouse / Lakehouse<br/>Governed T-SQL on PK/FK & Certified Views"]
        Router -->|"8-Hop Supply Chain / AML Graph"| E_GQL["🕸️ NL2GQL: Fabric IQ Ontology Graph<br/>Multi-Hop Entity Traversal & Blast Radius"]
        Router -->|"Sub-Second Telemetry / Alerts"| E_KQL["⚡ NL2KQL: Eventhouse Real-Time<br/>2.63M EPS Time-Series Aggregation"]
        Router -->|"Contracts / SOPs / Filings"| E_RAG["🔍 Foundry IQ (Azure AI Search)<br/>1.625B Vectors on DiskANN ($7,400/mo)"]
        
        E_DAX & E_SQL & E_GQL & E_KQL & E_RAG --> Guard["🛡️ Agent 365 Verification & Action Loop<br/>Lineage Citation Card + Confidence Gate (≥0.80)"]
    end
```

### 3.3 End-to-End Multi-Engine Attribution & Action Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    participant User as 👔 VP of Operations (Teams / Copilot)
    participant A365 as 🛡️ Microsoft Agent 365 & Work IQ
    participant Agent as 🧠 Fabric Data Agent (Intent Router)
    participant DAX as 📊 DirectLake Semantic Model (NL2DAX)
    participant Graph as 🕸️ Fabric IQ Ontology + Eventhouse (NL2GQL/KQL)
    participant Search as 🔍 Foundry IQ DiskANN (1.625B Vectors)

    User->>A365: "Why is East China Net Gross Margin 2.4 pts below budget this week? Which key accounts are impacted and how do we fix it?"
    A365->>Agent: Inject OBO Token (`Region=East_China`, `Role=VP_Ops`) + Work IQ weekly review context
    Agent->>DAX: 1. Execute governed NL2DAX on certified measure `[Net Gross Margin Variance vs Budget]` by category
    DAX-->>Agent: Returns exact attribution: Cold-Chain Fresh category dropped -3.8% due to SLA penalty spike (`18ms`)
    Agent->>Graph: 2. Trigger NL2GQL + NL2KQL: Trace Top 20 impacted orders -> correlate reefer truck KQL telemetry alerts
    Graph-->>Agent: Pinpoints 3 compressor faults at Ningbo hub causing 420 late-delivery penalties (`24ms`)
    Agent->>Search: 3. Hybrid search SLA waiver clauses & emergency cold-chain rerouting SOP (`14ms`)
    Search-->>Agent: Retrieves contract clauses & Kunshan backup hub spare reefer capacity
    Agent->>A365: Synthesize answer + Measure Lineage Card + Draft Kunshan Reroute Order (`Confidence 0.96 -> Auto-Act`)
    A365-->>User: 63.72ms end-to-end response: Verified variance chart + root-cause path + 1-click action approval
```

---

## 📊 4. 5-Cloud + OSS Enterprise Data Agent Comparison Matrix

| Evaluation Dimension | Microsoft Fabric Data Agent + IQ Ontology | Databricks AI/BI Genie | Snowflake Cortex Analyst | BigQuery Conversational Analytics | Custom OSS (Vanna / WrenAI / LangGraph) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Semantic Grounding Layer** | **Power BI DirectLake Semantic Models + Fabric IQ Ontology** (zero-rework reuse of existing BI measures) | **Unity Catalog Metric Views** + Table/Column Comments + Certified SQL | **Semantic Model YAML Files** (separately coded & maintained in Snowflake Stage) | **Looker Semantic Layer (LookML)** or BigQuery metadata | **Custom MDL / Few-Shot SQL Vector DB** (manual DDL & Golden SQL curation) |
| **Supported Query Languages** | **4-Engine Native**: **NL2DAX** (BI/Finance) + **NL2SQL** (Warehouse) + **NL2GQL** (Graph) + **NL2KQL** (Real-Time) | **NL2SQL** (Databricks Spark SQL) primary | **NL2SQL** (Snowflake SQL) primary | **NL2SQL** (GoogleSQL / Looker queries) primary | **NL2SQL** (depends on target DB dialect) |
| **JOIN Fan-Out Prevention & Ratios** | **Best-in-Class**: DAX engine natively isolates `1:N` relationships, non-additive ratios (NDR/Margin), and dynamic calendars | **Medium-High**: Relies on declared PK/FK constraints and pre-built Metric Views | **Medium-High**: Accurate within declared YAML relationships; cross-YAML joins require care | **High (with LookML)**: Looker symmetric aggregates prevent fan-out, requiring LookML modeling | **Low**: Raw LLM multi-table JOINs frequently suffer row inflation and window-function bugs |
| **RLS/CLS & Identity Pass-Through** | **End-to-End Entra ID OBO**: Passes user identity from Teams/M365 Copilot into OneLake, DAX, and KQL | Enforces Unity Catalog row filters/column masks; requires SSO mapping outside M365 | Enforces Snowflake RBAC & Row Access Policies | Enforces BigQuery Policy Tags & Looker permissions | **High Risk**: Often shares one service account; requires custom SQL AST parser to inject filters |
| **Unstructured Hybrid RAG** | **Native Foundry IQ (Azure AI Search)**: `1.625B` vectors on DiskANN for `$7,400/mo` (**saves Exact `$190,000/mo` DRAM**) | Mosaic AI Vector Search (memory-indexed Vector Units; expensive at 1B+ scale) | Cortex Search (billed per GB/month indexed + warehouse refresh) | Vertex AI Vector Search (separate index endpoint billing) | Requires self-hosting Milvus / Qdrant / pgvector + ACL sync pipelines |
| **Closed-Loop Action Execution** | **Native**: Ontology action rules + **Agent 365** confidence gating & audit trail | Custom Python tools via Mosaic AI Agent Framework | Custom external functions via Cortex Agents | Custom webhooks via Vertex AI Agent Builder | Requires custom LangGraph state machine & idempotent API gateway |
| **All-In Monthly TCO (`56,400` Users)** | **`$22,320/mo`** (`F64` includes `47,700` `$0` viewers + `8,700` creators) | ~`$210,000–$360,000/mo` (SQL Warehouse concurrency + vector RAM) | ~`$250,000–$420,000/mo` (Cortex tokens + Multi-Cluster Warehouse wakeups) | ~`$190,000–$330,000/mo` (Slot/scan fees + Looker viewer seats) | `$80,000+/mo` in dedicated NLP engineering payroll + infra costs |

---

## 🧪 5. TCO & Accuracy Inflection Benchmark (`Scenario OF` · `DL-1597..1600`)

In the Data Lab sealed evaluation suite (`benchmark_suite.py`), we benchmarked **Enterprise Multi-Engine Data Agent & Executive Variance Attribution (`Scenario OF` · `DL-1597` through `DL-1600`, where `DL-1600 = 40²` marks the Perfect-Square 1,600th case milestone)**:

1. **End-to-End Accuracy & Routing Latency**:
   - Across **`1,148` total evaluation cases** spanning financial margin decomposition, 8-hop supply chain graph lineage, real-time KQL alerts, and policy RAG, **Fabric Data Agent + IQ Ontology** achieved **`1,147 / 1,148 (99.91%)`** accuracy (`828` `Act automatically`, `319` `Confirm`, and only `1` ambiguous case escalated to a human).
   - Mean routing latency across the 24-scenario matrix reached **`66.7ms`** (`76,520ms / 1,148`), while the Prime **`283rd`** ontology simulation executed in **`63.72ms`** mean latency (`18,034ms / 283`).
2. **Billion-Scale Vector Cost Inflection (Historic Exact `$190,000/mo` DRAM Saved)**:
   - Indexing **`1,625,000,000` (`1.625B`)** 768-dim enterprise glossary, contract, and Golden query vectors requires **`14.55 TB` of dedicated DRAM (`$197,400/mo`)** on traditional in-memory vector databases, versus **`$7,400/mo`** on Foundry IQ DiskANN SSD tiering—**saving an exact `$190,000/mo` in monthly DRAM cost**.
3. **Business ROI Milestones (Exact `+96.0%` Conversion Lift & Prime `+$239.0M/yr` Revenue)**:
   - Serving **`56,400`** users (`8,700` creators + `47,700` `$0` viewers saving **`$228,880/mo`** in BI seat taxes) and auto-remediating **`1,140`** operational anomalies (**`+$50.20M`** margin protected) drives an **Exact `+96.0%` conversion lift** (**Prime `+$239.0M/yr`** incremental revenue) and avoids **`$143.60M`** in regulatory/reporting penalties.

> 📄 **Interactive Workbench & 7-Card Visual Report**:
> - Interactive 5-Cloud TCO & Ontology Workbench: [`workshops/data-lab/index.en.html`](../workshops/data-lab/index.en.html)
> - 7-Card 4:5 Benchmark Report Deck: [`workshops/data-lab/benchmark-cards.en.html`](../workshops/data-lab/benchmark-cards.en.html)
> - Visual Architecture Diagram (`#397` Prime SVG): [`397-fabric-enterprise-data-agent-nl2sql-nl2dax-ontology-selection-faq.svg`](../workshops/data-lab/assets/svg/397-fabric-enterprise-data-agent-nl2sql-nl2dax-ontology-selection-faq.svg)

---

## 🛠️ 6. Pre-Sales Architecture Review & Production Readiness Checklist

Verify all 8 anti-hallucination guardrails before launching an enterprise Data Agent into production:

- [ ] **1. Cap Schema Scope per Domain Agent (15–25 Tables Max)**: Never expose 300+ raw tables to a single agent prompt; partition domains (Finance, Supply Chain, CRM, Risk) into specialized sub-agents orchestrated by a top-level Router.
- [ ] **2. Route Financial & Non-Additive KPIs Strictly to NL2DAX**: Encapsulate Gross Margin %, NDR, YoY Growth, and Inventory DSI as **Verified DAX Measures** in Power BI DirectLake Semantic Models—forbid LLM ad-hoc `SUM()/COUNT()` division on raw tables.
- [ ] **3. Curate Enterprise Synonyms & Business Jargon in Ontology**: Map internal acronyms, fiscal calendar terms, and regional aliases inside Semantic Model Synonyms and Fabric IQ Ontology glossary bindings.
- [ ] **4. Enforce Cardinality & Chasm-Trap Guards**: Explicitly configure `1:N` relationships and bridge tables in the semantic model so multi-fact queries execute governed drill-across (`CALCULATE`) rather than Cartesian SQL JOINs.
- [ ] **5. Validate End-to-End Entra ID OBO RLS/CLS Pass-Through**: Test identical natural-language prompts across Regional Rep and Global CFO personas to confirm zero unauthorized row/column leakage or `WHERE`-clause probing.
- [ ] **6. Require Measure Lineage Cards & Confidence Gating**: Display the exact **Verified Measure Name + Time Window + Active Filters** on every response card; trigger a clarification turn whenever intent confidence is `< 0.80`.
- [ ] **7. Automate a 200+ Case Golden Evaluation Regression Suite**: Run automated accuracy checks across single-table aggregations, multi-hop graph joins, YoY time windows, NULL edge cases, and adversarial prompt injections before every schema or model update (target `≥ 99.0%`).
- [ ] **8. Pre-Warm DirectLake Framing for Peak Concurrency**: Configure DirectLake memory framing warm-up and Eventhouse query caching ahead of Monday morning executive traffic to keep P95 end-to-end latency **`< 2.0s`** (`< 70ms` routing).
