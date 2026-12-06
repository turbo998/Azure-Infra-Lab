'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const render=require('../asset-renderer.cjs'),{escape,platforms,table}=render;
const {inspect}=require('./refund.cjs'),fixtures=require('./fixtures.json');
const write=(name,text)=>fs.writeFileSync(path.join(__dirname,name),text);
const cases=fixtures.cases.map(c=>{const actual=inspect(c.input);assert.deepEqual(actual,c.expected);return {...c,actual,status:'pass'};});
const report={
  schema_version:1,round:'R455',provenance:'synthetic',independently_reproduced:false,
  scope:'Reported ordinary-physical/credit-only return and bounded eligible paid-cap review; not native credit notes, complete refund policy, reservations, processor/bank execution or inventory posting',
  cases,platforms,native_credit_note:null,payment_execution:null,live_latency_ms:null,
  source_access_date:'2026-12-07',
  sources:[
    {url:'https://learn.microsoft.com/dynamics365/supply-chain/sales-marketing/sales-returns',coverage:'Full fetch; physical versus credit-only return and disposition/invoice effects'},
    {url:'https://learn.microsoft.com/dynamics365/finance/accounts-receivable/refund-customers',coverage:'Full fetch; configured credit-note, prepayment and manual refunds'},
    {url:'https://learn.microsoft.com/dynamics365/commerce/call-center-refund-payments',coverage:'Fetched processor invoicing, advance-credit exception and replacement Apply credit ordering'},
    {url:'https://learn.microsoft.com/dynamics365/finance/accounts-receivable/customer-payments-partial-amount',coverage:'Fetched credit-note cash discount and settlement difference'}
  ]
};
const bytes=JSON.stringify(report,null,2)+'\n';write('report.json',bytes);
const digest=crypto.createHash('sha256').update(bytes).digest('hex'),code=fs.readFileSync(path.join(__dirname,'refund.cjs'),'utf8');
const usd=n=>'$'+(n/100).toFixed(2);
for(const lang of ['en','zh-CN']) {
  const zh=lang==='zh-CN',t=(en,cn)=>zh?cn:en,cost=render.tco(lang);
  const states=zh?{
    'refund-owner-review':'退款负责人审核；不是贷记/支付执行或预留',
    'paid-cap-miss-review':'请求超过填报已收款上限，交负责人审核',
    'evidence-review-blocked':'资金/政策/收货争议证据失败，审核被阻止',
    'evidence-incomplete':'资金/政策或必需收货证据不完整'
  }:{
    'refund-owner-review':'Refund-owner review; NOT credit/payment execution or a reservation',
    'paid-cap-miss-review':'Request exceeds the reported paid cap; owner review',
    'evidence-review-blocked':'Failed funds/policy/receipt-dispute evidence; review blocked',
    'evidence-incomplete':'Funds/policy or required-receipt evidence incomplete'
  };
  const evidenceOptions=`<option value="unknown">${t('Unknown / not provided','未知 / 未提供')}</option><option value="pass">${t('Owner reports validated evidence','负责人填报证据已验证')}</option><option value="fail">${t('Failed / unresolved dispute','失败 / 未解决争议')}</option>`;
  const fields=[
    ['paidAmount',t('Eligible original paid cap · USD','合格原始已收款上限 · USD'),'100.00'],
    ['usedAmount',t('Consumed + active reserved refunds · USD','已消耗 + 活跃预留退款 · USD'),'40.00'],
    ['requestAmount',t('Current request · USD','当前请求 · USD'),'60.00']
  ];
  const body=`<section class="notice"><strong>${t('Local paid-cap review only. No native invoice, stock posting, processor call, bank file or refund reservation.','仅本地已收款上限审核。不生成原生发票、不过账库存、不调用处理器、不生成银行文件、不预留退款。')}</strong><p>${t('Credit-only does not require physical return. Native advance-credit and replacement/payment-method exceptions are not reproduced. A known failed receipt/dispute still blocks this local review.','仅贷记不要求实物退回；不复现原生提前贷记、替换/支付方式例外。已知失败收货/争议仍阻止本地审核。')}</p></section>
<section class="panel"><h2>${t('Return category and paid-funds review','退货类别与已收资金审核')}</h2><div class="grid">
${fields.map(([id,label,value])=>`<label>${label}<input id="refund-${id}" type="number" min="0" step="0.01" value="${value}"></label>`).join('')}
<label>${t('Owner-reviewed return category','负责人已审核退货类别')}<select id="refund-category"><option value="ordinary-physical">${t('Ordinary receipt-required physical review','普通需收货实物审核')}</option><option value="credit-only">${t('Reviewed credit-only category','已审核仅贷记类别')}</option></select></label>
<label>${t('Paid/currency/exposure evidence','已收款/币种/敞口证据')}<select id="refund-fundsEvidence">${evidenceOptions}</select></label>
<label>${t('Approved return/refund policy and scope','批准退货/退款政策及范围')}<select id="refund-policyEvidence">${evidenceOptions}</select></label>
<label>${t('Receipt/dispute evidence · unknown for credit-only is allowed','收货/争议证据 · 仅贷记可为未知')}<select id="refund-receiptEvidence">${evidenceOptions}</select></label></div>
<output id="refund-result" role="status" aria-live="polite"></output></section>${cost.body}`;
  const labels={remaining:t('Remaining paid cap','剩余已收款上限'),after:t('After request','请求后'),receipt:t('Physical receipt required for this local category','本地类别要求实物收货'),yes:t('yes','是'),no:t('no; not payment approval','否；不是支付批准'),error:t('Input blocked: ','输入未通过：')};
  const script=`${cost.script}
${code}
const states=${JSON.stringify(states)},uiLabels=${JSON.stringify(labels)};
function updateRefund(){const input={};for(const f of ['paidAmount','usedAmount','requestAmount','category','fundsEvidence','policyEvidence','receiptEvidence'])input[f]=document.getElementById('refund-'+f).value;const output=document.getElementById('refund-result');try{const r=ReturnRefund.inspect(input);output.className='';output.textContent=[states[r.state],uiLabels.remaining+': $'+(r.remainingCents/100).toFixed(2),uiLabels.after+': $'+(r.afterRequestCents/100).toFixed(2),uiLabels.receipt+': '+(r.physicalReceiptRequired?uiLabels.yes:uiLabels.no)].join(' · ');}catch(error){output.className='error';output.textContent=uiLabels.error+error.message;}}
document.querySelectorAll('input[id^="refund-"]').forEach(x=>x.addEventListener('input',updateRefund));document.querySelectorAll('select[id^="refund-"]').forEach(x=>x.addEventListener('change',updateRefund));updateRefund();`;
  write(`workbench.${lang}.html`,render.page({round:'R455',lang,title:t('Credit-only returns do not require physical receipt','仅贷记退货不要求实物收货'),body,script}).replace('</style>','select{font:inherit;padding:10px;width:100%;background:var(--cp-surface);color:var(--cp-text);border:1px solid var(--cp-border-strong);border-radius:.625rem}select:focus-visible{outline:3px solid var(--cp-accent)}</style>'));
  const c=cases[0];
  const cards=[
    ['HANDS-ON · RETURNS / REFUNDS',t('Five analytics paths must separate stock, credit and payment','五条分析路径须区分库存、贷记和支付'),`<div class="three"><div class="box"><h2>${t('Business','业务')}</h2><p>${t('Retail / service returns and AR reconciliation','零售/服务退货与 AR 对账')}</p></div><div class="box"><h2>${t('Contract','契约')}</h2><pre>RMA / disposition / funds\nused + reserved exposure\ncurrency / rail / policy</pre></div><div class="box"><h2>${t('Decision','决策')}</h2><p>${t('Refund-owner review, never execution','退款负责人审核，不执行')}</p><span class="badge">${t('No reservation','不预留')}</span></div></div><div class="box">${platforms.map(escape).join('<br>')}</div>`,t('SYNTHETIC local Node.js fixtures; no customer/payment details, credit note, inventory posting, payment connector call or bank file.','SYNTHETIC 本地 Node.js 样例；无客户/支付详情，不生成贷记单、库存过账、支付连接器调用或银行文件。')],
    ['SCENARIO: REMAINING PAID CAP',t(`${usd(c.actual.remainingCents)} remains; one extra cent misses the cap`,`剩余 ${usd(c.actual.remainingCents)}；多一分就超上限`),`<blockquote><pre>${escape(JSON.stringify(c.input,null,2))}</pre></blockquote><div class="two"><div class="box"><h2>${t('Remaining cap','剩余上限')}</h2><p>$${c.input.paidAmount} − $${c.input.usedAmount} = ${usd(c.actual.remainingCents)}</p></div><div class="box"><h2>${t('After request','请求后')}</h2><p>${usd(c.actual.afterRequestCents)}</p></div></div><div class="box"><span class="badge">${t('Owner review, not a payment or reservation','负责人审核，不支付或预留')}</span></div>`,t('Exact synthetic cents. Used exposure includes nonoverlapping completed and active reserved refunds; source concurrency is not checked here.','精确合成分币；已用敞口包含不重叠已完成及活跃预留退款，页面不检查源并发。')],
    ['WHAT I TESTED',t(`${cases.length} fixtures separate caps, credit-only and disputes`,`${cases.length} 个样例区分上限、仅贷记及争议`),table(['SCENARIO','TASK','ANSWER','ACTION'],cases.map(x=>[x.id,'Refund review',usd(x.actual.afterRequestCents),x.actual.state])),t('A credit-only case can have unknown physical receipt, but unknown funds/policy or a known dispute cannot be treated as passed evidence.','仅贷记可有未知实物收货，但未知资金/政策或已知争议不能当作证据通过。')],
    ['UNDER THE HOOD',t('Credit-only changes receipt requirements, not payment authority','仅贷记改变收货要求，不改变支付权威'),`<pre>${escape(JSON.stringify(cases[2].input,null,2))}</pre><p class="arrow">↓ ${t('local request preflight','本地请求预检')}</p><pre>${escape('remaining = eligiblePaid - usedOrReserved\nafterRequest = remaining - requested\nfailed funds/policy/dispute → BLOCK\nunknown funds/policy → INCOMPLETE\nordinary + unknown receipt → INCOMPLETE\ncredit-only → no physical receipt required\nafterRequest < 0 → PAID CAP MISS REVIEW\notherwise → OWNER REVIEW, never execute')}</pre>`,t('Native advance credit can precede return invoicing; this local ordinary/credit-only subset does not reproduce every Commerce exception.','原生提前贷记可早于退货开票；本地普通/仅贷记子集不复现所有 Commerce 例外。')],
    ['ROBUSTNESS CHECK',t('One cent changes the cap; no receipt does not imply no credit','一分改变上限；无收货不等于无贷记'),table(['QUESTION','ORIGINAL','PERTURBED','CHANGE'],[
      [t('Request','请求'),'$'+cases[0].input.requestAmount,'$'+cases[1].input.requestAmount,'$0.01'],
      [t('After request','请求后'),usd(cases[0].actual.afterRequestCents),usd(cases[1].actual.afterRequestCents),'−$0.01'],
      [t('Category','类别'),'ordinary-physical','credit-only',t('receipt not required','不要求收货')],
      [t('Policy / dispute','政策 / 争议'),'pass','fail',cases[5].actual.state]
    ]),t('Known failed disputes still block. Blank is not zero; overconsumed funds and more than two-decimal monetary precision are invalid for this contract.','已知争议失败仍阻止审核；空白不是零。敞口超已收款或金额超过两位小数不符合本契约。')],
    ['LATENCY · EVIDENCE GAP',t('No processor or native refund latency is measured on five paths','五条路径均未测量处理器或原生退款时延'),table(['PATH','NATIVE CREDIT NOTE','PAYMENT LATENCY','RESERVATION'],platforms.map(p=>[p,'not reproduced','not measured','not acquired'])),t('Measure source events, reconciliation, owner approval and operational processor completion separately. No invented losses, fraud scores or vendor ranking.','分别测量源事件、对账、负责人批准与业务处理器完成；不虚构损失、欺诈评分或厂商排名。')],
    ['MY TAKE',t('Keep payment execution and inventory disposition outside BI','支付执行和库存处置须留在 BI 之外'),`<div class="two"><div class="box good"><h2>✅ ${t('Good fit','适用')}</h2><p>${t('Source-linked return/paid-funds reconciliation, exact caps, scoped owner review and complete analytics TCO.','源关联退货/已收款对账、精确上限、限定负责人审核与完整分析 TCO。')}</p></div><div class="box bad"><h2>⛔ ${t('Not for','不适用')}</h2><p>${t('Native credit-note policy, tax/discount calculation, advance-credit exceptions, refund execution or concurrent reservation.','原生贷记政策、税/折扣计算、提前贷记例外、退款执行或并发预留。')}</p></div></div><pre>${t('Owners: returns/warehouse + AR/payments + security\nReadiness: local reference design only\nProvenance: report.json + refund.cjs\nNative credit note / payment / live latency = null','负责人：退货/仓库 + AR/支付 + 安全\n就绪度：仅本地参考设计\n来源：report.json + refund.cjs\n原生贷记单 / 支付 / 实际时延 = null')}</pre>`,t('SYNTHETIC · independently_reproduced=false. Native invoicing can trigger configured payment effects; analytical output never posts those documents.','SYNTHETIC · independently_reproduced=false。原生开票可触发配置支付后果；分析输出绝不过账这些单据。')]
  ];
  write(`cards.${lang}.html`,render.deck({round:'R455',lang,cards,digest}));
}
write('architecture.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 2400 1500" role="img" aria-labelledby="title desc"><title id="title">R455 returns and refund reconciliation reference architectures</title><desc id="desc">Returns, warehouse and AR/payment owners control disposition, customer credit, paid funds and refund reservations. Five analytical paths reconcile approved return and payment evidence. Local paid-cap and receipt review does not post stock, create credit notes, invoke processors or acquire reservations.</desc><defs><marker id="arrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0L12 6L0 12Z" fill="#475569"/></marker></defs><rect width="2400" height="1500" fill="#f8fafc"/><g font-family="Segoe UI,Arial,sans-serif" fill="#0f172a"><text x="70" y="80" font-size="43" font-weight="700">Returns: stock disposition, credit and refund payment are separate</text><text x="70" y="125" font-size="27">R455 · Alternative reference paths / 候选路径 · Synthetic paid-cap review; no actual payment</text><rect x="70" y="175" width="2260" height="130" rx="16" fill="#e2e8f0" stroke="#64748b"/><text x="110" y="225" font-size="30" font-weight="700">RETURN / PAYMENT AUTHORITY / CONTROL PLANE / 退货与支付权威</text><text x="110" y="270" font-size="27">RMA / disposition · eligible paid funds · completed + reserved exposure · refund policy / currency / rail</text>
${platforms.map((p,i)=>{const x=70+i*460;return `<rect x="${x}" y="365" width="420" height="540" rx="16" fill="#fff" stroke="#64748b"/><text x="${x+25}" y="415" font-size="28" font-weight="700">${escape(p)}</text><text x="${x+25}" y="485" font-size="23">Approved return / AR events</text><path d="M${x+210} 520V580" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><rect x="${x+20}" y="600" width="380" height="110" rx="12" fill="#eff6ff" stroke="#3b82f6"/><text x="${x+40}" y="650" font-size="24">Reconciled refund facts</text><text x="${x+40}" y="687" font-size="23">Credit / stock / paid scope</text><path d="M${x+210} 735V785" stroke="#475569" stroke-width="3" marker-end="url(#arrow)"/><text x="${x+25}" y="835" font-size="24">Authorized return / refund BI</text>`;}).join('')}
<rect x="70" y="980" width="2260" height="170" rx="16" fill="#dcfce7" stroke="#15803d"/><text x="110" y="1030" font-size="30" font-weight="700">LOCAL REVIEW BOUNDARY / 本地审核边界</text><text x="110" y="1080" font-size="27">Exact paid cap + approved category / funds / policy / receipt evidence → refund-owner review only</text><text x="110" y="1125" font-size="27">Operational authority atomically reserves/revalidates; no local stock posting, credit note or payment execution.</text><rect x="70" y="1220" width="2260" height="130" rx="16" fill="#f1f5f9" stroke="#64748b"/><text x="110" y="1270" font-size="30" font-weight="700">NATIVE FLOW BOUNDARIES / 原生流程边界</text><text x="110" y="1315" font-size="27">Physical return ≠ credit-only ≠ inventory disposition ≠ credit note ≠ replacement offset ≠ processor refund</text><text x="70" y="1430" font-size="26">Text-labeled components only; no substitute vendor icons. / 仅使用文字组件，不绘制替代厂商图标。</text></g></svg>`);
console.log(`R455: generated and verified synthetic report ${digest}`);
