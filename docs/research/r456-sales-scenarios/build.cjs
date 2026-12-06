'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const render=require('../asset-renderer.cjs'),{escape,platforms,table}=render;
const {inspect}=require('./scenario.cjs'),fixtures=require('./fixtures.json');
const write=(name,text)=>fs.writeFileSync(path.join(__dirname,name),text);
const cases=fixtures.cases.map(c=>{const actual=inspect(c.input);assert.deepEqual(actual,c.expected);return {...c,actual,status:'pass'};});
const report={
  schema_version:1,round:'R456',provenance:'synthetic',independently_reproduced:false,
  scope:'One uniform open-basket scenario plus disjoint won amount; not native rollups/adjustments, predictive forecast, calibrated win probability, accounting or employee action',
  rounding:'Exact USD cents; whole 0..100 weight; half-up once at basket level',
  cases,platforms,native_prediction:null,win_probability_calibration:null,live_latency_ms:null,
  source_access_date:'2026-12-07',
  sources:[
    {url:'https://learn.microsoft.com/dynamics365/sales/choose-layout-and-columns-forecast',coverage:'Full fetch; column types, option sets and authorized forecasting-system-user field-security dependency'},
    {url:'https://learn.microsoft.com/dynamics365/sales/adjust-values-in-forecast',coverage:'Fetched direct/indirect/calculated adjustments and hierarchy constraints'},
    {url:'https://learn.microsoft.com/dynamics365/sales/analyze-revenue-outcome-using-predictive-forecasting',coverage:'Full fetch; scoring/premium prerequisites, empty predictions, open/new components and seven-day recalculation'},
    {url:'https://learn.microsoft.com/dynamics365/sales/project-accurate-revenue-sales-forecasting',coverage:'Fetched usage restriction against employment-impact decisions'}
  ]
};
const bytes=JSON.stringify(report,null,2)+'\n';write('report.json',bytes);
const digest=crypto.createHash('sha256').update(bytes).digest('hex'),code=fs.readFileSync(path.join(__dirname,'scenario.cjs'),'utf8');
const usd=n=>'$'+(n/100).toFixed(2);
for(const lang of ['en','zh-CN']) {
  const zh=lang==='zh-CN',t=(en,cn)=>zh?cn:en,cost=render.tco(lang);
  const states=zh?{
    'scenario-owner-review':'情景负责人审核；不是原生预测或会计批准',
    'below-target-scenario-review':'情景低于目标，交负责人审核；不是成交概率',
    'evidence-review-blocked':'范围/币种期间证据失败，审核被阻止',
    'evidence-incomplete':'范围/币种期间证据不完整'
  }:{
    'scenario-owner-review':'Scenario-owner review; NOT native prediction or accounting approval',
    'below-target-scenario-review':'Scenario below target; owner review, NOT a win probability',
    'evidence-review-blocked':'Failed scope/currency-period evidence; review blocked',
    'evidence-incomplete':'Scope/currency-period evidence incomplete'
  };
  const evidenceOptions=`<option value="unknown">${t('Unknown','未知')}</option><option value="pass">${t('Owner reports passed evidence','负责人填报证据通过')}</option><option value="fail">${t('Failed / unresolved','失败 / 未解决')}</option>`;
  const moneyFields=[
    ['wonAmount',t('Approved closed-won basket · USD','批准已赢单总体 · USD'),'10000.00'],
    ['openAmount',t('Disjoint approved open basket · USD','不重叠批准开放总体 · USD'),'50000.00'],
    ['targetAmount',t('Agreed scenario target · USD','约定情景目标 · USD'),'50000.00']
  ];
  const body=`<section class="notice"><strong>${t('Uniform scenario assumption only. No native prediction, rollup/adjustment update, accounting posting or employee evaluation.','仅统一情景假设。不运行原生预测、不更新汇总/调整、不作会计过账或人员评价。')}</strong><p>${t('Weight is not calibrated confidence. Native predictions, won/open/new components, manual adjustments and secured columns have separate evidence and freshness.','权重不是校准置信度。原生预测、赢单/开放/新增组成、手工调整及受保护列有独立证据与新鲜度。')}</p></section>
<section class="panel"><h2>${t('Disjoint won/open scenario and target review','不重叠赢单/开放情景与目标审核')}</h2><div class="grid">
${moneyFields.map(([id,label,value])=>`<label>${label}<input id="scenario-${id}" type="number" min="0" step="0.01" value="${value}"></label>`).join('')}
<label>${t('Uniform scenario weight · whole %, not confidence','统一情景权重 · 整数%，不是置信度')}<input id="scenario-weightPct" type="number" min="0" max="100" step="1" value="60"></label>
<label>${t('Disjoint scope/hierarchy/target evidence','不重叠范围/层级/目标证据')}<select id="scenario-scopeEvidence">${evidenceOptions}</select></label>
<label>${t('Currency/period/snapshot evidence','币种/期间/快照证据')}<select id="scenario-currencyPeriodEvidence">${evidenceOptions}</select></label></div>
<output id="scenario-result" role="status" aria-live="polite"></output></section>${cost.body}`;
  const labels={weighted:t('Weighted open','加权开放'),total:t('Scenario total','情景总额'),gap:t('Target gap','目标缺口'),error:t('Input blocked: ','输入未通过：')};
  const script=`${cost.script}
${code}
const states=${JSON.stringify(states)},uiLabels=${JSON.stringify(labels)};
function updateScenario(){const input={};for(const f of ['wonAmount','openAmount','targetAmount','weightPct','scopeEvidence','currencyPeriodEvidence'])input[f]=document.getElementById('scenario-'+f).value;const output=document.getElementById('scenario-result');try{const r=SalesScenario.inspect(input);output.className='';output.textContent=[states[r.state],uiLabels.weighted+': $'+(r.weightedOpenCents/100).toFixed(2),uiLabels.total+': $'+(r.scenarioCents/100).toFixed(2),uiLabels.gap+': $'+(r.targetGapCents/100).toFixed(2)].join(' · ');}catch(error){output.className='error';output.textContent=uiLabels.error+error.message;}}
document.querySelectorAll('input[id^="scenario-"]').forEach(x=>x.addEventListener('input',updateScenario));document.querySelectorAll('select[id^="scenario-"]').forEach(x=>x.addEventListener('change',updateScenario));updateScenario();`;
  write(`workbench.${lang}.html`,render.page({round:'R456',lang,title:t('A 60% pipeline weight is not a native predictive forecast','60% 管道权重不是原生预测'),body,script}).replace('</style>','select{font:inherit;padding:10px;width:100%;background:var(--cp-surface);color:var(--cp-text);border:1px solid var(--cp-border-strong);border-radius:.625rem}select:focus-visible{outline:3px solid var(--cp-accent)}</style>'));
  const c=cases[0];
  const cards=[
    ['HANDS-ON · SALES SCENARIOS',t('Five analytics paths need separate scenario and prediction contracts','五条分析路径需独立情景与预测契约'),`<div class="three"><div class="box"><h2>${t('Business','业务')}</h2><p>${t('Sales operations / finance aggregate what-if','销售运营/财务汇总 what-if')}</p></div><div class="box"><h2>${t('Contract','契约')}</h2><pre>won / open disjoint scope\nperiod / target / currency\nuniform assumption owner</pre></div><div class="box"><h2>${t('Decision','决策')}</h2><p>${t('Scenario review, not a calibrated forecast','情景审核，不是校准预测')}</p><span class="badge">${t('No employee action','不作人事行动')}</span></div></div><div class="box">${platforms.map(escape).join('<br>')}</div>`,t('SYNTHETIC local Node.js fixtures; no live opportunities, native forecast update, trained predictive model or accounting/employee action.','SYNTHETIC 本地 Node.js 样例；无真实商机、不更新原生预测、不训练预测模型、不作会计/人员行动。')],
    ['SCENARIO: UNIFORM WEIGHT',t(`${c.input.weightPct}% assumption yields ${usd(c.actual.scenarioCents)}, not confidence`,`${c.input.weightPct}% 假设得到 ${usd(c.actual.scenarioCents)}，不是置信度`),`<blockquote><pre>${escape(JSON.stringify(c.input,null,2))}</pre></blockquote><div class="two"><div class="box"><h2>${t('Scenario weight','情景权重')}</h2><p>${c.input.weightPct}% ${t('assumption only','仅假设')}</p><div class="bar"><span style="width:${c.input.weightPct}%"></span></div></div><div class="box"><h2>${t('Target gap','目标缺口')}</h2><p>${usd(c.actual.targetGapCents)}</p></div></div><div class="box"><span class="badge">${t('Not native Prediction or accounting approval','不是原生 Prediction 或会计批准')}</span></div>`,t('Synthetic basket-level what-if. A uniform open weight does not model predicted new opportunities, native adjustments or probability calibration.','合成总体级 what-if；统一开放权重不建模预测新增商机、原生调整或概率校准。')],
    ['WHAT I TESTED',t(`${cases.length} fixtures preserve weights, signed gaps and missing evidence`,`${cases.length} 个样例保留权重、有符号缺口和缺失证据`),table(['SCENARIO','TASK','ANSWER','ACTION'],cases.map(x=>[x.id,'Scenario review',usd(x.actual.scenarioCents),x.actual.state])),t('Zero weight keeps won only; full weight includes the approved open basket. Above-target scenarios are not proof of actual attainment or future close probability.','零权重只保留赢单，满权重纳入批准开放总体；情景超目标不证明真实达成或未来成交概率。')],
    ['UNDER THE HOOD',t('Basket weighting does not reproduce native rollup or prediction','总体加权不复现原生汇总或预测'),`<pre>${escape(JSON.stringify(c.input,null,2))}</pre><p class="arrow">↓ ${t('scenario arithmetic','情景算术')}</p><pre>${escape('weightedOpen = halfUp(openCents × weight / 100)\nscenario = disjointWon + weightedOpen\ntargetGap = target - scenario\nfailed scope/currency → BLOCK\nunknown evidence → INCOMPLETE\notherwise → SCENARIO OWNER REVIEW\nNative rollup / adjustment / prediction are separate\nNever change forecast, accounting or employment')}</pre>`,t('Half-up once at basket level is a local contract, not a native per-line rounding policy. Empty secured/prediction columns are not zero.','总体级一次 half-up 是本地契约，不是原生逐行舍入政策；空受保护列/预测列不是零。')],
    ['ROBUSTNESS CHECK',t('One extra weight point changes the scenario by $500','权重增加一个百分点使情景增加 $500'),table(['QUESTION','ORIGINAL','PERTURBED','CHANGE'],[
      [t('Scenario weight','情景权重'),cases[0].input.weightPct+'%',cases[1].input.weightPct+'%','1 pt'],
      [t('Scenario amount','情景金额'),usd(cases[0].actual.scenarioCents),usd(cases[1].actual.scenarioCents),usd(cases[1].actual.scenarioCents-cases[0].actual.scenarioCents)],
      [t('Scope evidence','范围证据'),'pass','unknown',cases[4].actual.state],
      [t('Currency/period','币种/期间'),'pass','fail',cases[5].actual.state]
    ]),t('A sensitivity result is not model robustness or accuracy. Current native predictions have their own prerequisite, component and recalculation evidence.','敏感性结果不是模型鲁棒性或准确率；原生预测有独立前提、组成与重算证据。')],
    ['LATENCY · EVIDENCE GAP',t('No native predictive query latency is measured on five paths','五条路径均未测量原生预测查询时延'),table(['PATH','NATIVE PREDICTION','CALIBRATION','QUERY LATENCY'],platforms.map(p=>[p,'not reproduced','not measured','not measured'])),t('Separate source/rollup/adjustment freshness from native predictive recalculation and analytical query latency. No invented accuracy, uplift or vendor ranking.','区分源/汇总/调整新鲜度、原生预测重算与分析查询时延；不虚构准确率、提升或厂商排名。')],
    ['MY TAKE',t('Scenario assumptions belong beside, not inside, native predictions','情景假设应与原生预测并列，不混入预测'),`<div class="two"><div class="box good"><h2>✅ ${t('Good fit','适用')}</h2><p>${t('Disjoint won/open snapshots, explicit assumptions, adjustment lineage, signed target gaps and complete analytics TCO.','不重叠赢单/开放快照、明确假设、调整血缘、有符号目标缺口与完整分析 TCO。')}</p></div><div class="box bad"><h2>⛔ ${t('Not for','不适用')}</h2><p>${t('Calibrated win probabilities, native predictive reproduction, accounting revenue or compensation/employment decisions.','校准成交概率、原生预测复现、会计收入或薪酬/人事决定。')}</p></div></div><pre>${t('Owners: Sales Ops + finance + security + analytics\nReadiness: local reference design only\nProvenance: report.json + scenario.cjs\nNative prediction / calibration / live latency = null','负责人：销售运营 + 财务 + 安全 + 分析\n就绪度：仅本地参考设计\n来源：report.json + scenario.cjs\n原生预测 / 校准 / 实际时延 = null')}</pre>`,t('SYNTHETIC · independently_reproduced=false. Native premium/scoring prerequisites and field-security system-user access need owner validation.','SYNTHETIC · independently_reproduced=false。原生 premium/评分前提及字段安全 system user 访问须负责人验证。')]
  ];
  write(`cards.${lang}.html`,render.deck({round:'R456',lang,cards,digest}));
}
write('architecture.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 2400 1500" role="img" aria-labelledby="title desc"><title id="title">R456 sales scenario reference architectures</title><desc id="desc">Sales operations and finance own opportunity scope, hierarchy, period, targets, currencies and scenario assumptions. Five analytical paths preserve won/open facts and adjustment lineage. Uniform scenario weighting is separate from native predictive forecasting, calibrated probabilities, accounting recognition and employee decisions.</desc><defs><marker id="arrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0L12 6L0 12Z" fill="#475569"/></marker></defs><rect width="2400" height="1500" fill="#f8fafc"/><g font-family="Segoe UI,Arial,sans-serif" fill="#0f172a"><text x="70" y="80" font-size="43" font-weight="700">Sales scenarios: a uniform weight is not native prediction</text><text x="70" y="125" font-size="27">R456 · Alternative reference paths / 候选路径 · Synthetic aggregate what-if; no model run</text><rect x="70" y="175" width="2260" height="130" rx="16" fill="#e2e8f0" stroke="#64748b"/><text x="110" y="225" font-size="30" font-weight="700">SALES / FINANCE AUTHORITY / CONTROL PLANE / 销售与财务权威</text><text x="110" y="270" font-size="27">Opportunity scope / hierarchy · period / currency / target · won/open disjointness · assumption owner</text>
${platforms.map((p,i)=>{const x=70+i*460;return `<rect x="${x}" y="365" width="420" height="540" rx="16" fill="#fff" stroke="#64748b"/><text x="${x+25}" y="415" font-size="28" font-weight="700">${escape(p)}</text><text x="${x+25}" y="485" font-size="23">Approved CRM / target extracts</text><path d="M${x+210} 520V580" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><rect x="${x+20}" y="600" width="380" height="110" rx="12" fill="#eff6ff" stroke="#3b82f6"/><text x="${x+40}" y="650" font-size="24">Won / open / adjustment facts</text><text x="${x+40}" y="687" font-size="23">Scope / versions / assumptions</text><path d="M${x+210} 735V785" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><text x="${x+25}" y="835" font-size="24">Authorized scenario BI</text>`;}).join('')}
<rect x="70" y="980" width="2260" height="170" rx="16" fill="#dcfce7" stroke="#15803d"/><text x="110" y="1030" font-size="30" font-weight="700">SCENARIO REVIEW / 情景审核</text><text x="110" y="1080" font-size="27">Disjoint won + uniformly weighted open → signed target gap → scenario-owner review only</text><text x="110" y="1125" font-size="27">No local native prediction, forecast adjustment, accounting posting, employee rating or customer action.</text><rect x="70" y="1220" width="2260" height="130" rx="16" fill="#f1f5f9" stroke="#64748b"/><text x="110" y="1270" font-size="30" font-weight="700">NATIVE MEASURE BOUNDARIES / 原生指标边界</text><text x="110" y="1315" font-size="27">Rollup ≠ manual adjustment ≠ uniform scenario ≠ predictive open/new ≠ recognized revenue ≠ cash</text><text x="70" y="1430" font-size="26">Text-labeled components only; no substitute vendor icons. / 仅使用文字组件，不绘制替代厂商图标。</text></g></svg>`);
console.log(`R456: generated and verified synthetic report ${digest}`);
