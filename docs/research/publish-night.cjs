'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..','..'),sourceRepo='turbo998/Azure-Infra-Lab';
const sourceBase='bcd5453013990bc7bef561cda03348448812713d';
const allowedRepos=new Set([sourceRepo,'turbo998/Kee-Tech-Assets','turbo998/turbo998.github.io']);
const start=Date.parse('2026-12-06T21:15:00Z'),end=Date.parse('2026-12-06T21:45:00Z');
const git=(args,input)=>cp.execFileSync('git',args,{cwd:root,input,maxBuffer:64*1024*1024,timeout:120000});
const hash=(type,bytes)=>crypto.createHash('sha1').update(Buffer.from(`${type} ${bytes.length}\0`)).update(bytes).digest('hex');
const blob=bytes=>hash('blob',bytes),sha256=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function assertWindow(now=Date.now()){if(now<start||now>end)throw new Error('Remote writes allowed only 2026-12-07 05:15–05:45 BJT');}
function treeBytes(entries) {
  return Buffer.concat([...entries].sort((a,b)=>Buffer.compare(Buffer.from(a.path+(a.type==='tree'?'/':'')),Buffer.from(b.path+(b.type==='tree'?'/':'')))).map(e=>
    Buffer.concat([Buffer.from(`${e.mode.replace(/^0+/,'')} ${e.path}\0`),Buffer.from(e.sha,'hex')])));
}
function gitLeaf(revision,file) {
  const text=git(['ls-tree','-z',revision,'--',file]).toString();
  if(!text)return null;
  const m=text.match(/^(\d+) blob ([a-f0-9]{40})\t/);assert.ok(m,'Only ordinary source blobs supported');
  return {mode:m[1],sha:m[2]};
}
function parsePerson(line) {
  const m=line.match(/^(.*?) <([^>]+)> (\d+) ([+-]\d{4})$/);assert.ok(m,'Unsupported commit identity');
  const offset=(Number(m[4].slice(1,3))*60+Number(m[4].slice(3)))*(m[4][0]==='-'?-1:1);
  return {name:m[1],email:m[2],date:new Date(Number(m[3])*1000+offset*60000).toISOString().slice(0,19)+m[4].slice(0,3)+':'+m[4].slice(3)};
}
function prepare(directory) {
  assert.equal(git(['status','--porcelain']).toString().trim(),'','Commit owned source changes before preparation');
  const sourceHead=git(['rev-parse','HEAD']).toString().trim();
  const commits=git(['rev-list','--reverse',sourceBase+'..'+sourceHead]).toString().trim().split('\n').filter(Boolean).map(sha=>{
    const raw=git(['cat-file','commit',sha]).toString(),split=raw.indexOf('\n\n'),headers=raw.slice(0,split).split('\n');
    assert.ok(headers.every(x=>/^(tree|parent|author|committer) /.test(x)),'Unsupported commit headers; do not silently strip signatures');
    const parents=headers.filter(x=>x.startsWith('parent ')).map(x=>x.slice(7));assert.equal(parents.length,1,'Expected linear local research history');
    const payload={tree:headers.find(x=>x.startsWith('tree ')).slice(5),parents,
      author:parsePerson(headers.find(x=>x.startsWith('author ')).slice(7)),committer:parsePerson(headers.find(x=>x.startsWith('committer ')).slice(10)),message:raw.slice(split+2)};
    const names=git(['diff','--name-only','--no-renames',parents[0],sha]).toString().trim().split('\n').filter(Boolean);
    const changes=names.map(file=>{
      assert.ok(/^docs\/research\//.test(file)||['README.md','README.en.md','README.zh-CN.md','.gitattributes'].includes(file),'Unexpected source publication path: '+file);
      const item=gitLeaf(sha,file);
      if(!item)return {path:file,mode:'100644',type:'blob',sha:null};
      const bytes=git(['show',sha+':'+file]);assert.ok(bytes.equals(Buffer.from(bytes.toString('utf8'))),'Only reviewed UTF-8 source content supported');
      return {path:file,mode:item.mode,type:'blob',content:bytes.toString('utf8')};
    });
    return {original_sha:sha,payload,changes};
  });
  assert.ok(commits.length>0,'No research commits to publish');
  const finalNames=git(['diff','--name-only','--no-renames',sourceBase,sourceHead]).toString().trim().split('\n').filter(Boolean);
  const finalFiles=finalNames.map(file=>{
    const before=gitLeaf(sourceBase,file),after=gitLeaf(sourceHead,file);
    return {path:file,mode:after?.mode||'100644',base_blob:before?.sha||null,desired_blob:after?.sha||null,
      content:after?git(['show',sourceHead+':'+file]).toString('utf8'):null};
  });
  const sites=['homepage-origin','homepage-pages'].map(name=>{
    const stage=path.join(path.resolve(directory),name),p=JSON.parse(fs.readFileSync(path.join(stage,'.publication-files.json'),'utf8')),baseline=JSON.parse(fs.readFileSync(path.join(stage,'.publisher-baseline.json'),'utf8'));
    assert.ok(allowedRepos.has(p.repo));assert.equal(p.source_revision,sourceHead,'Rebuild staged assets from the committed source head');
    const files=p.files.map(f=>{
      const bytes=fs.readFileSync(path.join(stage,...f.path.split('/')));
      assert.equal(sha256(bytes),f.sha256);assert.equal(blob(bytes),f.git_blob_sha);
      return {path:f.path,mode:'100644',content:bytes.toString('utf8'),desired_blob:f.git_blob_sha,base_blob:baseline.files[f.path]||null};
    });
    return {...p,stage,files};
  });
  const plan={source:{repo:sourceRepo,base_sha:sourceBase,head:sourceHead,tree:git(['rev-parse',sourceHead+'^{tree}']).toString().trim(),commits,files:finalFiles},sites};
  fs.writeFileSync(path.join(path.resolve(directory),'night-publication-plan.json'),JSON.stringify(plan,null,2)+'\n');
  return {source_commits:commits.length,source_head:sourceHead,site_owned_files:sites.map(s=>({repo:s.repo,count:s.files.length})),remote_writes:0};
}
function mergeNavigation(current,desired,file) {
  const marker='<!-- enterprise-data-night:start -->',close='<!-- enterprise-data-night:end -->';
  const from=desired.indexOf(marker),to=desired.indexOf(close,from);assert.ok(from>=0&&to>=from);
  let block=desired.slice(from,to+close.length);if(desired.slice(to+close.length).startsWith('\n\n'))block+='\n\n';else block+='\n';
  if(current.includes(marker)) {
    const a=current.indexOf(marker),b=current.indexOf(close,a);assert.ok(b>=a);
    assert.equal(current.slice(a,b+close.length),block.trimEnd(),'Existing owned navigation differs; reconcile explicitly');
    return current;
  }
  const anchor=file==='README.md'?'## ':file.includes('projects')?'<div class="proj">':'<div class="pub">';
  const index=current.indexOf(anchor);assert.ok(index>=0,'Native navigation anchor changed');
  return current.slice(0,index)+block+current.slice(index);
}
function rawCommit(payload,utc,message) {
  const person=p=>{
    const epoch=Math.floor(Date.parse(p.date)/1000);assert.ok(Number.isFinite(epoch));
    const offset=utc?'+0000':p.date.endsWith('Z')?'+0000':p.date.slice(-6).replace(':','');
    return `${p.name} <${p.email}> ${epoch} ${offset}`;
  };
  return Buffer.from(`tree ${payload.tree}\n${payload.parents.map(p=>'parent '+p+'\n').join('')}author ${person(payload.author)}\ncommitter ${person(payload.committer)}\n\n${message}`);
}
function materializeCommit(actual,payload,persist=false,artifactDirectory) {
  assert.equal(actual.tree.sha,payload.tree);assert.deepEqual(actual.parents.map(p=>p.sha),payload.parents);
  for(const kind of ['author','committer'])for(const field of ['name','email'])assert.equal(actual[kind][field],payload[kind][field]);
  for(const kind of ['author','committer'])assert.equal(Date.parse(actual[kind].date),Date.parse(payload[kind].date));
  assert.equal(actual.message.replace(/\n+$/,''),payload.message.replace(/\n+$/,''));
  assert.ok(!actual.verification?.signature,'Unexpected signature; cannot reconstruct remote commit safely');
  const messages=new Set([payload.message,actual.message,actual.message.replace(/\n+$/,'')+'\n',payload.message+'\n']);
  for(const utc of [false,true])for(const message of messages) {
    const raw=rawCommit(payload,utc,message);
    if(hash('commit',raw)===actual.sha) {
      assert.equal(git(['hash-object','-t','commit','--stdin'],raw).toString().trim(),actual.sha);
      if(persist) {
        for(const object of [payload.tree,...payload.parents])git(['cat-file','-e',object]);
        assert.equal(git(['hash-object','-t','commit','-w','--stdin'],raw).toString().trim(),actual.sha);
      }
      if(artifactDirectory){fs.mkdirSync(artifactDirectory,{recursive:true});fs.writeFileSync(path.join(artifactDirectory,actual.sha+'.git-commit'),raw);}
      return actual.sha;
    }
  }
  throw new Error('Cannot reconstruct the returned commit; no reference will be changed');
}
function publish(directory) {
  assertWindow();
  const directoryPath=path.resolve(directory),plan=JSON.parse(fs.readFileSync(path.join(directoryPath,'night-publication-plan.json'),'utf8'));
  assert.equal(git(['rev-parse','HEAD']).toString().trim(),plan.source.head,'Source changed after preparation');
  assert.equal(git(['status','--porcelain']).toString().trim(),'','Source worktree must remain clean');
  const journalPath=path.join(directoryPath,'night-publication-journal.json');
  const commitArtifacts=path.join(directoryPath,'published-commit-artifacts');
  const journal=fs.existsSync(journalPath)?JSON.parse(fs.readFileSync(journalPath,'utf8')):{operations:[],results:[]};
  const save=()=>fs.writeFileSync(journalPath,JSON.stringify(journal,null,2)+'\n');
  function api(repo,endpoint,method='GET',payload) {
    assert.ok(allowedRepos.has(repo),'Unapproved repository');
    let operation;
    if(method!=='GET'){assertWindow();operation={repo,endpoint,method,at:new Date().toISOString(),status:'uncertain',expected_sha:payload?.sha};journal.operations.push(operation);save();}
    const args=['api','repos/'+repo+'/'+endpoint,'--method',method,'-H','X-GitHub-Api-Version: 2022-11-28'];
    if(payload!==undefined)args.push('--input','-');
    const result=JSON.parse(cp.execFileSync('gh',args,{cwd:root,input:payload===undefined?undefined:JSON.stringify(payload),encoding:'utf8',maxBuffer:64*1024*1024,timeout:120000}));
    if(operation){operation.status='confirmed';operation.sha=result.sha||result.object?.sha;save();}
    return result;
  }
  const cache=new Map();
  function tree(repo,sha) {
    const key=repo+':'+sha;if(cache.has(key))return cache.get(key);
    const response=api(repo,'git/trees/'+sha);assert.equal(response.truncated,false,'Truncated tree cannot be a merge baseline');
    assert.equal(hash('tree',treeBytes(response.tree)),sha,'Remote tree representation mismatch');cache.set(key,response.tree);return response.tree;
  }
  function leaf(repo,sha,file) {
    const parts=file.split('/');let entries=tree(repo,sha);
    for(let i=0;i<parts.length;i++){const item=entries.find(x=>x.path===parts[i]);if(!item)return null;if(i===parts.length-1){assert.equal(item.type,'blob');return item;}assert.equal(item.type,'tree');entries=tree(repo,item.sha);}
  }
  function remoteText(repo,sha) {
    const r=api(repo,'git/blobs/'+sha);assert.equal(r.encoding,'base64');
    const bytes=Buffer.from(r.content,'base64');assert.equal(blob(bytes),sha);
    assert.ok(bytes.equals(Buffer.from(bytes.toString('utf8'))),'Unreviewed binary merge input');
    return bytes.toString('utf8');
  }
  function expectedTree(repo,base,updates) {
    const entries=base?[...tree(repo,base)]:[],groups=new Map();
    for(const update of updates){const [first,...rest]=update.path.split('/');if(!groups.has(first))groups.set(first,[]);groups.get(first).push({...update,path:rest.join('/')});}
    for(const [name,group] of groups) {
      const index=entries.findIndex(e=>e.path===name),old=entries[index];
      if(group[0].path===''){assert.equal(group.length,1);const u=group[0];if(u.content===null){if(index>=0)entries.splice(index,1);}else {const entry={path:name,mode:u.mode,type:'blob',sha:blob(Buffer.from(u.content))};if(index>=0)entries[index]=entry;else entries.push(entry);}}
      else {assert.ok(!old||old.type==='tree');const entry={path:name,mode:'040000',type:'tree',sha:expectedTree(repo,old?.sha||null,group)};if(index>=0)entries[index]=entry;else entries.push(entry);}
    }
    const bytes=treeBytes(entries),sha=hash('tree',bytes);assert.equal(git(['hash-object','-t','tree','--stdin'],bytes).toString().trim(),sha);return sha;
  }
  function snapshot(repo,baseTree,updates,parents,message,actor) {
    const expected=expectedTree(repo,baseTree,updates);
    const response=api(repo,'git/trees','POST',{base_tree:baseTree,tree:updates.map(u=>u.content===null?{path:u.path,mode:u.mode,type:'blob',sha:null}:{path:u.path,mode:u.mode,type:'blob',content:u.content})});
    assert.equal(response.sha,expected,'Created tree differs from the independently composed baseline overlay');
    const date=new Date(Math.floor(Date.now()/1000)*1000).toISOString().replace('.000Z','Z'),identity={name:actor.name,email:actor.email,date};
    const payload={tree:expected,parents,message,author:identity,committer:identity};
    const result=api(repo,'git/commits','POST',payload);materializeCommit(result,payload,false,commitArtifacts);return {head:result.sha,tree:expected};
  }
  function updateRef(repo,base,head) {
    assert.equal(api(repo,'git/ref/heads/main').object.sha,base,'Concurrent main changed before publication; no overwrite');
    assert.ok(!journal.operations.some(o=>o.repo===repo&&o.method==='PATCH'&&o.endpoint==='git/refs/heads/main'),'A reference update was already attempted; inspect its receipt instead of repeating');
    const result=api(repo,'git/refs/heads/main','PATCH',{sha:head,force:false});assert.equal(result.object.sha,head);
    assert.equal(api(repo,'git/ref/heads/main').object.sha,head,'Main moved during verification; inspect the new revision');
  }
  function sourcePublication() {
    const p=plan.source,live=api(p.repo,'git/ref/heads/main').object.sha;
    const prior=journal.results.find(r=>r.repo===p.repo&&r.status==='published');
    if(prior){assert.equal(live,prior.head,'Previously published source main changed');return prior;}
    const prepared=journal.results.find(r=>r.repo===p.repo&&r.status==='prepared');
    const attempted=journal.operations.find(o=>o.repo===p.repo&&o.method==='PATCH'&&o.endpoint==='git/refs/heads/main');
    if(attempted) {
      assert.ok(prepared,'Reference receipt has no prepared result; inspect manually');
      assert.equal(live,prepared.head,'Reference update already attempted; inspect its receipt, do not repeat');
      assert.equal(api(p.repo,'git/commits/'+prepared.head).tree.sha,prepared.tree);
      prepared.status='published';save();return prepared;
    }
    assert.ok(!journal.operations.some(o=>o.repo===p.repo&&o.status==='uncertain'),'Uncertain source object receipt; reconcile it before further writes');
    const baseCommit=api(p.repo,'git/commits/'+p.base_sha);let parent=prepared?.research_head||p.base_sha,parentTree=prepared?p.tree:baseCommit.tree.sha,mapped=prepared?.mapped_commits||0;
    const mappings=prepared?[...prepared.mappings]:[];
    if(!prepared)for(const c of p.commits) {
      const created=api(p.repo,'git/trees','POST',{base_tree:parentTree,tree:c.changes});
      assert.equal(created.sha,c.payload.tree,'Source-version tree mismatch');
      const payload={...c.payload,parents:[parent]},actual=api(p.repo,'git/commits','POST',payload);
      materializeCommit(actual,payload,true,commitArtifacts);
      if(actual.sha!==c.original_sha)mapped++;
      mappings.push({local:c.original_sha,remote:actual.sha});parent=actual.sha;parentTree=created.sha;
    }
    assert.equal(parentTree,p.tree,'Final source tree differs from the tested tree');
    let result={head:parent,tree:parentTree};
    if(live!==p.base_sha) {
      const commit=api(p.repo,'git/commits/'+live),updates=[];
      for(const file of p.files) {
        const current=leaf(p.repo,commit.tree.sha,file.path),currentSha=current?.sha||null;
        if(currentSha===file.desired_blob)continue;
        if(currentSha!==file.base_blob) {
          if(!current||!file.base_blob||file.content===null||!['README.md','README.en.md','README.zh-CN.md','.gitattributes'].includes(file.path))throw new Error('Concurrent source conflict at '+file.path+'; reconcile and validate explicitly before publication');
          const mergeDir=path.join(directoryPath,'publication-merge');fs.mkdirSync(mergeDir,{recursive:true});
          const id=sha256(Buffer.from(file.path)),paths=['ours','base','theirs'].map(n=>path.join(mergeDir,id+'-'+n+'.txt'));
          const values=[file.content,git(['show',p.base_sha+':'+file.path]).toString('utf8'),remoteText(p.repo,currentSha)];
          for(let i=0;i<paths.length;i++)fs.writeFileSync(paths[i],values[i]);
          const merged=cp.spawnSync('git',['merge-file','--stdout',...paths],{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:64*1024*1024});
          if(merged.error)throw merged.error;
          if(merged.status!==0)throw new Error('Source text conflict at '+file.path+'; preserved three merge artifacts for reconciliation');
          for(const name of paths)fs.unlinkSync(name);
          updates.push({...file,content:merged.stdout});
        } else updates.push(file);
      }
      result=snapshot(p.repo,commit.tree.sha,updates,[live,parent],'Integrate enterprise architecture night without overwriting concurrent main\n\nCo-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>\n',p.commits.at(-1).payload.committer);
    }
    const record=prepared||{repo:p.repo};Object.assign(record,{status:'prepared',...result,base_sha:live,research_head:parent,original_head:p.head,mapped_commits:mapped,mappings});if(!prepared)journal.results.push(record);save();
    updateRef(p.repo,live,result.head);
    const confirmed=api(p.repo,'git/commits/'+result.head);assert.equal(confirmed.tree.sha,result.tree);
    record.status='published';save();
    const tracking=git(['rev-parse','refs/remotes/origin/main']).toString().trim();
    const localCommit=cp.spawnSync('git',['cat-file','-e',result.head+'^{commit}'],{cwd:root,stdio:'ignore'}).status===0;
    if(tracking===p.base_sha&&localCommit)git(['update-ref','refs/remotes/origin/main',result.head,tracking]);
    else if(!localCommit){record.tracking_warning='Verified remote merge graph is not locally complete; tracking ref left untouched';save();}
    else if(tracking!==result.head){record.tracking_warning='Local tracking ref changed concurrently; left untouched';save();}
    return record;
  }
  const source=sourcePublication();
  const failures=[];
  for(const site of plan.sites) {
    try {
      const prior=journal.results.find(r=>r.repo===site.repo&&r.status==='published');
      if(prior){assert.equal(api(site.repo,'git/ref/heads/main').object.sha,prior.head);continue;}
      const prepared=journal.results.find(r=>r.repo===site.repo&&r.status==='prepared');
      const attempted=journal.operations.find(o=>o.repo===site.repo&&o.method==='PATCH'&&o.endpoint==='git/refs/heads/main');
      if(attempted) {
        assert.ok(prepared,'Reference receipt has no prepared result; inspect manually');
        assert.equal(api(site.repo,'git/ref/heads/main').object.sha,prepared.head,'Reference update already attempted; do not repeat');
        assert.equal(api(site.repo,'git/commits/'+prepared.head).tree.sha,prepared.tree);
        prepared.status='published';save();continue;
      }
      assert.ok(!journal.operations.some(o=>o.repo===site.repo&&o.status==='uncertain'),'Uncertain homepage object receipt; reconcile it before further writes');
      const live=api(site.repo,'git/ref/heads/main').object.sha,currentCommit=api(site.repo,'git/commits/'+live);
      if(prepared&&prepared.base_sha===live) {
        assert.equal(api(site.repo,'git/commits/'+prepared.head).tree.sha,prepared.tree);
        updateRef(site.repo,live,prepared.head);prepared.status='published';save();continue;
      }
      const updates=[];
      for(const original of site.files) {
        const file={...original};
        if(file.path===site.prefix+'/manifest.json') {
          const manifest=JSON.parse(file.content);if(manifest.source_revision!==source.head)manifest.original_local_revision=manifest.source_revision;
          manifest.source_revision=source.head;manifest.history_transport='git-data-api';file.content=JSON.stringify(manifest,null,2)+'\n';
        } else if(file.path===site.prefix+'/index.en.html'||file.path===site.prefix+'/index.zh-CN.html')file.content=file.content.replaceAll(site.source_revision,source.head);
        const current=leaf(site.repo,currentCommit.tree.sha,file.path),currentSha=current?.sha||null,desired=blob(Buffer.from(file.content));
        if(currentSha===desired)continue;
        if(file.base_blob) {
          assert.ok(current,'Native navigation file disappeared; reconcile explicitly');
          file.content=mergeNavigation(remoteText(site.repo,currentSha),file.content,file.path);
        } else if(current)throw new Error('Existing archive asset differs at '+file.path+'; no overwrite');
        updates.push(file);
      }
      const result=snapshot(site.repo,currentCommit.tree.sha,updates,[live],'Publish 22 enterprise data and AI architecture selection studies\n\nSynthetic reference designs; preserve concurrent navigation and unrelated assets.\n\nCo-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>\n',plan.source.commits.at(-1).payload.committer);
      const record=prepared||{repo:site.repo};Object.assign(record,{status:'prepared',...result,base_sha:live,source_head:source.head,owned_files:site.files.length});if(!prepared)journal.results.push(record);save();
      updateRef(site.repo,live,result.head);
      assert.equal(api(site.repo,'git/commits/'+result.head).tree.sha,result.tree);
      record.status='published';save();
    } catch(error){failures.push({repo:site.repo,error:error.message});journal.results.push({repo:site.repo,status:'blocked',error:error.message});save();console.error(site.repo+': '+error.message);}
  }
  if(failures.length)throw new Error('Some homepage targets are blocked; inspect journal before any further remote effect');
  return journal.results;
}
if(require.main===module) {
  const [operation,directory]=process.argv.slice(2);
  if(!['prepare','publish'].includes(operation)||!directory)throw new Error('Usage: node publish-night.cjs prepare|publish <session files directory>');
  console.log(JSON.stringify(operation==='prepare'?prepare(directory):publish(directory)));
}
module.exports={assertWindow,treeBytes,mergeNavigation,rawCommit,materializeCommit,prepare,publish};
