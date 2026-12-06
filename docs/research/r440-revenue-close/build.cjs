'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { fields, calculate } = require('./calculator.cjs');
const fixtures = require('./fixtures.json');
const write = (name, text) => fs.writeFileSync(path.join(__dirname, name), text);
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const usd = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
const platforms = ['Microsoft Fabric', 'Azure Databricks', 'Snowflake', 'AWS / Redshift', 'GCP / BigQuery'];
const cases = fixtures.cases.map(fixture => {
  const actual = calculate(fixture.input);
  assert.deepEqual(actual, fixture.expected);
  return { ...fixture, actual, status: 'pass' };
});
const reversed = calculate(Object.fromEntries(Object.entries(cases[1].input).reverse()));
assert.deepEqual(reversed, cases[1].actual);
const report = {
  schema_version: 1,
  round: 'R440',
  title: 'Reconciled revenue close: architecture and TCO arithmetic',
  provenance: 'synthetic',
  independently_reproduced: false,
  validation_scope: 'Local arithmetic assertions only. No model or cloud benchmark.',
  currency: fixtures.currency,
  vendor_prices: null,
  cloud_latency_ms: fixtures.cloud_latency_ms,
  cloud_throughput: fixtures.cloud_throughput,
  model_accuracy: fixtures.model_accuracy,
  platforms,
  cases,
  robustness: {
    original_horizon_cents: cases[1].actual.horizonCents,
    reversed_horizon_cents: reversed.horizonCents,
    order_delta_cents: reversed.horizonCents - cases[1].actual.horizonCents,
    labor_delta_cents: cases[2].actual.horizonCents - cases[1].actual.horizonCents
  }
};
const bytes = `${JSON.stringify(report, null, 2)}\n`;
write('report.json', bytes);
const digest = crypto.createHash('sha256').update(bytes).digest('hex');
const theme = `
:root {
  color-scheme: light;
  --cp-bg: #f7f4ef;
  --cp-bg-elevated: #fcfbf8;
  --cp-surface: #ffffff;
  --cp-surface-soft: #f5f5f5;
  --cp-border: #dedede;
  --cp-border-strong: #919191;
  --cp-text: #242424;
  --cp-text-muted: #5c5c5c;
  --cp-text-soft: #6f6f6f;
  --cp-accent: #b11f4b;
  --cp-accent-hover: #9a1a41;
  --cp-accent-soft: rgba(177, 31, 75, 0.08);
  --cp-accent-fg: #ffffff;
  --cp-success: #16a34a;
  --cp-danger: #dc2626;
  --cp-warning: #f59e0b;
  --cp-link: #0078d4;
  --cp-shadow: 0 18px 48px rgba(0, 0, 0, 0.12);
  --cp-overlay: rgba(255, 255, 255, 0.8);
  --cp-panel: rgba(255, 255, 255, 0.86);
  --cp-panel-strong: rgba(255, 255, 255, 0.96);
  --cp-sheen: rgba(255, 255, 255, 0.55);
  --cp-highlight: rgba(177, 31, 75, 0.12);
}
html[data-theme="dark"] {
  color-scheme: dark;
  --cp-bg: #3d3b3a;
  --cp-bg-elevated: #343231;
  --cp-surface: #292929;
  --cp-surface-soft: #2e2e2e;
  --cp-border: #474747;
  --cp-border-strong: #5f5f5f;
  --cp-text: #dedede;
  --cp-text-muted: #919191;
  --cp-text-soft: #b0b0b0;
  --cp-accent: #fd8ea1;
  --cp-accent-hover: #fb7b91;
  --cp-accent-soft: rgba(253, 142, 161, 0.14);
  --cp-accent-fg: #1a1a1a;
  --cp-success: #4ade80;
  --cp-danger: #f87171;
  --cp-warning: #fbbf24;
  --cp-link: #4da6ff;
  --cp-shadow: 0 18px 48px rgba(0, 0, 0, 0.32);
  --cp-overlay: rgba(41, 41, 41, 0.88);
  --cp-panel: rgba(41, 41, 41, 0.72);
  --cp-panel-strong: rgba(41, 41, 41, 0.96);
  --cp-sheen: rgba(255, 255, 255, 0.04);
  --cp-highlight: rgba(253, 142, 161, 0.12);
}`;
const css = `
*{box-sizing:border-box}body{margin:0;background:var(--cp-bg);color:var(--cp-text);font-family:"Segoe UI",Aptos,Calibri,-apple-system,BlinkMacSystemFont,sans-serif;line-height:1.6}
main{max-width:1440px;margin:auto;padding:32px}h1{line-height:1.2;font-size:36px}h2{line-height:1.3}
a{color:var(--cp-link)}a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--cp-accent);outline-offset:3px}
.notice,.panel{padding:20px;background:var(--cp-surface);border:1px solid var(--cp-border);border-radius:16px;margin:20px 0}
.notice{border-left:6px solid var(--cp-accent)}.muted{color:var(--cp-text-muted)}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px}
label{display:block;margin:12px 0}input{display:block;width:100%;padding:10px;margin-top:4px;background:var(--cp-surface);color:var(--cp-text);border:1px solid var(--cp-border-strong);border-radius:.625rem;font:inherit}
button{background:var(--cp-accent);color:var(--cp-accent-fg);border:0;border-radius:.625rem;padding:12px 20px;font:inherit;cursor:pointer}
button:hover{background:var(--cp-accent-hover)}button.secondary{background:var(--cp-surface);color:var(--cp-text);border:1px solid var(--cp-border-strong)}
output{display:block;font-size:20px;font-weight:700;overflow-wrap:anywhere}.error{color:var(--cp-danger);font-size:15px}nav{display:flex;gap:20px;flex-wrap:wrap}code{font-family:Consolas,"Courier New",Courier,monospace}
@media(max-width:600px){main{padding:16px}h1{font-size:28px}}`;
const calculatorCode = fs.readFileSync(path.join(__dirname, 'calculator.cjs'), 'utf8');
for (const lang of ['en', 'zh-CN']) {
  const zh = lang === 'zh-CN';
  const t = (en, cn) => zh ? cn : en;
  const labels = zh ? ['计算','存储','采集','网络','BI 许可','AI','运维'] : ['Compute','Storage','Ingestion','Networking','BI licensing','AI','Operations'];
  const unknown = t('Unknown: complete every cost field.', '未知：请填齐每一项成本。');
  const workbench = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>${t('R440 Revenue close TCO workbench','R440 收入关账 TCO 工作台')}</title>
<script>(()=>{const param=new URLSearchParams(window.location.search).get("scoutTheme");const theme=param||(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",theme);})();</script>
<style>${theme}${css}</style></head><body><main>
<nav><a href="selection-faq.${lang}.md">${t('Six-section decision guide','六段式选型指南')}</a><a href="cards.${lang}.html">${t('Seven architecture cards','七卡架构报告')}</a><a href="architecture.svg">${t('HD architecture','高清架构图')}</a><a href="workbench.${zh ? 'en' : 'zh-CN'}.html">${zh ? 'English' : '中文'}</a></nav>
<p class="muted">R440 · ${t('Enterprise finance architecture','企业财务架构')} · OFFLINE</p>
<h1>${t('Compare complete transition costs, not compute units','比较完整切换成本，而非不同计算单元')}</h1>
<div class="notice"><strong>${t('No vendor rates loaded. Synthetic examples are not quotes.','未加载厂商单价。合成示例不代表报价。')}</strong><p>${t('Enter quoted monthly subtotals in one currency (USD here). Missing is not zero. This calculator cannot approve a platform or journal posting.','请以同一币种（此处为 USD）填写报价月度小计。空白不等于零。本工具不能批准平台上线或财务记账。')}</p>
<p>${t('Total = recurring × (horizon + extra dual-run months) + migration. Dual run duplicates all recurring costs; taxes, FX, discounting and growth are excluded. Include support, DR and audit costs in the appropriate subtotals.','总成本 = 经常性月小计 ×（周期月数 + 额外双轨月数）+ 迁移费。双轨重复全部经常性小计；不计算税、汇率、贴现与增长。请将支持、灾备与审计纳入相应小计。')}</p></div>
<noscript>${t('JavaScript is required for arithmetic. Use the formula in the guide.','计算需要 JavaScript；也可使用指南中的公式。')}</noscript>
<div class="panel grid">
<label>${t('Horizon (1–120 whole months)','周期（1–120 整数月）')}<input id="horizon" type="number" min="1" max="120" step="1" value="12"></label>
<label>${t('Extra dual-run months (0–horizon)','额外双轨月数（0–周期）')}<input id="dual" type="number" min="0" max="120" step="1" value="2"></label>
</div>
<p><button id="sample" type="button">${t('Load identical synthetic examples','加载相同合成示例')}</button> <button id="reset" type="button" class="secondary">${t('Clear costs','清空成本')}</button></p>
<div class="grid">${platforms.map((platform,i)=>`<section class="panel"><h2>${escape(platform)}</h2>${fields.map((field,j)=>`<label for="p${i}-${field}">${labels[j]} · USD/${t('month','月')}<input id="p${i}-${field}" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" aria-describedby="result-${i}"></label>`).join('')}
<label for="p${i}-migration">${t('One-off migration + validation · USD','一次性迁移与验证 · USD')}<input id="p${i}-migration" type="number" min="0" max="1000000000" step="0.01" aria-describedby="result-${i}"></label>
<output id="result-${i}" class="error" role="status" aria-live="polite">${unknown}</output></section>`).join('')}</div>
<footer class="notice">${t('Reference design + synthetic arithmetic only. No cloud benchmark or automatic recommendation. Review quote terms and finance controls before use.','仅参考设计与合成算术验证；没有云平台基准或自动推荐。使用前审核报价条件与财务控制。')}<br>2026-12-06 · AI-assisted · <a href="report.json">${t('Sealed arithmetic evidence','封存算术证据')}</a></footer>
</main><script>${calculatorCode}
const money=n=>new Intl.NumberFormat('${zh ? 'zh-CN' : 'en-US'}',{style:'currency',currency:'USD'}).format(n/100);
function update(){for(let i=0;i<${platforms.length};i++){const output=document.getElementById('result-'+i);const input={horizon:document.getElementById('horizon').value,dual:document.getElementById('dual').value};
for(const field of [...RevenueTco.fields,'migration'])input[field]=document.getElementById('p'+i+'-'+field).value;
try{const result=RevenueTco.calculate(input);output.className='';output.textContent='${t('Horizon TCO: ','周期 TCO：')}'+money(result.horizonCents)+' · ${t('effective monthly: ','等效每月：')}'+money(result.effectiveMonthlyCents);}
catch(error){output.className='error';output.textContent='${t('Input blocked: ','输入未通过：')}'+error.message;}}}
document.querySelectorAll('input').forEach(input=>input.addEventListener('input',update));
document.getElementById('sample').addEventListener('click',()=>{const sample=${JSON.stringify(cases[1].input)};for(const field of ['horizon','dual'])document.getElementById(field).value=sample[field];for(let i=0;i<${platforms.length};i++)for(const field of [...RevenueTco.fields,'migration'])document.getElementById('p'+i+'-'+field).value=sample[field];update();});
document.getElementById('reset').addEventListener('click',()=>{for(let i=0;i<${platforms.length};i++)for(const field of [...RevenueTco.fields,'migration'])document.getElementById('p'+i+'-'+field).value='';update();});
</script></body></html>`;
  write(`workbench.${lang}.html`, workbench);

  const table = (heads, rows) => `<table><thead><tr>${heads.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const cardContents = [
    [t('HANDS-ON · FINANCE ARCHITECTURE','HANDS-ON · 财务架构'),
      t(`${report.platforms.length} paths share one revenue contract`,`${report.platforms.length} 条路径共享一份收入契约`),
      `<div class="three"><div class="box"><h2>${t('Business cases','业务场景')}</h2><p>${t('Close · refunds · FX · replay · deny tests','关账 · 退款 · 汇率 · 重放 · 拒绝访问')}</p><strong>${t('Finance owns tolerances','财务定义容差')}</strong></div><div class="box"><h2>${t('Contract','契约')}</h2><pre>entity × period × currency\npolicy_version\nsource_snapshot</pre></div><div class="box"><h2>${t('Decisions','决策')}</h2><p>${t('Cost: quoted inputs only. Latency: not measured. Posting: human approval.','成本：只填报价。延迟：未测。记账：人工审批。')}</p></div></div><div class="box">${platforms.map(escape).join('<br>')}</div>`,
      t('Reference design, not a cloud or model benchmark. SYNTHETIC arithmetic fixtures; no API key, tenant data or vendor rates. Runtime: Node.js, dependency-free.','参考架构，不是云或模型基准。SYNTHETIC 合成算术样例；无 API Key、租户数据或厂商单价。运行时：Node.js，无依赖。')],
    [t('SCENARIO: DUAL-RUN CLOSE','SCENARIO: 双轨关账'),
      t(`${usd(cases[1].actual.horizonCents)} includes migration and dual run`,`${usd(cases[1].actual.horizonCents)} 包含迁移与双轨费用`),
      `<blockquote>${t('Synthetic inputs: 12 months, 2 extra dual-run months, USD 12,000 migration. All five candidates use identical inputs.','合成输入：12 个月周期、额外 2 个月双轨、USD 12,000 迁移。五个平台输入完全相同。')}</blockquote>
      <div class="box"><span class="badge">score · ${t('arithmetic, not confidence','算术，非置信度')}</span><h2>${t('Recurring subtotal','经常性月小计')}: ${usd(cases[1].actual.recurringCents)}</h2><p>${fields.map((field)=>`${field}: ${usd(cases[1].input[field]*100)}`).join(' · ')}</p></div>
      <div class="box"><span class="badge">${t('Confirm quote coverage','确认报价范围')}</span><h2>${t('Dual-run increment','双轨增量')}: ${usd(cases[1].actual.recurringCents*cases[1].input.dual)}</h2></div>
      <div class="box"><span class="badge">${t('Send posting to a human','记账转交人工')}</span><h2>${t('Effective monthly','等效每月')}: ${usd(cases[1].actual.effectiveMonthlyCents)}</h2></div>`,
      t('Equal synthetic inputs produce equal totals. No cheapest-vendor claim, confidence score or automatic business action.','相同合成输入得到相同总价。不宣称最便宜厂商，不产生置信度或自动业务动作。')],
    [t('WHAT I TESTED','WHAT I TESTED'),
      t(`${cases.length} arithmetic fixtures, no platform ranking`,`${cases.length} 个算术样例，不进行平台排名`),
      table([t('SCENARIO','场景'),t('TASK','任务'),t('OUTPUT','输出'),t('STATUS','状态')],cases.map(c=>[c.id,t('Horizon TCO','周期 TCO'),usd(c.actual.horizonCents),c.status])),
      t('Independent expected totals gate generation. Invalid or missing inputs block output. A passed assertion proves arithmetic only, not a vendor SLA or reconciliation correctness.','独立预期值校验通过后才生成。无效或缺失输入阻止输出。断言通过仅证明算术，不证明厂商 SLA 或真实业务对账正确。')],
    [t('UNDER THE HOOD','UNDER THE HOOD'),
      t('One deterministic formula; unknown never becomes zero','一个确定性公式；未知永不转成零'),
      `<pre>${escape(JSON.stringify(cases[1].input,null,2))}</pre><p class="arrow">↓ ${t('validate → cents → deterministic verifier','验证 → 分币 → 确定性校验')}</p><pre>${escape('R = sum(seven recurring subtotals)\nTCO = R × (horizon + dual) + migration\nassert.deepEqual(actual, independentExpected)\nmissing / negative / invalid months → BLOCK')}</pre>`,
      t('Costs accept at most two decimal places; months are whole numbers. Horizon is 1–120 and dual run cannot exceed horizon. No generated model answer enters the formula.','金额最多两位小数，月份必须整数。周期 1–120 月，双轨不超过周期。公式不使用模型生成的答案。')],
    [t('ROBUSTNESS CHECK','ROBUSTNESS CHECK'),
      t(`Order does not matter; labor adds ${usd(report.robustness.labor_delta_cents)}`,`字段顺序不影响结果；人力增加 ${usd(report.robustness.labor_delta_cents)}`),
      table([t('QUESTION / ANSWER','检查项'),t('ORIGINAL','原始'),t('PERTURBED','扰动'),t('CHANGE · USD','差值 · USD')],[
        [t('Reverse input field order','反转输入字段顺序'),usd(report.robustness.original_horizon_cents),usd(report.robustness.reversed_horizon_cents),usd(report.robustness.order_delta_cents)],
        [t('Operations +USD 100/month','运维每月 +USD 100'),usd(cases[1].actual.horizonCents),usd(cases[2].actual.horizonCents),usd(report.robustness.labor_delta_cents)]
      ]),
      t('Labor sensitivity includes the 12-month horizon plus 2 duplicated months. This is deterministic calculator behavior, not prompt robustness or model consistency.','人力敏感性包含 12 个月周期与 2 个月重复费用。这是确定性计算器行为，不是提示词鲁棒性或模型一致性。')],
    [t('LATENCY · EVIDENCE GAP','LATENCY · 证据缺口'),
      t('Cloud latency is not measured; no bars are drawn','云延迟尚未实测，因此不绘制条形图'),
      table([t('PATH','路径'),t('p50','p50'),t('p95','p95'),t('REPEATS','重复次数')],platforms.map(p=>[p,'not measured','not measured','not run'])),
      t('Null is not zero. Pilot: equal source snapshot, query mix, region disclosure and concurrency; record warm/cold runs, source-to-visible freshness, throttling and billing. Do not compare local arithmetic speed to a cloud query.','null 不等于零。试点须统一快照、查询集、地区披露与并发，记录冷/热查询、新鲜度、限流与账单。不得将本地算术速度与云查询性能比较。')],
    [t('MY TAKE','MY TAKE'),
      t('AI explains exceptions; finance approves postings','AI 解释异常；财务批准记账'),
      `<div class="two"><div class="box good"><h2>✅ ${t('Good fit','适用')}</h2><p>${t('Architecture shortlisting; complete TCO coverage; semantic ownership discussion; dual-run budgeting; pilot evidence planning.','架构候选筛选；完整 TCO 核算；语义指标责任讨论；双轨预算；试点证据计划。')}</p></div><div class="box bad"><h2>⛔ ${t('Not for','不适用')}</h2><p>${t('Vendor price rankings; production SLA promises; autonomous journal posting; tax/accounting advice; unverified AI accuracy claims.','厂商价格排名；生产 SLA 承诺；自主记账；税务/会计意见；未经验证的 AI 准确率结论。')}</p></div></div><pre>${t('Readiness: local reference design only\nApproval: finance + security + procurement\nSource: report.json + calculator.cjs\nLicense: follow repository terms; no vendor icon assets included','就绪度：仅本地参考设计\n审批：财务 + 安全 + 采购\n来源：report.json + calculator.cjs\n许可：遵循仓库条款；未引入厂商图标资产')}</pre>`,
      t('SYNTHETIC. independently_reproduced=false refers to cloud/model claims; fixture arithmetic was locally verified. Official-source links and fetch limitations are in the bilingual FAQ.','SYNTHETIC。independently_reproduced=false 指云/模型结论未复现；算术样例已本地验证。官方资料链接与抓取限制见双语 FAQ。')]
  ];
  const deckCss = `*{box-sizing:border-box}body{margin:0;background:#e2e8f0;font-family:"Segoe UI",Aptos,Calibri,sans-serif;color:#0f172a}
main{display:grid;gap:32px;padding:32px;justify-content:center}.card{width:900px;height:1125px;background:#fff;padding:48px;display:flex;flex-direction:column;position:relative;border-top:10px solid #3b82f6}
.eyebrow{color:#2563eb;font-weight:700;letter-spacing:.1em;font-size:14px}h1{font-size:42px;line-height:1.16;margin:20px 0 28px}h2{font-size:24px;line-height:1.3}
.evidence{flex:1;font-size:21px;line-height:1.5}.box,blockquote{background:#f1f5f9;padding:20px;margin:16px 0;border-radius:12px}
.three{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.two{display:grid;grid-template-columns:1fr 1fr;gap:20px}.three .box{font-size:18px}
.badge{display:inline-block;background:#e2e8f0;padding:4px 8px;font-size:16px;border-radius:6px}.good{background:#dcfce7}.bad{background:#fee2e2}
pre{background:#0f172a;color:#f8fafc;padding:22px;border-radius:12px;font:18px/1.55 Consolas,"Courier New",monospace;white-space:pre-wrap;overflow-wrap:anywhere}
.three pre{font-size:16px;padding:12px}.arrow{color:#3b82f6;font-weight:700}table{border-collapse:collapse;width:100%;font-size:19px}th,td{text-align:left;border-bottom:1px solid #cbd5e1;padding:18px 10px;overflow-wrap:anywhere}th{font-size:16px}
.takeaway{background:#f1f5f9;border-radius:12px;padding:20px;font-size:19px;line-height:1.5;margin-top:20px}footer{border-top:1px solid #e2e8f0;margin-top:20px;padding-top:12px;font-size:12px;overflow-wrap:anywhere}
@media(max-width:940px){main{padding:0;gap:16px}.card{width:100vw;height:auto;min-height:125vw;padding:5vw}h1{font-size:clamp(24px,4.6vw,42px)}.evidence{font-size:clamp(15px,2.3vw,21px)}.three,.two{grid-template-columns:1fr}table{font-size:14px}th,td{padding:12px 4px}}
@media print{@page{size:900px 1125px;margin:0}main{display:block;padding:0}.card{break-after:page;margin:0;width:900px;height:1125px}.card:last-child{break-after:auto}}`;
  write(`cards.${lang}.html`,`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>R440 · ${t('Revenue close architecture','收入关账架构')} · 7 cards</title><style>${deckCss}</style></head><body><main>${cardContents.map(([eye,title,body,takeaway],i)=>`<article class="card"><div class="eyebrow">${escape(eye)} · ${i+1} / 7 · SYNTHETIC</div><h1>${escape(title)}</h1><div class="evidence">${body}</div><div class="takeaway">${escape(takeaway)}</div><footer>R440 · ${i+1} / 7 · SYNTHETIC · report.json SHA-256: ${digest}</footer></article>`).join('')}</main></body></html>`);
}

const rows = [
  ['Microsoft Fabric', 'Ingestion → OneLake Delta', 'Reconciliation → Power BI model'],
  ['Azure Databricks', 'Engineering → governed Delta', 'Reconciliation → SQL / BI'],
  ['Snowflake', 'Load → warehouse tables', 'Reconciliation → SQL / BI'],
  ['AWS composition', 'Governed ingestion → Redshift', 'Reconciliation → chosen BI'],
  ['GCP composition', 'Governed ingestion → BigQuery', 'Reconciliation → chosen BI']
];
write('architecture.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 2400 1500" role="img" aria-labelledby="title desc">
<title id="title">R440 revenue close: five analytical paths and one posting boundary</title>
<desc id="desc">ERP, CRM and usage snapshots feed five alternative governed analytical paths. Each implements the same entity, period and currency reconciliation contract. Identity, policy, release and budgets form the control plane. AI only explains exceptions; a finance reviewer approves ERP postings through an idempotent transactional API.</desc>
<defs><marker id="arrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0 L12 6 L0 12Z" fill="#475569"/></marker></defs>
<rect width="2400" height="1500" fill="#f8fafc"/>
<g font-family="Segoe UI,Arial,sans-serif" fill="#0f172a">
<text x="70" y="80" font-size="46" font-weight="700">Revenue close: one contract, five alternative data planes</text>
<text x="70" y="125" font-size="27">R440 · Reference design / 参考架构 · No native-connector, zero-copy or SLA claim</text>
<rect x="70" y="160" width="2260" height="130" rx="16" fill="#e2e8f0" stroke="#64748b"/>
<text x="110" y="208" font-size="30" font-weight="700">CONTROL PLANE / 控制平面</text>
<text x="110" y="253" font-size="27">Identity &amp; deny tests · finance policy version · release approval · audit lineage · service budgets</text>
${rows.map(([name,ingest,serve],i)=>{const y=350+i*175;return `
<rect x="70" y="${y}" width="430" height="130" rx="12" fill="#fff" stroke="#64748b"/>
<text x="95" y="${y+48}" font-size="27" font-weight="700">ERP / CRM / usage</text><text x="95" y="${y+92}" font-size="24">Consistent source cut + watermark</text>
<path d="M500 ${y+65} H560" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/>
<rect x="580" y="${y}" width="700" height="130" rx="12" fill="#eff6ff" stroke="#3b82f6"/>
<text x="610" y="${y+45}" font-size="30" font-weight="700">${escape(name)}</text><text x="610" y="${y+93}" font-size="27">${escape(ingest)}</text>
<path d="M1280 ${y+65} H1340" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/>
<rect x="1360" y="${y}" width="740" height="130" rx="12" fill="#fff" stroke="#64748b"/>
<text x="1390" y="${y+48}" font-size="27" font-weight="700">${escape(serve)}</text>
<text x="1390" y="${y+92}" font-size="25">entity × period × currency · policy version</text>
<path d="M2100 ${y+65} H2220" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/>`;}).join('')}
<path d="M2240 415 V1250 H1200 V1290" fill="none" stroke="#475569" stroke-width="3" stroke-dasharray="10 7" marker-end="url(#arrow)"/>
<rect x="70" y="1300" width="2260" height="130" rx="16" fill="#dcfce7" stroke="#15803d"/>
<text x="110" y="1348" font-size="30" font-weight="700">HUMAN POSTING BOUNDARY / 人工记账审批边界</text>
<text x="110" y="1397" font-size="27">AI evidence explanation → finance approval → idempotent transactional API → ERP ledger (system of record)</text>
<text x="70" y="1470" font-size="24">Text-labeled components only; no substitute vendor icons. Arrows describe proposed integrations. / 箭头仅表示建议流程。</text>
</g></svg>`);
console.log(`R440: generated bilingual workbenches, seven-card decks, SVG and verified report ${digest}`);
