'use strict';
const fs = require('node:fs');
const path = require('node:path');
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const platforms = ['Microsoft Fabric', 'Azure Databricks', 'Snowflake', 'AWS composition', 'GCP composition'];
function inlineStyle(name) {
  const source = fs.readFileSync(path.join(__dirname, 'r440-revenue-close', name), 'utf8');
  const match = source.match(/<style>([\s\S]*?)<\/style>/);
  if (!match) throw new Error(`Build R440 first: missing style in ${name}`);
  return match[1];
}
function page({ round, lang, title, body, script }) {
  const zh = lang === 'zh-CN';
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'"><title>${escape(round+' · '+title)}</title>
<script>(()=>{const param=new URLSearchParams(window.location.search).get("scoutTheme");const theme=param||(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",theme);})();</script><style>${inlineStyle('workbench.en.html')}</style></head><body><main>
<nav><a href="selection-faq.${lang}.md">${zh?'六段式 FAQ':'Six-section FAQ'}</a><a href="cards.${lang}.html">${zh?'七卡报告':'Seven cards'}</a><a href="architecture.svg">${zh?'高清架构图':'HD architecture'}</a><a href="workbench.${zh?'en':'zh-CN'}.html">${zh?'English':'中文'}</a></nav><p class="muted">${escape(round)} · SYNTHETIC · OFFLINE</p><h1>${escape(title)}</h1>${body}<footer class="notice">${zh?'仅合成参考设计；没有厂商性能、报价或业务收益承诺。':'Synthetic reference design only; no vendor performance, price or business-benefit claims.'} · <a href="report.json">${zh?'封存证据':'Sealed evidence'}</a> · AI-assisted</footer></main><script>${script}</script></body></html>`;
}
function tco(lang) {
  const zh=lang==='zh-CN';
  const fields=require('./r440-revenue-close/calculator.cjs').fields;
  const labels=zh?['计算','存储','采集','网络','BI','AI','运维']:['Compute','Storage','Ingestion','Networking','BI','AI','Operations'];
  const body=`<section class="notice"><h2>${zh?'五平台完整 TCO':'Complete five-platform TCO'}</h2><p>${zh?'填写同币种 USD 月度报价小计；空白不是零。总成本 = 经常性小计 ×（周期 + 额外双轨月数）+ 迁移费。双轨重复整月小计；不计算税、汇率、贴现与增长。':'Enter monthly quoted subtotals in USD; missing is not zero. Total = recurring × (horizon + extra dual-run months) + migration. Dual run duplicates the recurring subtotal; taxes, FX, discounting and growth excluded.'}</p></section>
<div class="panel grid"><label>${zh?'周期（整数月）':'Horizon (whole months)'}<input id="horizon" type="number" min="1" max="120" step="1" value="12"></label><label>${zh?'额外双轨月数':'Extra dual-run months'}<input id="dual" type="number" min="0" max="120" step="1" value="0"></label></div><div class="grid">${platforms.map((p,i)=>`<section class="panel"><h2>${escape(p)}</h2>${fields.map((f,j)=>`<label for="p${i}-${f}">${labels[j]} · USD/${zh?'月':'month'}<input id="p${i}-${f}" type="number" min="0" max="1000000000" step="0.01" aria-describedby="cost-${i}"></label>`).join('')}<label for="p${i}-migration">${zh?'一次性迁移/验证':'One-off migration/validation'} · USD<input id="p${i}-migration" type="number" min="0" max="1000000000" step="0.01"></label><output id="cost-${i}" class="error" role="status" aria-live="polite">${zh?'未知：请填齐成本。':'Unknown: complete all costs.'}</output></section>`).join('')}</div>`;
  const code=fs.readFileSync(path.join(__dirname,'r440-revenue-close','calculator.cjs'),'utf8');
  const script=`${code}
function updateTco(){for(let i=0;i<${platforms.length};i++){const input={horizon:document.getElementById('horizon').value,dual:document.getElementById('dual').value};for(const f of [...RevenueTco.fields,'migration'])input[f]=document.getElementById('p'+i+'-'+f).value;const output=document.getElementById('cost-'+i);try{const result=RevenueTco.calculate(input);output.className='';output.textContent='${zh?'周期 TCO：':'Horizon TCO: '}'+new Intl.NumberFormat('${zh?'zh-CN':'en-US'}',{style:'currency',currency:'USD'}).format(result.horizonCents/100);}catch(error){output.className='error';output.textContent='${zh?'输入未通过：':'Input blocked: '}'+error.message;}}}
document.querySelectorAll('input[id^="p"],#horizon,#dual').forEach(x=>x.addEventListener('input',updateTco));`;
  return { body, script };
}
function table(heads, rows) {
  return `<table><thead><tr>${heads.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${escape(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function deck({round,lang,cards,digest}) {
  if(cards.length!==7)throw new Error('Exactly seven cards required');
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${escape(round)} · 7 cards</title><style>${inlineStyle('cards.en.html')}</style></head><body><main>${cards.map(([eye,title,body,note],i)=>`<article class="card"><div class="eyebrow">${escape(eye)} · ${i+1} / 7 · SYNTHETIC</div><h1>${escape(title)}</h1><div class="evidence">${body}</div><div class="takeaway">${escape(note)}</div><footer>${escape(round)} · ${i+1} / 7 · report.json SHA-256: ${escape(digest)}</footer></article>`).join('')}</main></body></html>`;
}
module.exports={escape,platforms,page,tco,table,deck};
