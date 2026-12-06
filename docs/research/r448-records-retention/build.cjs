'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const render=require('../asset-renderer.cjs'),{escape,platforms,table}=render;
const {inspect}=require('./retention.cjs'),fixtures=require('./fixtures.json');
const write=(name,text)=>fs.writeFileSync(path.join(__dirname,name),text);
const cases=fixtures.cases.map(c=>{const actual=inspect(c.input);assert.deepEqual(actual,c.expected);return {...c,actual,status:'pass'};});
const report={
  schema_version:1,round:'R448',provenance:'synthetic',independently_reproduced:false,
  scope:'Whole-day reported retention/hold review; not a statutory period, cloud policy/timestamp validator, legal certification or deletion',
  cases,platforms,legal_guarantee:null,copy_purge_latency_ms:null,cloud_query_latency_ms:null,
  source_access_date:'2026-12-07',
  sources:[
    {url:'https://learn.microsoft.com/azure/storage/blobs/immutable-storage-overview',coverage:'Microsoft Learn fetch; time-based and legal-hold policies, container/version-specific scope'},
    {url:'https://learn.microsoft.com/purview/retention',coverage:'Microsoft 365 workload and in-place retained-copy scope; external analytical enforcement not assumed'},
    {url:'https://docs.databricks.com/aws/en/tables/history',coverage:'Official AWS-specific warning against table history as long-term archival backup'},
    {url:'https://docs.snowflake.com/en/user-guide/data-time-travel',coverage:'Bounded historical access/restore; not an end-to-end immutable records certification'},
    {url:'https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html',coverage:'S3 retention/legal holds protect specific object versions; other versions have their own lifecycle'},
    {url:'https://docs.cloud.google.com/storage/docs/bucket-lock',coverage:'Official current search excerpts; full fetch failed transport'}
  ]
};
const bytes=JSON.stringify(report,null,2)+'\n';write('report.json',bytes);
const digest=crypto.createHash('sha256').update(bytes).digest('hex'),code=fs.readFileSync(path.join(__dirname,'retention.cjs'),'utf8');
for(const lang of ['en','zh-CN']) {
  const zh=lang==='zh-CN',t=(en,cn)=>zh?cn:en,cost=render.tco(lang);
  const states=zh?{
    'records-owner-disposal-review-required':'仍须记录负责人处置审核，不是删除授权',
    'hold-active-blocked':'有效保全阻止处置审核，期限到期也不解除',
    'disposal-review-blocked':'策略/副本证据失败，处置审核被阻止',
    'evidence-incomplete':'保全/策略/副本证据不完整',
    'retention-not-elapsed':'技术示例保留期未满'
  }:{
    'records-owner-disposal-review-required':'Records-owner disposal review required; NOT deletion authorization',
    'hold-active-blocked':'Active hold blocks disposal review even after duration elapsed',
    'disposal-review-blocked':'Failed policy/copy evidence; disposal review blocked',
    'evidence-incomplete':'Hold/policy/copy evidence incomplete',
    'retention-not-elapsed':'Technical example retention has not elapsed'
  };
  const evidenceOptions=`<option value="unknown">${t('Unknown','未知')}</option><option value="pass">${t('Owner reports passed evidence','负责人填报证据通过')}</option><option value="fail">${t('Failed / unresolved','失败 / 未解决')}</option>`;
  const body=`<section class="notice"><strong>${t('Reported whole-day review only; no cloud policies, legal decisions, hold release or deletion.','仅整天填报审核，不配置云策略、不作法律决定、不解除保全、不删除。')}</strong><p>${t('365 days is a synthetic duration, not a statutory year. This does not inspect native expiry timestamps, cloud policy limits or downstream copies; every disposition needs authorized owners.','365 天是合成期限，不是法定年。不检查原生到期时间、云策略限制或下游副本；所有处置都需授权负责人。')}</p></section>
<section class="panel"><h2>${t('Retention and hold review preflight','保留与保全审核预检')}</h2><div class="grid">
<label>${t('Reported age · whole days','填报年龄 · 整天')}<input id="records-ageDays" type="number" min="0" max="1000000" step="1" value="365"></label>
<label>${t('Reviewed technical duration · whole days','已审核技术期限 · 整天')}<input id="records-policyDays" type="number" min="1" max="1000000" step="1" value="365"></label>
<label>${t('Hold state (not inferred from age)','保全状态（不从年龄推断）')}<select id="records-hold"><option value="unknown">${t('Unknown','未知')}</option><option value="clear">${t('Owner reports clear','负责人填报无有效保全')}</option><option value="active">${t('Active hold','有效保全')}</option></select></label>
<label>${t('Policy/scope evidence','策略/范围证据')}<select id="records-policyEvidence">${evidenceOptions}</select></label>
<label>${t('Downstream copy inventory/evidence','下游副本清单/证据')}<select id="records-copiesEvidence">${evidenceOptions}</select></label></div>
<output id="records-result" role="status" aria-live="polite"></output></section>${cost.body}`;
  const uiLabels={remaining:t('Illustrative remaining days','示例剩余天数'),caution:t('Not a native expiry deadline or deletion permission','不是原生到期时刻或删除权限'),error:t('Input blocked: ','输入未通过：')};
  const script=`${cost.script}
${code}
const states=${JSON.stringify(states)},uiLabels=${JSON.stringify(uiLabels)};
function updateRecords(){const input={};for(const f of ['ageDays','policyDays','hold','policyEvidence','copiesEvidence'])input[f]=document.getElementById('records-'+f).value;const output=document.getElementById('records-result');try{const r=RecordsRetention.inspect(input);output.className='';output.textContent=[states[r.state],uiLabels.remaining+': '+r.remainingDays,uiLabels.caution].join(' · ');}catch(error){output.className='error';output.textContent=uiLabels.error+error.message;}}
document.querySelectorAll('input[id^="records-"]').forEach(x=>x.addEventListener('input',updateRecords));document.querySelectorAll('select[id^="records-"]').forEach(x=>x.addEventListener('change',updateRecords));updateRecords();`;
  write(`workbench.${lang}.html`,render.page({round:'R448',lang,title:t('Retention expiry cannot release a hold or erase all copies','保留到期不能解除保全或清除全部副本'),body,script}).replace('</style>','select{font:inherit;padding:10px;width:100%;background:var(--cp-surface);color:var(--cp-text);border:1px solid var(--cp-border-strong);border-radius:.625rem}select:focus-visible{outline:3px solid var(--cp-accent)}</style>'));
  const cards=[
    ['HANDS-ON · RECORDS RETENTION',t('Five analytics paths need copy-specific retention','五条分析路径需要逐副本保留控制'),`<div class="three"><div class="box"><h2>${t('Business','业务')}</h2><p>${t('Finance/audit record preservation and controlled disposition','财务/审计记录保存与受控处置')}</p></div><div class="box"><h2>${t('Contract','契约')}</h2><pre>record / version\nhold / retention\ncopies / recipients</pre></div><div class="box"><h2>${t('Decision','决策')}</h2><p>${t('Archive protection is not analytical-copy disposal','归档保护不是分析副本处置')}</p><span class="badge">${t('No deletion','不删除')}</span></div></div><div class="box">${platforms.map(escape).join('<br>')}</div>`,t('SYNTHETIC local day-bucket fixtures; Node.js only. No real documents, policy lock, legal certification, hold release or deletion.','SYNTHETIC 本地整天样例，仅 Node.js。无真实文档、策略锁定、法律认证、保全解除或删除。')],
    ['SCENARIO: EXPIRED TECHNICAL DURATION',t('365 elapsed days still require disposal review','已过 365 天仍需处置审核'),`<blockquote><pre>${escape(JSON.stringify(cases[1].input,null,2))}</pre></blockquote><div class="two"><div class="box"><h2>${t('Example remaining','示例剩余')}</h2><p>${cases[1].actual.remainingDays} ${t('days','天')}</p></div><div class="box"><h2>${t('Result','结果')}</h2><p>${t('Records-owner review, not deletion','记录负责人审核，不是删除')}</p></div></div><div class="box"><span class="badge">${t('Confirm holds and copies','确认保全与副本')}</span><p>${t('The duration is synthetic and not a legal year or native expiry timestamp.','期限为合成示例，不是法律年或原生到期时间戳。')}</p></div>`,t('An active hold blocks after duration elapsed. Unknown downstream copies cannot be interpreted as an empty inventory.','有效保全在期限到期后仍阻止；未知下游副本不能解释为清单为空。')],
    ['WHAT I TESTED',t(`${cases.length} fixtures retain holds, exact day and unknown copies`,`${cases.length} 个样例保留保全、精确天界与未知副本`),table(['SCENARIO','TASK','ANSWER','ACTION'],cases.map(c=>[c.id,'Day-bucket review',`${c.actual.remainingDays} days remaining`,c.actual.state])),t('Deterministic evidence assertions, not native cloud-policy validation. Explicit zero age is valid; missing duration or hold is not zero.','确定性证据断言，不是原生云策略验证。显式零年龄有效；缺失期限或保全不是零。')],
    ['UNDER THE HOOD',t('Expired duration cannot override an active hold','到期不能覆盖有效保全'),`<pre>${escape(JSON.stringify(cases[2].input,null,2))}</pre><p class="arrow">↓ ${t('reported evidence planner','填报证据规划')}</p><pre>${escape('active hold → BLOCK\nfailed policy/copies → BLOCK\nunknown hold/evidence → INCOMPLETE\nage < policy duration → RETAIN\notherwise → OWNER DISPOSAL REVIEW\nremaining = max(0, duration - age)\nNever delete or release a hold here')}</pre>`,t('Native timestamp clocks, lock scope/mode, actual copies and legal applicability are not validated by this whole-day model.','整天模型不验证原生时间戳时钟、锁范围/模式、真实副本或法律适用性。')],
    ['ROBUSTNESS CHECK',t('One more day permits review, never deletion','多一天只允许审核，不允许删除'),table(['QUESTION','ORIGINAL','PERTURBED','CHANGE'],[
      [t('Reported age','填报年龄'),String(cases[0].input.ageDays),String(cases[1].input.ageDays),'1 day'],
      [t('Remaining duration','剩余期限'),'1 day','0 days',t('owner review only','仅负责人审核')],
      [t('Active hold after expiry','到期后有效保全'),'clear','active',cases[2].actual.state],
      [t('Downstream evidence','下游证据'),'pass','unknown',cases[3].actual.state]
    ]),t('Expiry, active holds and copy inventory are separate conditions. The synthetic 365-day example does not prescribe any statutory retention period.','到期、有效保全和副本清单是独立条件。合成 365 天示例不规定任何法定保留期。')],
    ['LATENCY · EVIDENCE GAP',t('Query latency is not downstream purge completion','查询时延不是下游清除完成'),table(['PATH','QUERY','COPY PURGE','LEGAL SCOPE'],platforms.map(p=>[p,'not measured','not measured','not certified'])),t('Verify original versions, analytical snapshots, exports, caches and derived indexes separately. No fabricated purge latency, legal-compliance percentage or savings.','分别核对原版本、分析快照、导出、缓存和派生索引。不虚构清除时延、法律合规百分比或节省。')],
    ['MY TAKE',t('Protect records separately from mutable analytical history','记录保护须独立于可变分析历史'),`<div class="two"><div class="box good"><h2>✅ ${t('Good fit','适用')}</h2><p>${t('Records/hold workflow design, archive/serving separation, copy-scope discussion and complete fixed-horizon TCO.','记录/保全流程设计、归档/服务分离、副本范围讨论与完整固定周期 TCO。')}</p></div><div class="box bad"><h2>⛔ ${t('Not for','不适用')}</h2><p>${t('Statutory deadlines, cloud policy deployment, legal certification, hold release or automatic record/copy deletion.','法定截止、云策略部署、法律认证、保全解除或自动记录/副本删除。')}</p></div></div><pre>${t('Owners: records/legal + privacy/security + archive + analytics\nReadiness: local reference design only\nProvenance: report.json + retention.cjs\nPurge latency and legal guarantee = null','负责人：记录/法务 + 隐私/安全 + 归档 + 分析\n就绪度：仅本地参考设计\n来源：report.json + retention.cjs\n清除时延与法律保证 = null')}</pre>`,t('SYNTHETIC · independently_reproduced=false. Table history is not archival proof; product retention capability is not an end-to-end legal certification.','SYNTHETIC · independently_reproduced=false。表历史不是归档证明，产品保留能力不是端到端法律认证。')]
  ];
  write(`cards.${lang}.html`,render.deck({round:'R448',lang,cards,digest}));
}
const labels=['Blob archive + Fabric','Blob archive + lakehouse','Archive + warehouse','Object Lock + analytics','Bucket retention + analytics'];
write('architecture.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 2400 1500" role="img" aria-labelledby="title desc"><title id="title">R448 records retention and analytics reference architectures</title><desc id="desc">Records and legal owners control hold and disposition instructions. Separately validated archives protect designated record versions while mutable analytical derivatives have their own access and retention policies. Five alternative serving paths require copy-specific evidence; expiry never automatically releases a hold or deletes all copies.</desc><defs><marker id="arrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0L12 6L0 12Z" fill="#475569"/></marker></defs><rect width="2400" height="1500" fill="#f8fafc"/><g font-family="Segoe UI,Arial,sans-serif" fill="#0f172a"><text x="70" y="80" font-size="43" font-weight="700">Records lifecycle: archive protection is not copy-disposal authorization</text><text x="70" y="125" font-size="27">R448 · Alternative reference paths / 候选路径 · Synthetic day-bucket review, no legal or deletion guarantee</text><rect x="70" y="175" width="2260" height="130" rx="16" fill="#e2e8f0" stroke="#64748b"/><text x="110" y="225" font-size="30" font-weight="700">RECORDS AUTHORITY / CONTROL PLANE / 记录权威与控制平面</text><text x="110" y="270" font-size="27">Records/legal owners · record versions · retention trigger / scope · holds · copy inventory · access / disposition proof</text>
${platforms.map((p,i)=>{const x=70+i*460;return `<rect x="${x}" y="365" width="420" height="540" rx="16" fill="#fff" stroke="#64748b"/><text x="${x+25}" y="415" font-size="28" font-weight="700">${escape(p)}</text><text x="${x+25}" y="485" font-size="23">${escape(labels[i])}</text><path d="M${x+210} 520V580" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><rect x="${x+20}" y="600" width="380" height="110" rx="12" fill="#eff6ff" stroke="#3b82f6"/><text x="${x+40}" y="650" font-size="24">Minimized analytical copy</text><text x="${x+40}" y="687" font-size="23">Separate access / retention</text><path d="M${x+210} 735V785" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><text x="${x+25}" y="835" font-size="24">Authorized evidence / BI</text>`;}).join('')}
<rect x="70" y="980" width="2260" height="170" rx="16" fill="#dcfce7" stroke="#15803d"/><text x="110" y="1030" font-size="30" font-weight="700">DISPOSITION REVIEW BOUNDARY / 处置审核边界</text><text x="110" y="1080" font-size="27">Elapsed technical duration + hold clearance + copy/policy evidence → authorized records-owner review</text><text x="110" y="1125" font-size="27">No local policy lock, legal certification, hold release or deletion is performed.</text><rect x="70" y="1220" width="2260" height="130" rx="16" fill="#f1f5f9" stroke="#64748b"/><text x="110" y="1270" font-size="30" font-weight="700">COPY-SPECIFIC EVIDENCE / 逐副本证据</text><text x="110" y="1315" font-size="27">Original/version archive → analytical history → exports → BI snapshots / caches → derived indexes → disposition proof</text><text x="70" y="1430" font-size="26">Text-labeled components only; no substitute vendor icons. / 仅使用文字组件，不绘制替代厂商图标。</text></g></svg>`);
console.log(`R448: generated and verified synthetic report ${digest}`);
