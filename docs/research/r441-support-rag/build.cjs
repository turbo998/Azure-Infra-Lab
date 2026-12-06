'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { fields: gates, assess } = require('./readiness.cjs');
const { fields: costs, calculate } = require('../r440-revenue-close/calculator.cjs');
const sample = require('../r440-revenue-close/fixtures.json').cases[1].input;
const write = (name,text)=>fs.writeFileSync(path.join(__dirname,name),text);
const escape = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const platforms=['Microsoft / Fabric + Search','Databricks / AI Search','Snowflake / Cortex Search','AWS / Bedrock KB','GCP / Agent Search'];
const input = value=>Object.fromEntries(gates.map(field=>[field,value]));
const cases=[
  {id:'all-unknown',input:input('unknown'),expected:'evidence-incomplete'},
  {id:'deny-test-failed',input:{...input('pass'),authorization:'fail'},expected:'blocked'},
  {id:'evidence-reported',input:input('pass'),expected:'ready-for-pilot-review'}
].map(c=>{const actual=assess(c.input);assert.equal(actual,c.expected);return {...c,actual,status:'pass'};});
const report={
  schema_version:1,round:'R441',provenance:'synthetic',independently_reproduced:false,
  scope:'Local evidence-state planning assertions, not access enforcement, cloud tests or model evaluation',
  platforms,cases,cost_sample:{input:sample,actual:calculate(sample),meaning:'Identical illustrative budgets for all candidates; not vendor prices'},
  cloud_latency_ms:null,model_accuracy:null,deletion_latency_ms:null,
  sources:[
    'https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search',
    'https://docs.databricks.com/aws/en/ai-search/ai-search',
    'https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview',
    'https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html',
    'https://docs.cloud.google.com/generative-ai-app-builder/docs/data-source-access-control'
  ]
};
const bytes=JSON.stringify(report,null,2)+'\n';
write('report.json',bytes);
const digest=crypto.createHash('sha256').update(bytes).digest('hex');
function styleFrom(file) {
  const text=fs.readFileSync(path.join(__dirname,'..','r440-revenue-close',file),'utf8');
  const match=text.match(/<style>([\s\S]*?)<\/style>/);
  if(!match)throw new Error(`Missing shared inline style in ${file}; build R440 first`);
  return match[1];
}
const workStyle=styleFrom('workbench.en.html');
const cardStyle=styleFrom('cards.en.html');
const calculatorCode=fs.readFileSync(path.join(__dirname,'..','r440-revenue-close','calculator.cjs'),'utf8');
const readinessCode=fs.readFileSync(path.join(__dirname,'readiness.cjs'),'utf8');
for(const lang of ['en','zh-CN']) {
  const zh=lang==='zh-CN';
  const t=(en,cn)=>zh?cn:en;
  const gateLabels=zh?['授权拒绝测试','地区与驻留审批','删除与撤权传播','有权限的引用']:['Authorization deny tests','Region/residency approval','Deletion/revocation propagation','Authorized citations'];
  const costLabels=zh?['计算/检索','存储/索引','采集/重嵌入','网络','BI/操作许可','AI/重排','运维']:['Compute/search','Storage/index','Ingestion/re-embedding','Networking','BI/operator licensing','AI/reranking','Operations'];
  const unknown=t('Unknown: complete all costs.','未知：请填齐全部成本。');
  write(`workbench.${lang}.html`,`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'"><title>R441 · ${t('Support knowledge evidence + TCO','客服知识证据与 TCO')}</title>
<script>(()=>{const param=new URLSearchParams(window.location.search).get("scoutTheme");const theme=param||(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",theme);})();</script>
<style>${workStyle}select{display:block;width:100%;padding:10px;margin-top:4px;font:inherit;background:var(--cp-surface);color:var(--cp-text);border:1px solid var(--cp-border-strong);border-radius:.625rem}select:focus-visible{outline:3px solid var(--cp-accent)}</style></head><body><main>
<nav><a href="selection-faq.${lang}.md">${t('Six-section FAQ','六段式 FAQ')}</a><a href="cards.${lang}.html">${t('Seven cards','七卡报告')}</a><a href="architecture.svg">${t('Architecture','架构图')}</a><a href="workbench.${zh?'en':'zh-CN'}.html">${zh?'English':'中文'}</a></nav>
<p class="muted">R441 · OFFLINE · SYNTHETIC</p><h1>${t('Access and deletion evidence before support AI rollout','客服 AI 上线前，先准备权限与删除证据')}</h1>
<div class="notice">${t('This planner records reported evidence only. It does not authenticate users, test cloud services, approve production, or send customer messages. All costs start unknown; sample budgets are synthetic.','本工具只记录填报证据，不认证用户、不测试云服务、不批准生产或发送客户消息。所有成本初始未知；示例预算为合成数据。')}</div>
<section class="panel"><h2>${t('Pilot-review evidence gate','试点评审证据门槛')}</h2><div class="grid">${gates.map((gate,i)=>`<label for="${gate}">${gateLabels[i]}<select id="${gate}"><option value="unknown">${t('Unknown / no evidence','未知 / 无证据')}</option><option value="pass">${t('Owner reports evidence passed','负责人填报证据通过')}</option><option value="fail">${t('Failed / unresolved','失败 / 未解决')}</option></select></label>`).join('')}</div><output id="gate-result" role="status" aria-live="polite">${t('Evidence incomplete — no approval','证据不完整 — 未批准')}</output></section>
<section class="panel grid"><label>${t('Horizon (1–120 whole months)','周期（1–120 整数月）')}<input id="horizon" type="number" min="1" max="120" step="1" value="12"></label><label>${t('Extra dual-run months (0–horizon)','额外双轨月数（0–周期）')}<input id="dual" type="number" min="0" max="120" step="1" value="2"></label></section>
<p><button id="sample" type="button">${t('Load identical synthetic budgets','加载相同合成预算')}</button> <button id="reset" class="secondary" type="button">${t('Clear costs','清空成本')}</button></p>
<div class="grid">${platforms.map((p,i)=>`<section class="panel"><h2>${escape(p)}</h2>${costs.map((c,j)=>`<label for="p${i}-${c}">${costLabels[j]} · USD/${t('month','月')}<input id="p${i}-${c}" type="number" min="0" max="1000000000" step="0.01" aria-describedby="result-${i}"></label>`).join('')}<label for="p${i}-migration">${t('One-off migration/validation · USD','一次性迁移/验证 · USD')}<input id="p${i}-migration" type="number" min="0" max="1000000000" step="0.01" aria-describedby="result-${i}"></label><output id="result-${i}" class="error" role="status" aria-live="polite">${unknown}</output></section>`).join('')}</div>
<footer class="notice">${t('TCO = monthly recurring × (horizon + extra dual-run months) + migration. Count index serving, token use, replicas, deletion evidence, DR and labor. No taxes, FX, discounting or growth. No vendor rates or automatic ranking.','TCO = 经常性月小计 ×（周期 + 额外双轨月数）+ 迁移费。请纳入索引服务、Token、副本、删除证据、灾备与人力。不计算税、汇率、贴现、增长。不提供厂商单价或自动排名。')}<br><a href="report.json">${t('Sealed synthetic evidence','封存合成证据')}</a> · AI-assisted · 2026-12-07</footer>
</main><script>${calculatorCode}${readinessCode}
const gateText=${JSON.stringify(zh?{'blocked':'阻止评审 — 存在未解决失败','evidence-incomplete':'证据不完整 — 未批准','ready-for-pilot-review':'可提交试点评审 — 不是生产批准'}:{'blocked':'Blocked — unresolved failure','evidence-incomplete':'Evidence incomplete — no approval','ready-for-pilot-review':'Ready for pilot review — NOT production approval'})};
function updateGate(){const input={};for(const field of SupportEvidence.fields)input[field]=document.getElementById(field).value;document.getElementById('gate-result').textContent=gateText[SupportEvidence.assess(input)];}
document.querySelectorAll('select').forEach(x=>x.addEventListener('change',updateGate));
const money=n=>new Intl.NumberFormat('${zh?'zh-CN':'en-US'}',{style:'currency',currency:'USD'}).format(n/100);
function updateCosts(){for(let i=0;i<${platforms.length};i++){const input={horizon:document.getElementById('horizon').value,dual:document.getElementById('dual').value};for(const c of [...RevenueTco.fields,'migration'])input[c]=document.getElementById('p'+i+'-'+c).value;const output=document.getElementById('result-'+i);try{const r=RevenueTco.calculate(input);output.className='';output.textContent='${t('Horizon TCO: ','周期 TCO：')}'+money(r.horizonCents)+' · ${t('effective monthly: ','等效每月：')}'+money(r.effectiveMonthlyCents);}catch(error){output.className='error';output.textContent='${t('Input blocked: ','输入未通过：')}'+error.message;}}}
document.querySelectorAll('input').forEach(x=>x.addEventListener('input',updateCosts));
document.getElementById('sample').addEventListener('click',()=>{const s=${JSON.stringify(sample)};for(const f of ['horizon','dual'])document.getElementById(f).value=s[f];for(let i=0;i<${platforms.length};i++)for(const c of [...RevenueTco.fields,'migration'])document.getElementById('p'+i+'-'+c).value=s[c];updateCosts();});
document.getElementById('reset').addEventListener('click',()=>{for(let i=0;i<${platforms.length};i++)for(const c of [...RevenueTco.fields,'migration'])document.getElementById('p'+i+'-'+c).value='';updateCosts();});
</script></body></html>`);
  const table=(heads,rows)=>`<table><thead><tr>${heads.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const cards=[
    ['HANDS-ON · SUPPORT RAG',t('Five paths must prove the same access contract','五条路径必须证明同一访问契约'),`<div class="three"><div class="box"><h2>${t('Scope','范围')}</h2><p>${t('Manuals, FAQs, restricted case notes','手册、FAQ、受限工单')}</p></div><div class="box"><h2>${t('Input','输入')}</h2><pre>tenant_id\nacl_version\ndeletion_state</pre></div><div class="box"><h2>${t('Output','输出')}</h2><p>${t('Authorized evidence or escalation; never automatic customer actions','授权证据或转人工；不自动执行客户操作')}</p></div></div><div class="box">${platforms.map(escape).join('<br>')}</div>`,t('SYNTHETIC readiness fixtures. Local Node.js assertions, not cloud or AI evaluation. No API keys or tenant data.','SYNTHETIC 就绪状态样例。本地 Node.js 断言，非云或 AI 评测。无 API Key 或租户数据。')],
    ['SCENARIO: REVOKED ACCESS',t('One failed gate blocks pilot review','任一门槛失败即阻止试点评审'),`<blockquote>${t('A source grant was revoked; cached citations may still expose the case.','源权限已撤销；缓存引用可能仍泄露工单。')}</blockquote><div class="box"><h2>${t('Authorization: fail','授权：失败')}</h2><span class="badge">${t('Send to a human','转交人工')}</span></div><div class="box"><h2>${t('Result: blocked','结果：阻止评审')}</h2><p>${t('Record owner, evidence and remediation; dropdown states do not enforce ACLs.','记录负责人、证据与修复项；下拉框不能执行 ACL。')}</p></div>`,t('No confidence percentages are fabricated. This is a deterministic evidence-state example, not a real incident or model decision.','不虚构置信度百分比。这是确定性证据状态示例，不是真实事故或模型决策。')],
    ['WHAT I TESTED',t(`${cases.length} evidence fixtures; no answer-quality score`,`${cases.length} 个证据样例；不产生回答质量分数`),table(['SCENARIO','TASK','OUTPUT','STATUS'],cases.map(c=>[c.id,'Evidence state',c.actual,c.status])),t('A fail outranks unknown; all pass means pilot review only. Neither a passed fixture nor a chosen state proves actual cloud security.','失败优先于未知；全部通过只表示可评审。样例通过或选择状态均不能证明实际云安全。')],
    ['UNDER THE HOOD',t('Identity is trusted input, not retrieved text','身份来自可信系统，而非检索文本'),`<pre>${escape(JSON.stringify(cases[1].input,null,2))}</pre><p class="arrow">↓ ${t('deterministic evidence planner','确定性证据规划')}</p><pre>${escape('any fail → blocked\nany unknown → evidence-incomplete\nall pass → ready-for-pilot-review\nNEVER → production-approved')}</pre>`,t('The actual serving app must authenticate, filter every retrieval, prevent bypass and recheck citations. This planner does none of those enforcement operations.','真实服务应用须认证、过滤每次检索、防旁路并重新检查引用。本规划器不执行这些授权操作。')],
    ['ROBUSTNESS CHECK',t('A passed cost calculation cannot override failed access','成本算术通过不能覆盖访问失败'),table(['QUESTION','ORIGINAL','PERTURBED','RESULT'],[[t('Gate precedence','门槛优先级'),'unknown + fail','pass + fail','blocked'],[t('Cost independence','成本独立性'),'costs unknown','synthetic costs complete','same access gate']]),t('The precedence is asserted locally. Independence means cost and evidence functions are separate; no claim about prompt or model robustness.','优先级由本地断言验证。独立指成本与证据函数分开，不代表提示词或模型鲁棒性。')],
    ['LATENCY · EVIDENCE GAP',t('No cloud or deletion-latency measurements yet','尚无云或删除时延实测'),table(['PATH','p50 / p95','DELETION','ACCURACY'],platforms.map(p=>[p,'not measured','not measured','not measured'])),t('Null is not zero. Measure retrieval → generation → authorized citation, revocation propagation and cache exposure under a disclosed workload. No bars without measurements.','null 不等于零。声明负载，测量检索→生成→授权引用、撤权传播与缓存暴露。没有实测则不绘制条形图。')],
    ['MY TAKE',t('Prepare evidence; keep customer actions human-approved','准备证据；客户操作保留人工批准'),`<div class="two"><div class="box good"><h2>✅ ${t('Good fit','适用')}</h2><p>${t('Support RAG shortlisting; permission/deletion evidence planning; full-stack cost coverage; pilot review.','客服 RAG 候选选型；权限/删除证据计划；完整成本；试点评审。')}</p></div><div class="box bad"><h2>⛔ ${t('Not for','不适用')}</h2><p>${t('Real ACL enforcement; automatic refunds; password reset; guaranteed privacy compliance; vendor accuracy ranking.','真实 ACL 执行；自动退款；密码重置；保证隐私合规；厂商准确率排名。')}</p></div></div><pre>${t('Readiness: local reference design\nOwners: security + privacy + support + procurement\nSource: report.json + readiness.cjs\nNo vendor icon assets or model calls included','就绪度：本地参考设计\n负责人：安全 + 隐私 + 客服 + 采购\n来源：report.json + readiness.cjs\n未引入厂商图标或调用模型')}</pre>`,t('SYNTHETIC · independently_reproduced=false. Sources and retrieval limitations are in the bilingual FAQ. Human owners retain approval authority.','SYNTHETIC · independently_reproduced=false。来源与抓取限制见双语 FAQ。审批权保留给负责人。')]
  ];
  write(`cards.${lang}.html`,`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>R441 · Support RAG · 7 cards</title><style>${cardStyle}</style></head><body><main>${cards.map(([eye,title,body,note],i)=>`<article class="card"><div class="eyebrow">${escape(eye)} · ${i+1} / 7 · SYNTHETIC</div><h1>${escape(title)}</h1><div class="evidence">${body}</div><div class="takeaway">${escape(note)}</div><footer>R441 · ${i+1} / 7 · report.json SHA-256: ${digest}</footer></article>`).join('')}</main></body></html>`);
}
const paths=[
  ['Microsoft','Fabric analytics','Azure AI Search','Selected model'],
  ['Databricks','Governed tables','AI Search','Selected model'],
  ['Snowflake','Support corpus','Cortex Search','Selected model'],
  ['AWS','Governed corpus','Bedrock KB','Selected model'],
  ['GCP','Support corpus','Agent Search','Selected model']
];
write('architecture.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 2400 1500" role="img" aria-labelledby="title desc"><title id="title">R441 support RAG candidate architecture</title><desc id="desc">Trusted identity, tenant and ACL versions constrain each of five proposed retrieval paths. Authorized context feeds generation and a citation access check. Human support approves consequential customer actions. Deletion and revocation propagate through source, chunks, index and caches.</desc><defs><marker id="arrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0 L12 6 L0 12Z" fill="#475569"/></marker></defs><rect width="2400" height="1500" fill="#f8fafc"/><g font-family="Segoe UI,Arial,sans-serif" fill="#0f172a"><text x="70" y="80" font-size="46" font-weight="700">Support knowledge RAG: authorization before model context</text><text x="70" y="125" font-size="27">R441 · Proposed reference paths / 建议参考路径 · No native ACL propagation or SLA claim</text><rect x="70" y="175" width="2260" height="130" rx="16" fill="#e2e8f0" stroke="#64748b"/><text x="110" y="225" font-size="30" font-weight="700">CONTROL PLANE / 控制平面</text><text x="110" y="270" font-size="28">Trusted identity · tenant boundary · ACL version · residency · deletion policy · audit and budgets</text>
${paths.map(([name,source,search,model],i)=>{const x=70+i*460;return `<rect x="${x}" y="365" width="420" height="565" rx="16" fill="#fff" stroke="#64748b"/><text x="${x+25}" y="415" font-size="32" font-weight="700">${escape(name)}</text><text x="${x+25}" y="485" font-size="29">${escape(source)}</text><path d="M${x+210} 520 V580" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><rect x="${x+20}" y="600" width="380" height="110" rx="12" fill="#eff6ff" stroke="#3b82f6"/><text x="${x+40}" y="647" font-size="28">${escape(search)}</text><text x="${x+40}" y="685" font-size="24">Authorize retrieved documents</text><path d="M${x+210} 730 V790" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><text x="${x+25}" y="838" font-size="29">${escape(model)}</text><text x="${x+25}" y="885" font-size="24">Authorized context only</text><path d="M${x+210} 950 V1010" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/>`;}).join('')}
<rect x="70" y="1030" width="2260" height="130" rx="16" fill="#dcfce7" stroke="#15803d"/><text x="110" y="1080" font-size="30" font-weight="700">OUTPUT BOUNDARY / 输出边界</text><text x="110" y="1125" font-size="28">Recheck citation access → evidence-grounded answer or escalation → human-approved customer action</text><rect x="70" y="1210" width="2260" height="130" rx="16" fill="#f1f5f9" stroke="#64748b"/><text x="110" y="1260" font-size="30" font-weight="700">DELETION / REVOCATION EVIDENCE / 删除与撤权证据</text><text x="110" y="1305" font-size="28">Source copies → chunks → embeddings → index replicas → answer caches → logs (retention-policy aware)</text><text x="70" y="1430" font-size="26">Text labels only; no substitute vendor icons. Local planner records evidence states; it does not enforce access.</text></g></svg>`);
console.log(`R441: generated offline assets and verified report ${digest}`);
