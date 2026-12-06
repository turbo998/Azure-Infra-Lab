'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const render=require('../asset-renderer.cjs'),{escape,platforms,table}=render;
const {inspect}=require('./retention.cjs'),fixtures=require('./fixtures.json');
const write=(name,text)=>fs.writeFileSync(path.join(__dirname,name),text);
const cases=fixtures.cases.map(c=>{const actual=inspect(c.input);assert.deepEqual(actual,c.expected);return {...c,actual,status:'pass'};});
const report={
  schema_version:1,round:'R451',provenance:'synthetic',independently_reproduced:false,
  scope:'Same-period normalized USD starting-cohort recurring attribution; not native Finance accounting, customer churn prediction or activation',
  cases,platforms,native_finance_revenue:null,customer_churn_probability:null,live_latency_ms:null,
  source_access_date:'2026-12-07',
  sources:[
    {url:'https://stripe.com/en-cn/resources/more/gross-revenue-retention-what-it-is-how-to-calculate-it-and-what-it-can-tell-businesses',coverage:'First-party fetched GRR/NRR definitions and explicit starting-MRR formulas; no industry benchmarks adopted'},
    {url:'https://learn.microsoft.com/dynamics365/finance/accounts-receivable/subscription-billing-summary',coverage:'Full fetch; recurring billing, deferrals, allocation and line-level billing/recognition; named feature compatibility'},
    {url:'https://learn.microsoft.com/dynamics365/customer-insights/data/predict-subscription-churn',coverage:'Fetched model prerequisites, semantic/time definitions and separate customer churn output; no model run'}
  ]
};
const bytes=JSON.stringify(report,null,2)+'\n';write('report.json',bytes);
const digest=crypto.createHash('sha256').update(bytes).digest('hex'),code=fs.readFileSync(path.join(__dirname,'retention.cjs'),'utf8');
const rate=value=>value===null?'null / no baseline':`${value}%`;
for(const lang of ['en','zh-CN']) {
  const zh=lang==='zh-CN',t=(en,cn)=>zh?cn:en,cost=render.tco(lang);
  const states=zh?{
    'revenue-owner-cohort-review':'仍需收入负责人群组审核；不是会计批准或客户触达',
    'no-recurring-revenue-baseline':'起始经常性基数为零；两率未定义，不是 0%',
    'evidence-review-blocked':'群组/货币周期证据失败，审核被阻止',
    'evidence-incomplete':'群组/货币周期证据不完整'
  }:{
    'revenue-owner-cohort-review':'Revenue-owner cohort review required; NOT accounting approval or customer activation',
    'no-recurring-revenue-baseline':'Zero starting recurring base; rates undefined, NOT 0%',
    'evidence-review-blocked':'Failed cohort/currency-period evidence; review blocked',
    'evidence-incomplete':'Cohort/currency-period evidence incomplete'
  };
  const evidenceOptions=`<option value="unknown">${t('Unknown','未知')}</option><option value="pass">${t('Owner reports passed evidence','负责人填报证据通过')}</option><option value="fail">${t('Failed / unresolved','失败 / 未解决')}</option>`;
  const fields=[
    ['starting',t('Starting-cohort normalized recurring USD','起始群组归一化经常性 USD'),'10000.00'],
    ['expansion',t('Starting-cohort expansion USD','起始群组扩张 USD'),'3000.00'],
    ['contraction',t('Starting-base attributed contraction USD','起始基数归属收缩 USD'),'500.00'],
    ['churn',t('Starting-base attributed churn USD','起始基数归属流失 USD'),'1500.00'],
    ['newCustomer',t('New-customer recurring USD · EXCLUDED','新客户经常性 USD · 排除'),'2000.00']
  ];
  const body=`<section class="notice"><strong>${t('Reported same-period normalized recurring cohort only. No native accounting, churn prediction, contract change or customer activation.','仅填报同周期归一化经常性群组。不执行原生会计、流失预测、合同修改或客户触达。')}</strong><p>${t('GRR excludes expansion; NRR includes starting-cohort expansion. Both exclude new customers. Exact cents do not validate period/FX/credit/cohort policy or reproduce recognized ledger revenue.','GRR 排除扩张，NRR 包含起始群组扩张；两者都排除新客户。精确分币不验证周期/FX/贷项/群组政策，也不复现已确认总账收入。')}</p></section>
<section class="panel"><h2>${t('Recurring cohort evidence review','经常性群组证据审核')}</h2><div class="grid">
${fields.map(([f,label,value])=>`<label>${label}<input id="sub-${f}" type="number" min="0" max="1000000000" step="0.01" value="${value}"></label>`).join('')}
<label>${t('Cohort/attribution/credit evidence','群组/归属/贷项证据')}<select id="sub-cohortEvidence">${evidenceOptions}</select></label>
<label>${t('Currency/period/normalization evidence','货币/周期/归一化证据')}<select id="sub-currencyPeriodEvidence">${evidenceOptions}</select></label></div>
<output id="sub-result" role="status" aria-live="polite"></output></section>${cost.body}`;
  const uiLabels={grr:t('Reported GRR','填报 GRR'),nrr:t('Reported NRR','填报 NRR'),gross:t('Gross retained recurring USD','毛保留经常性 USD'),ending:t('Ending cohort recurring USD','期末群组经常性 USD'),excluded:t('New recurring USD excluded','排除新经常性 USD'),empty:t('undefined / zero baseline','未定义 / 零基数'),error:t('Input blocked: ','输入未通过：')};
  const script=`${cost.script}
${code}
const states=${JSON.stringify(states)},uiLabels=${JSON.stringify(uiLabels)};
const formatRate=value=>value===null?uiLabels.empty:value.toFixed(2)+'%';
const formatMoney=value=>new Intl.NumberFormat('${zh?'zh-CN':'en-US'}',{style:'currency',currency:'USD'}).format(value/100);
function updateSubscription(){const input={};for(const f of ['starting','expansion','contraction','churn','newCustomer','cohortEvidence','currencyPeriodEvidence'])input[f]=document.getElementById('sub-'+f).value;const output=document.getElementById('sub-result');try{const r=SubscriptionRetention.inspect(input);output.className='';output.textContent=[states[r.state],uiLabels.grr+': '+formatRate(r.grrPct),uiLabels.nrr+': '+formatRate(r.nrrPct),uiLabels.gross+': '+formatMoney(r.grossRetainedCents),uiLabels.ending+': '+formatMoney(r.endCohortCents),uiLabels.excluded+': '+formatMoney(r.newRevenueExcludedCents)].join(' · ');}catch(error){output.className='error';output.textContent=uiLabels.error+error.message;}}
document.querySelectorAll('input[id^="sub-"]').forEach(x=>x.addEventListener('input',updateSubscription));document.querySelectorAll('select[id^="sub-"]').forEach(x=>x.addEventListener('change',updateSubscription));updateSubscription();`;
  write(`workbench.${lang}.html`,render.page({round:'R451',lang,title:t('110% NRR can coexist with 80% GRR','110% NRR 可与 80% GRR 同时出现'),body,script}).replace('</style>','select{font:inherit;padding:10px;width:100%;background:var(--cp-surface);color:var(--cp-text);border:1px solid var(--cp-border-strong);border-radius:.625rem}select:focus-visible{outline:3px solid var(--cp-accent)}</style>'));
  const cards=[
    ['HANDS-ON · SUBSCRIPTION RETENTION',t('Five analytics paths need a frozen recurring cohort','五条分析路径需要冻结经常性群组'),`<div class="three"><div class="box"><h2>${t('Business','业务')}</h2><p>${t('Recurring losses, expansion and customer-success review','经常性损失、扩张与客户成功审核')}</p></div><div class="box"><h2>${t('Contract','契约')}</h2><pre>customer / subscription\ncohort / cutoff / credits\nperiod / currency / FX</pre></div><div class="box"><h2>${t('Decision','决策')}</h2><p>${t('Historical cohort, not individual churn prediction','历史群组，不是个体流失预测')}</p><span class="badge">${t('New customers excluded','排除新客户')}</span></div></div><div class="box">${platforms.map(escape).join('<br>')}</div>`,t('SYNTHETIC local exact-cents fixtures, Node.js only. No real contracts, native Finance calculation, churn-model run or customer activation.','SYNTHETIC 本地精确分币样例，仅 Node.js。无真实合同、不计算原生 Finance、不运行流失模型、不触达客户。')],
    ['SCENARIO: EXPANSION AND BASE LOSS',t('110% NRR can hide an 80% gross retained base','110% NRR 可掩盖 80% 毛保留基数'),`<blockquote><pre>${escape(JSON.stringify(cases[0].input,null,2))}</pre></blockquote><div class="two"><div class="box"><h2>GRR</h2><p>${cases[0].actual.grrPct}%</p></div><div class="box"><h2>NRR</h2><p>${cases[0].actual.nrrPct}%</p></div></div><div class="box">${t('New recurring revenue excluded: USD 2,000; not retention numerator.','排除新经常性收入 USD 2,000，不进入留存分子。')}</div>`,t('Rates are sealed synthetic starting-cohort arithmetic. No profitability, customer satisfaction, product-market-fit or future churn claim.','率为封存合成起始群组算术，不宣称盈利、客户满意、产品市场匹配或未来流失。')],
    ['WHAT I TESTED',t(`${cases.length} fixtures preserve expansion, exclusion and zero base`,`${cases.length} 个样例保留扩张、排除与零基数`),table(['SCENARIO','TASK','ANSWER','ACTION'],cases.map(c=>[c.id,'Recurring review',`GRR ${rate(c.actual.grrPct)} / NRR ${rate(c.actual.nrrPct)}`,c.actual.state])),t('Zero recurring base leaves rates null even with positive ending amount; a fully churned positive base gives real 0%.','即使期末金额为正，零经常性基数率仍为 null；正基数完全流失才为真实 0%。')],
    ['UNDER THE HOOD',t('New-customer revenue never enters the retention numerator','新客户收入不进入留存分子'),`<pre>${escape(JSON.stringify(cases[2].input,null,2))}</pre><p class="arrow">↓ ${t('exact-cents recurring attribution','精确分币经常性归属')}</p><pre>${escape('gross = start - contraction - churn\nending cohort = gross + expansion\nGRR = gross / start\nNRR = ending cohort / start\nnew customer amount → EXCLUDED\nstart = 0 → null rates\nfailed / unknown evidence → BLOCK / INCOMPLETE\nNever write contracts or accounting revenue')}</pre>`,t('Inputs must be same-period normalized USD under an approved cohort/FX/credit contract. This is not native Finance or prediction output.','输入须为批准群组/FX/贷项契约下的同周期归一化 USD，不是原生 Finance 或预测输出。')],
    ['ROBUSTNESS CHECK',t('New revenue changes by $18,000 while NRR stays 110%','新收入增 $18,000 而 NRR 保持 110%'),table(['QUESTION','ORIGINAL','PERTURBED','CHANGE'],[
      [t('New revenue excluded','排除新收入'),'USD 2,000','USD 20,000',`USD ${(cases[2].actual.newRevenueExcludedCents-cases[0].actual.newRevenueExcludedCents)/100}`],
      ['NRR',rate(cases[0].actual.nrrPct),rate(cases[2].actual.nrrPct),'0 pts'],
      [t('Expansion removed','移除扩张'),'USD 3,000','USD 0',t('GRR remains 80%','GRR 仍为 80%')],
      ['NRR without expansion',rate(cases[0].actual.nrrPct),rate(cases[1].actual.nrrPct),`${cases[1].actual.nrrPct-cases[0].actual.nrrPct} pts`]
    ]),t('Expansion and new acquisition are different categories. Duplicate or mixed-currency attribution must not masquerade as retention growth.','扩张与新获取是不同分类；重复或混币归属不能伪装成留存增长。')],
    ['LATENCY · EVIDENCE GAP',t('Fast queries are not recognized revenue or churn accuracy','查询快不是确认收入或流失准确率'),table(['PATH','SOURCE FRESHNESS','QUERY','CHURN MODEL'],platforms.map(p=>[p,'not measured','not measured','not run'])),t('Measure extraction/semantic freshness and query latency separately. Native accounting and per-customer prediction require their own reconciliation and validation.','提取/语义新鲜度与查询时延分别测量；原生会计及逐客户预测需独立对账与验证。')],
    ['MY TAKE',t('Keep recurring metrics separate from accounting and activation','经常性指标须与会计及触达分开'),`<div class="two"><div class="box good"><h2>✅ ${t('Good fit','适用')}</h2><p>${t('Starting-cohort losses/expansion, new-customer exclusion, currency-period review and complete TCO.','起始群组损失/扩张、新客户排除、货币周期审核与完整 TCO。')}</p></div><div class="box bad"><h2>⛔ ${t('Not for','不适用')}</h2><p>${t('Native revenue recognition, tax/FX calculation, churn-model reproduction, contract changes or customer activation.','原生收入确认、税/FX 计算、流失模型复现、合同修改或客户触达。')}</p></div></div><pre>${t('Owners: finance + customer success + security + analytics\nReadiness: local reference design only\nProvenance: report.json + retention.cjs\nNative Finance / churn probability / live latency = null','负责人：财务 + 客户成功 + 安全 + 分析\n就绪度：仅本地参考设计\n来源：report.json + retention.cjs\n原生 Finance / 流失概率 / 实际时延 = null')}</pre>`,t('SYNTHETIC · independently_reproduced=false. Product module compatibility is an approved migration decision, not a command to disable production features.','SYNTHETIC · independently_reproduced=false。产品模块兼容属于批准迁移决定，不是关闭生产功能的命令。')]
  ];
  write(`cards.${lang}.html`,render.deck({round:'R451',lang,cards,digest}));
}
const labels=['Approved source exports','Approved contract events','Approved source exports','Approved source exports','Approved source exports'];
write('architecture.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 2400 1500" role="img" aria-labelledby="title desc"><title id="title">R451 subscription retention reference architectures</title><desc id="desc">Source finance and CRM applications own contracts, billing, accounting and approved customer actions. Five alternative analytical paths preserve recurring starting-cohort, currency-period and movement attribution. GRR excludes expansion while NRR includes starting-cohort expansion; both exclude new-customer revenue. Historical ratios are not native accounting or individual churn predictions.</desc><defs><marker id="arrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0L12 6L0 12Z" fill="#475569"/></marker></defs><rect width="2400" height="1500" fill="#f8fafc"/><g font-family="Segoe UI,Arial,sans-serif" fill="#0f172a"><text x="70" y="80" font-size="43" font-weight="700">Subscription retention: recurring cohorts are not accounting or prediction</text><text x="70" y="125" font-size="27">R451 · Alternative reference paths / 候选路径 · Synthetic USD cohort, no contract change or activation</text><rect x="70" y="175" width="2260" height="130" rx="16" fill="#e2e8f0" stroke="#64748b"/><text x="110" y="225" font-size="30" font-weight="700">SOURCE FINANCE / CRM AUTHORITY / CONTROL PLANE / 财务与 CRM 权威</text><text x="110" y="270" font-size="27">Contracts / amendments / cancellations · line-level accounting · recurring normalization · approved customer action</text>
${platforms.map((p,i)=>{const x=70+i*460;return `<rect x="${x}" y="365" width="420" height="540" rx="16" fill="#fff" stroke="#64748b"/><text x="${x+25}" y="415" font-size="28" font-weight="700">${escape(p)}</text><text x="${x+25}" y="485" font-size="23">${escape(labels[i])}</text><path d="M${x+210} 520V580" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><rect x="${x+20}" y="600" width="380" height="110" rx="12" fill="#eff6ff" stroke="#3b82f6"/><text x="${x+40}" y="650" font-size="24">Recurring cohort evidence</text><text x="${x+40}" y="687" font-size="23">Period / FX / attribution</text><path d="M${x+210} 735V785" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><text x="${x+25}" y="835" font-size="24">Authorized retention BI</text>`;}).join('')}
<rect x="70" y="980" width="2260" height="170" rx="16" fill="#dcfce7" stroke="#15803d"/><text x="110" y="1030" font-size="30" font-weight="700">REVENUE-OWNER REVIEW BOUNDARY / 收入负责人审核边界</text><text x="110" y="1080" font-size="27">Approved cohort + normalized currency / period + loss / expansion attribution → finance / customer-success review</text><text x="110" y="1125" font-size="27">No local native accounting, churn-model run, customer cancellation, renewal offer or activation.</text><rect x="70" y="1220" width="2260" height="130" rx="16" fill="#f1f5f9" stroke="#64748b"/><text x="110" y="1270" font-size="30" font-weight="700">METRIC BOUNDARY / 指标边界</text><text x="110" y="1315" font-size="27">GRR excludes expansion · NRR includes starting-cohort expansion · both exclude new customers · zero baseline → null</text><text x="70" y="1430" font-size="26">Text-labeled components only; no substitute vendor icons. / 仅使用文字组件，不绘制替代厂商图标。</text></g></svg>`);
console.log(`R451: generated and verified synthetic report ${digest}`);
