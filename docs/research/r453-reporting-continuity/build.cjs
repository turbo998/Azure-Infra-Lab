'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const render=require('../asset-renderer.cjs'),{escape,platforms,table}=render;
const {inspect}=require('./continuity.cjs'),fixtures=require('./fixtures.json');
const write=(name,text)=>fs.writeFileSync(path.join(__dirname,name),text);
const cases=fixtures.cases.map(c=>{const actual=inspect(c.input);assert.deepEqual(actual,c.expected);return {...c,actual,status:'pass'};});
const report={
  schema_version:1,round:'R453',provenance:'synthetic',independently_reproduced:false,
  scope:'Reported business recovery gap/duration and independent data/serving evidence; not native RPO/RTO, failover permission, measured cloud recovery or production readiness',
  cases,platforms,native_rpo_seconds:null,native_rto_seconds:null,live_latency_ms:null,
  source_access_date:'2026-12-07',
  sources:[
    {url:'https://learn.microsoft.com/fabric/security/reliability-fabric',coverage:'Full fetch; OneLake/Power BI scope, home-region dependency, degraded read and manual recovery'},
    {url:'https://learn.microsoft.com/azure/databricks/admin/disaster-recovery',coverage:'Full fetch; RPO/RTO, managed DR recommendation and corruption boundary'},
    {url:'https://learn.microsoft.com/azure/databricks/admin/managed-disaster-recovery',coverage:'Full fetch; gated access, selected categories, external metadata-only, paused/stopped assets and exclusions'},
    {url:'https://docs.snowflake.com/en/en/user-guide/account-replication-intro',coverage:'Fetched edition matrix, selected-object consistency and secondary promotion'},
    {url:'https://docs.aws.amazon.com/redshift/latest/mgmt/working-with-snapshots.html',coverage:'Fetched point-in-time backups and new-cluster restore with background loading'},
    {url:'https://aws.amazon.com/blogs/big-data/amazon-redshift-multi-region-disaster-recovery/',coverage:'Official search excerpts; cross-region snapshot/restore'},
    {url:'https://docs.cloud.google.com/bigquery/docs/managed-disaster-recovery',coverage:'Official search excerpts only; Enterprise Plus, backfill, paired reservations and slot prerequisites; full fetch transport failure'}
  ]
};
const bytes=JSON.stringify(report,null,2)+'\n';write('report.json',bytes);
const digest=crypto.createHash('sha256').update(bytes).digest('hex'),code=fs.readFileSync(path.join(__dirname,'continuity.cjs'),'utf8');
for(const lang of ['en','zh-CN']) {
  const zh=lang==='zh-CN',t=(en,cn)=>zh?cn:en,cost=render.tco(lang);
  const states=zh?{
    'within-targets-owner-review':'填报预算内，仍需业务负责人演练审核；不是生产就绪批准',
    'target-miss-owner-review':'填报 RPO 或 RTO 未满足，交负责人审核',
    'evidence-review-blocked':'数据/授权报表服务证据失败，审核被阻止',
    'evidence-incomplete':'数据/报表服务证据不完整'
  }:{
    'within-targets-owner-review':'Within reported budgets; business-owner drill review, NOT production readiness',
    'target-miss-owner-review':'Reported RPO or RTO target missed; owner review',
    'evidence-review-blocked':'Failed data/authorized-report evidence; review blocked',
    'evidence-incomplete':'Data/report-serving evidence incomplete'
  };
  const evidenceOptions=`<option value="unknown">${t('Unknown','未知')}</option><option value="pass">${t('Owner reports passed exercise evidence','负责人填报演练证据通过')}</option><option value="fail">${t('Failed / unresolved','失败 / 未解决')}</option>`;
  const fields=[
    ['gapSeconds',t('Reported business commit gap · seconds','填报业务提交间隙 · 秒'),600,0],
    ['recoverySeconds',t('Reported business recovery duration · seconds','填报业务恢复时长 · 秒'),1800,0],
    ['rpoSeconds',t('Agreed RPO budget · seconds','约定 RPO 预算 · 秒'),900,0],
    ['rtoSeconds',t('Agreed RTO budget · positive seconds','约定 RTO 预算 · 正整数秒'),3600,1]
  ];
  const body=`<section class="notice"><strong>${t('Reported exercise-budget review only. No native failover, restore, production query or readiness approval.','仅填报演练预算审核。不执行原生切换、恢复、生产查询或就绪批准。')}</strong><p>${t('A durable business recovery point is not backup-file age. Recovery ends at the agreed authorized, reconciled report acceptance point, not merely cluster startup.','持久业务恢复点不是备份文件年龄；恢复终点是约定授权、对账报表验收点，不是集群启动。')}</p></section>
<section class="panel"><h2>${t('Independent data-loss and business-recovery budgets','分别审核数据损失和业务恢复预算')}</h2><div class="grid">
${fields.map(([id,label,value,min])=>`<label>${label}<input id="continuity-${id}" type="number" min="${min}" max="31536000" step="1" value="${value}"></label>`).join('')}
<label>${t('Durable business-data exercise evidence','持久业务数据演练证据')}<select id="continuity-dataEvidence">${evidenceOptions}</select></label>
<label>${t('Authorized reconciled-report serving evidence','授权已对账报表服务证据')}<select id="continuity-servingEvidence">${evidenceOptions}</select></label></div>
<output id="continuity-result" role="status" aria-live="polite"></output></section>${cost.body}`;
  const labels={rpo:t('RPO headroom (s)','RPO 余量（秒）'),rto:t('RTO headroom (s)','RTO 余量（秒）'),error:t('Input blocked: ','输入未通过：')};
  const script=`${cost.script}
${code}
const states=${JSON.stringify(states)},uiLabels=${JSON.stringify(labels)};
function updateContinuity(){const input={};for(const f of ['gapSeconds','recoverySeconds','rpoSeconds','rtoSeconds','dataEvidence','servingEvidence'])input[f]=document.getElementById('continuity-'+f).value;const output=document.getElementById('continuity-result');try{const r=ReportingContinuity.inspect(input);output.className='';output.textContent=[states[r.state],uiLabels.rpo+': '+r.rpoHeadroomSeconds,uiLabels.rto+': '+r.rtoHeadroomSeconds].join(' · ');}catch(error){output.className='error';output.textContent=uiLabels.error+error.message;}}
document.querySelectorAll('input[id^="continuity-"]').forEach(x=>x.addEventListener('input',updateContinuity));document.querySelectorAll('select[id^="continuity-"]').forEach(x=>x.addEventListener('change',updateContinuity));updateContinuity();`;
  write(`workbench.${lang}.html`,render.page({round:'R453',lang,title:t('Data recovery is not authorized business-report recovery','数据恢复不等于授权业务报表恢复'),body,script}).replace('</style>','select{font:inherit;padding:10px;width:100%;background:var(--cp-surface);color:var(--cp-text);border:1px solid var(--cp-border-strong);border-radius:.625rem}select:focus-visible{outline:3px solid var(--cp-accent)}</style>'));
  const c=cases[0];
  const cards=[
    ['HANDS-ON · REPORTING CONTINUITY',t('Five DR paths need business-report acceptance','五条 DR 路径需要业务报表验收'),`<div class="three"><div class="box"><h2>${t('Business','业务')}</h2><p>${t('Period-close / executive reports during regional outage','区域故障期间关账/管理报表')}</p></div><div class="box"><h2>${t('Contract','契约')}</h2><pre>durable business commit\nreconciled cutoff / audience\ndata + serving evidence</pre></div><div class="box"><h2>${t('Decision','决策')}</h2><p>${t('Independent RPO/RTO owner review','独立 RPO/RTO 负责人审核')}</p><span class="badge">${t('No failover approval','不批准切换')}</span></div></div><div class="box">${platforms.map(escape).join('<br>')}</div>`,t('SYNTHETIC local Node.js fixtures; no cloud failover/restore. Vendor timing guarantees and native RPO/RTO are not measured.','SYNTHETIC 本地 Node.js 样例；未执行云切换/恢复。不测量厂商时间承诺或原生 RPO/RTO。')],
    ['SCENARIO: REPORTED EXERCISE',t(`${c.actual.rpoHeadroomSeconds}s / ${c.actual.rtoHeadroomSeconds}s headroom still needs serving proof`,`${c.actual.rpoHeadroomSeconds} / ${c.actual.rtoHeadroomSeconds} 秒余量仍需服务证据`),`<blockquote><pre>${escape(JSON.stringify(c.input,null,2))}</pre></blockquote><div class="two"><div class="box"><h2>${t('Data-loss budget','数据损失预算')}</h2><p>${c.input.rpoSeconds} − ${c.input.gapSeconds} = ${c.actual.rpoHeadroomSeconds} s</p></div><div class="box"><h2>${t('Business-recovery budget','业务恢复预算')}</h2><p>${c.input.rtoSeconds} − ${c.input.recoverySeconds} = ${c.actual.rtoHeadroomSeconds} s</p></div></div><div class="box"><span class="badge">${t('Business-owner review, not readiness','业务负责人审核，不是就绪批准')}</span></div>`,t('Synthetic timings, not a cloud benchmark. Evidence is owner-reported; a restored dataset or started warehouse does not establish authorized fresh reporting.','合成时间，不是云基准。证据由负责人填报；数据集恢复或仓库启动不证明授权新鲜报表服务。')],
    ['WHAT I TESTED',t(`${cases.length} fixtures separate target misses from evidence failures`,`${cases.length} 个样例区分目标未满足与证据失败`),table(['SCENARIO','TASK','ANSWER','ACTION'],cases.map(x=>[x.id,'RPO/RTO review',`${x.actual.rpoHeadroomSeconds}/${x.actual.rtoHeadroomSeconds} s`,x.actual.state])),t('Exact budgets are within; one-second misses are not. Unknown and failed evidence override an otherwise healthy reported budget.','恰好在预算内，超一秒不满足；未知或失败证据覆盖看似正常的填报预算。')],
    ['UNDER THE HOOD',t('Two budget checks do not test native failover','两项预算检查不测试原生故障切换'),`<pre>${escape(JSON.stringify(cases[5].input,null,2))}</pre><p class="arrow">↓ ${t('reported exercise review','填报演练审核')}</p><pre>${escape('rpoHeadroom = targetRPO - reportedGap\nrtoHeadroom = targetRTO - businessDuration\nfailed data/serving evidence → BLOCK\nunknown evidence → INCOMPLETE\neither headroom < 0 → TARGET MISS REVIEW\nboth >= 0 → OWNER REVIEW, not readiness\nNever call cloud failover or change sharing')}</pre>`,t('End-to-end RTO ends at the signed business-report acceptance point. Replica availability, metadata recovery and application serving are separate.','端到端 RTO 终点是签署的业务报表验收点；副本可用、元数据恢复和应用服务分别验证。')],
    ['ROBUSTNESS CHECK',t('One second beyond either budget changes the review','任一预算超出一秒就改变审核'),table(['QUESTION','ORIGINAL','PERTURBED','CHANGE'],[
      [t('Reported gap (s)','填报间隙（秒）'),String(cases[1].input.gapSeconds),String(cases[2].input.gapSeconds),'1 s'],
      [t('Recovery duration (s)','恢复时长（秒）'),String(cases[1].input.recoverySeconds),String(cases[3].input.recoverySeconds),'1 s'],
      [t('Durable data evidence','持久数据证据'),'pass','unknown',cases[4].actual.state],
      [t('Authorized report serving','授权报表服务'),'pass','fail',cases[5].actual.state]
    ]),t('A zero RPO target is explicit and valid. Missing duration is not zero; copied data and readable stale BI are not proof of business acceptance.','显式零 RPO 目标有效；时长缺失不是零。复制数据与陈旧 BI 可读不证明业务验收。')],
    ['LATENCY · EVIDENCE GAP',t('No cloud recovery time is measured for the five paths','五条路径均未测量云恢复时长'),table(['PATH','NATIVE RPO','BUSINESS RTO','FAILOVER'],platforms.map(p=>[p,'not measured','not measured','not executed'])),t('Measure durable commits, replication completion, compute readiness and authorized reconciled serving separately. No vendor ranking or invented timing bars.','分别测量持久提交、复制完成、计算就绪与授权对账服务；不排名厂商、不虚构时间条形图。')],
    ['MY TAKE',t('Choose item coverage before a regional DR label','区域 DR 标签之前先选项目覆盖'),`<div class="two"><div class="box good"><h2>✅ ${t('Good fit','适用')}</h2><p>${t('Business-cutoff contracts, item/replica scope, identity/connection recovery, drills and complete primary-plus-DR TCO.','业务截止点契约、项目/副本范围、身份/连接恢复、演练及主区域加 DR 完整 TCO。')}</p></div><div class="box bad"><h2>⛔ ${t('Not for','不适用')}</h2><p>${t('Regional failover permission, measured native RPO/RTO, SLA certification, guaranteed standby compute or production readiness.','区域切换授权、已测量原生 RPO/RTO、SLA 认证、待机计算保证或生产就绪。')}</p></div></div><pre>${t('Owners: finance/reporting + continuity/SRE + security\nReadiness: local reference design only\nProvenance: report.json + continuity.cjs\nNative RPO / native RTO / live latency = null','负责人：财务/报表 + 连续性/SRE + 安全\n就绪度：仅本地参考设计\n来源：report.json + continuity.cjs\n原生 RPO / 原生 RTO / 实际时延 = null')}</pre>`,t('SYNTHETIC · independently_reproduced=false. Managed Databricks DR is gated; GCP evidence is search-only after a full-fetch transport failure.','SYNTHETIC · independently_reproduced=false。Databricks 托管 DR 须开通；GCP 全文传输失败后仅保留搜索证据。')]
  ];
  write(`cards.${lang}.html`,render.deck({round:'R453',lang,cards,digest}));
}
const paths=[
  ['OneLake / read-only Power BI','Item recovery / fresh BI'],
  ['Gated managed DR categories','External data / secrets / BI'],
  ['Selected replication group','Promote / clients / BI'],
  ['Cross-region snapshot','Restore / endpoints / BI'],
  ['Dataset + failover reservation','Slots / identity / BI']
];
write('architecture.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 2400 1500" role="img" aria-labelledby="title desc"><title id="title">R453 business reporting continuity reference architectures</title><desc id="desc">Finance and continuity owners define durable business recovery points and authorized reconciled report acceptance. Five alternative regional recovery paths have different data, metadata, compute and identity coverage. Reported RPO and RTO budget comparisons do not authorize failover or certify production readiness.</desc><defs><marker id="arrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0L12 6L0 12Z" fill="#475569"/></marker></defs><rect width="2400" height="1500" fill="#f8fafc"/><g font-family="Segoe UI,Arial,sans-serif" fill="#0f172a"><text x="70" y="80" font-size="43" font-weight="700">Regional data recovery is not business-report recovery</text><text x="70" y="125" font-size="27">R453 · Alternative reference paths / 候选路径 · Synthetic exercise budgets; no cloud failover</text><rect x="70" y="175" width="2260" height="130" rx="16" fill="#e2e8f0" stroke="#64748b"/><text x="110" y="225" font-size="30" font-weight="700">BUSINESS ACCEPTANCE / CONTROL PLANE / 业务验收与控制平面</text><text x="110" y="270" font-size="27">Finance + continuity/SRE + security · durable source commit · report cutoff / audience · RPO / RTO budgets</text>
${platforms.map((p,i)=>{const x=70+i*460;return `<rect x="${x}" y="365" width="420" height="540" rx="16" fill="#fff" stroke="#64748b"/><text x="${x+25}" y="415" font-size="28" font-weight="700">${escape(p)}</text><text x="${x+25}" y="485" font-size="23">${escape(paths[i][0])}</text><path d="M${x+210} 520V580" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><rect x="${x+20}" y="600" width="380" height="110" rx="12" fill="#eff6ff" stroke="#3b82f6"/><text x="${x+40}" y="650" font-size="24">Data / metadata / compute</text><text x="${x+40}" y="687" font-size="23">${escape(paths[i][1])}</text><path d="M${x+210} 735V785" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><text x="${x+25}" y="835" font-size="24">Authorized reconciled report</text>`;}).join('')}
<rect x="70" y="980" width="2260" height="170" rx="16" fill="#dcfce7" stroke="#15803d"/><text x="110" y="1030" font-size="30" font-weight="700">INDEPENDENT EXERCISE EVIDENCE / 独立演练证据</text><text x="110" y="1080" font-size="27">Durable business-commit gap → RPO review; accepted business-report recovery duration → RTO review</text><text x="110" y="1125" font-size="27">Both budgets + data/serving evidence → owner review only; no local failover, restore or readiness approval.</text><rect x="70" y="1220" width="2260" height="130" rx="16" fill="#f1f5f9" stroke="#64748b"/><text x="110" y="1270" font-size="30" font-weight="700">RECOVERY SCOPE BOUNDARIES / 恢复范围边界</text><text x="110" y="1315" font-size="27">Regional replica ≠ corruption backup ≠ metadata recovery ≠ started compute ≠ fresh authorized BI</text><text x="70" y="1430" font-size="26">Text-labeled components only; no substitute vendor icons. / 仅使用文字组件，不绘制替代厂商图标。</text></g></svg>`);
console.log(`R453: generated and verified synthetic report ${digest}`);
