'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process'),assert=require('node:assert/strict');
const render=require('./asset-renderer.cjs'),{escape}=render;
const prefix='research/enterprise-data-night';
const sha256=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const gitBlob=bytes=>crypto.createHash('sha1').update(Buffer.from(`blob ${bytes.length}\0`)).update(bytes).digest('hex');
function inventory() {
  const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'night-manifest.json'),'utf8'));
  const sourceRevision=cp.execFileSync('git',['rev-parse','HEAD'],{cwd:__dirname,encoding:'utf8'}).trim();
  const rounds=manifest.rounds.map(r=>{
    assert.match(r.path,/^r\d+-[a-z0-9-]+$/);
    assert.equal(r.provenance,'synthetic');
    const report=fs.readFileSync(path.join(__dirname,r.path,'report.json'));
    assert.equal(sha256(report),r.report_sha256,r.round+' report seal');
    const title=lang=>fs.readFileSync(path.join(__dirname,r.path,`selection-faq.${lang}.md`),'utf8').split(/\r?\n/)[0].replace(/^#\s*/,'');
    const assets=r.assets.map(name=>{
      assert.ok(!name.includes('/')&&!name.includes('\\')&&!name.startsWith('.'));
      const bytes=fs.readFileSync(path.join(__dirname,r.path,name));
      assert.ok(!/C:\\Users\\|copilot-worktrees|Bearer\s+[A-Za-z0-9._-]{20,}/i.test(bytes.toString()),r.round+' public privacy check');
      return {name,sha256:sha256(bytes),git_blob_sha:gitBlob(bytes)};
    });
    return {round:r.round,path:r.path,title_en:title('en'),title_zh_CN:title('zh-CN'),report_sha256:r.report_sha256,assets};
  });
  return {schema_version:1,research_date:'2026-12-06',provenance:'synthetic',independently_reproduced:false,
    source_repository:'https://github.com/turbo998/Azure-Infra-Lab',source_revision:sourceRevision,
    cloud_benchmark:false,round_model_tests:manifest.rounds.at(-1).validation.combined_node_tests_passed,rounds};
}
function landing(data,lang,peerName,manifestName) {
  const zh=lang==='zh-CN',t=(en,cn)=>zh?cn:en;
  const title=t(`${data.rounds.length} enterprise scenarios separate analytical review from business authority`,`${data.rounds.length} 个企业场景区分分析审核与业务执行权`);
  const body=`<section class="notice"><h2>Microsoft Fabric · Azure Databricks · Snowflake · AWS · GCP</h2><p>${t('Scenario-specific architecture, full-category TCO assumptions and explicit source/identity/release contracts. These are synthetic local reference designs, not measured cloud performance, product rankings or business approvals.','面向具体场景的架构、完整分类 TCO 假设与明确来源/身份/发布契约。这些是本地合成参考设计，不是云性能实测、产品排名或业务批准。')}</p><p>${data.rounds.length} ${t('independent rounds','独立轮次')} · ${data.rounds.reduce((n,r)=>n+r.assets.length,0)} ${t('archived assets','归档资产')} · ${data.round_model_tests} ${t('round-model tests recorded in the validated manifest','已验证清单记录的轮次模型测试')}</p></section>
<section class="panel"><label for="night-filter">${t('Filter scenarios by title or round','按标题或轮次筛选场景')}<input id="night-filter" type="search"></label><p id="night-count" role="status" aria-live="polite"></p></section>
<div class="night-gallery">${data.rounds.map(r=>{
    const heading=zh?r.title_zh_CN:r.title_en;
    const faq=`https://github.com/turbo998/Azure-Infra-Lab/blob/main/docs/research/${r.path}/selection-faq.${lang}.md`;
    return `<article class="panel night-scenario" data-query="${escape(r.round+' '+r.title_en+' '+r.title_zh_CN)}"><h2>${escape(heading)}</h2><p><a href="${faq}">${t('Six-section FAQ (source)','六段式 FAQ（来源）')}</a> · <a href="${r.path}/workbench.${lang}.html">${t('Offline workbench / TCO','离线工作台 / TCO')}</a> · <a href="${r.path}/cards.${lang}.html">${t('Seven cards','七卡')}</a> · <a href="${r.path}/architecture.svg">${t('HD SVG','高清 SVG')}</a></p><a href="${r.path}/architecture.svg"><img loading="lazy" src="${r.path}/architecture.svg" alt="${escape(heading)}"></a><p><a href="${r.path}/report.json">${t('Sealed synthetic evidence','封存合成证据')}</a> · <a href="${r.path}/selection-faq.${lang}.md">${t('Download FAQ','下载 FAQ')}</a></p><code>${escape(r.report_sha256)}</code></article>`;
  }).join('')}</div><section class="notice"><h2>${t('Evidence boundary','证据边界')}</h2><p>${t('No native cloud latency, throughput, savings or production readiness is measured. Zero costs do not bypass missing/failed evidence. Missing quantities are not zero. Every interactive review remains separate from business authorization.','没有实测原生云时延、吞吐、节省或生产就绪；零成本不绕过缺失/失败证据；缺数量不是零；交互审核与业务授权保持独立。')}</p><p>${t('Model-source revision','模型来源版本')}: <code>${escape(data.source_revision)}</code></p></section>`;
  const script=`const input=document.getElementById('night-filter'),count=document.getElementById('night-count'),cards=[...document.querySelectorAll('.night-scenario')];function filter(){const q=input.value.trim().toLocaleLowerCase();let visible=0;for(const card of cards){card.hidden=!card.dataset.query.toLocaleLowerCase().includes(q);if(!card.hidden)visible++;}count.textContent=visible+' / '+cards.length+' ${t('scenarios','场景')}';}input.addEventListener('input',filter);filter();`;
  const nav=`<nav><a href="https://turbo998.github.io/${zh?'zh-projects':'projects'}.html">${t('Projects','项目')}</a><a href="https://github.com/turbo998/Azure-Infra-Lab">${t('Research source','研究来源')}</a><a href="${manifestName}">${t('Public evidence manifest','公开证据清单')}</a><a href="${peerName}">${zh?'English':'中文'}</a></nav>`;
  return render.page({round:'R440–'+data.rounds.at(-1).round,lang,title,body,script})
    .replace(/<nav>[\s\S]*?<\/nav>/,nav).replace('href="report.json"',`href="${manifestName}"`)
    .replace("connect-src 'none';","connect-src 'none'; img-src 'self' data:;")
    .replace('</style>','.night-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:20px}.night-scenario{overflow-wrap:anywhere}.night-scenario img{width:100%;height:auto;border:1px solid var(--cp-border)}.night-scenario code{font-size:11px}[hidden]{display:none!important}</style>');
}
function fragment(kind,lang,data) {
  const zh=lang==='zh-CN',t=(en,cn)=>zh?cn:en,href=prefix+`/index.${lang}.html`;
  const title=t('Enterprise Data & AI Architecture Selection — '+data.rounds.length+' independent scenarios','企业数据与 AI 架构选型 — '+data.rounds.length+' 个独立场景');
  const text=t('Bilingual six-section guides, offline business/TCO workbenches, HD architecture SVGs and seven-card synthetic evidence. Microsoft Fabric versus Databricks, Snowflake, AWS and GCP; analytical owner review remains separate from business authority. No cloud performance, savings or production-readiness claims.','双语六段式指南、离线业务/TCO 工作台、高清架构 SVG 与七卡合成证据。比较 Microsoft Fabric、Databricks、Snowflake、AWS、GCP；分析负责人审核与业务执行权保持独立，不声称云性能、节省或生产就绪。');
  if(kind==='readme')return `<!-- enterprise-data-night:start -->\n## Enterprise Data & AI Architecture / 企业数据与 AI 架构\n\n[English](${prefix}/index.en.html) · [中文](${prefix}/index.zh-CN.html) · [Public evidence manifest](${prefix}/manifest.json) · [Research source](https://github.com/turbo998/Azure-Infra-Lab)\n\n${data.rounds.length} independent bilingual scenarios; synthetic local reference designs only. No native cloud performance, savings or business-approval claim. / ${data.rounds.length} 个独立双语场景；仅本地合成参考设计，不声称原生云性能、节省或业务批准。\n<!-- enterprise-data-night:end -->\n\n`;
  const block=kind==='project'?`<div class="proj"><div class="proj-head"><h3>${escape(title)}</h3><span class="proj-stack">Microsoft Fabric · Databricks · Snowflake · AWS · GCP</span></div><p>${escape(text)}</p><div class="result"><a href="${href}">${t('Architecture selection archive','架构选型归档')}</a> · <a href="${prefix}/manifest.json">${t('Sealed evidence manifest','封存证据清单')}</a> · <a href="https://github.com/turbo998/Azure-Infra-Lab">${t('Source repository','来源仓库')}</a></div></div>`:
    `<div class="pub"><div class="pub-type">Enterprise Architecture</div><div><h3>${escape(title)}</h3><p>${escape(text)}</p><p><a href="${href}">${t('Bilingual architecture and business workbenches','双语架构与业务工作台')}</a> · <a href="${prefix}/manifest.json">${t('Public evidence manifest','公开证据清单')}</a></p></div></div>`;
  return `<!-- enterprise-data-night:start -->\n${block}\n<!-- enterprise-data-night:end -->\n`;
}
function insert(text,block,marker) {
  assert.ok(!text.includes('enterprise-data-night:start'),'Unexpected existing owned block; reconcile before replacing');
  const index=text.indexOf(marker);assert.ok(index>=0,'Missing native insertion marker');
  return text.slice(0,index)+block+text.slice(index);
}
function build(target) {
  const root=path.resolve(target),baseline=JSON.parse(fs.readFileSync(path.join(root,'.publisher-baseline.json'),'utf8')),data=inventory();
  const owned=[];
  function put(relative,bytes){const file=path.join(root,...relative.split('/'));fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes);owned.push({path:relative,sha256:sha256(Buffer.from(bytes)),git_blob_sha:gitBlob(Buffer.from(bytes))});}
  for(const r of data.rounds)for(const asset of r.assets)put(`${prefix}/${r.path}/${asset.name}`,fs.readFileSync(path.join(__dirname,r.path,asset.name)));
  put(`${prefix}/manifest.json`,JSON.stringify(data,null,2)+'\n');
  for(const lang of ['en','zh-CN'])put(`${prefix}/index.${lang}.html`,landing(data,lang,`index.${lang==='en'?'zh-CN':'en'}.html`,'manifest.json'));
  for(const [name,kind,lang,marker] of [
    ['projects.html','project','en','<div class="proj">'],['zh-projects.html','project','zh-CN','<div class="proj">'],
    ['writing.html','writing','en','<div class="pub">'],['zh-writing.html','writing','zh-CN','<div class="pub">'],
    ['README.md','readme','en','## ']
  ]) {
    const original=fs.readFileSync(path.join(root,'.baseline',name));
    assert.equal(gitBlob(original),baseline.files[name],name+' pinned baseline');
    put(name,insert(original.toString('utf8'),fragment(kind,lang,data),marker));
  }
  fs.writeFileSync(path.join(root,'.publication-files.json'),JSON.stringify({repo:baseline.repo,base_sha:baseline.base_sha,base_tree:baseline.base_tree,source_revision:data.source_revision,prefix,files:owned},null,2)+'\n');
  return {rounds:data.rounds.length,assets:data.rounds.reduce((n,r)=>n+r.assets.length,0),owned_files:owned.length,source_revision:data.source_revision};
}
if(require.main===module){if(process.argv.length!==3)throw new Error('Usage: node build-night-site.cjs <isolated baseline staging directory>');console.log(JSON.stringify(build(process.argv[2])));}
module.exports={inventory,landing,fragment,insert,gitBlob,build};
