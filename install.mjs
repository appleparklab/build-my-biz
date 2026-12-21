import {homedir} from 'node:os';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {copyFileSync,constants,existsSync,mkdirSync,readdirSync,readFileSync,lstatSync,renameSync,mkdtempSync,rmdirSync} from 'node:fs';
import {specialists,agenda} from './skills/build-my-biz/scripts/team.mjs';

const [host,...flags]=process.argv.slice(2);
if(!['codex','claude','both'].includes(host)||flags.some(f=>!['--user','--project','--upgrade'].includes(f))||
 (flags.includes('--user')&&flags.includes('--project'))){
 console.error('node install.mjs codex|claude|both [--user|--project] [--upgrade]');process.exit(2);
}
const root=fileURLToPath(new URL('./skills/',import.meta.url));
const names=['build-my-biz',...specialists.map(id=>'bmb-'+id)];
const targets=(host==='both'?['codex','claude']:[host]).map(h=>resolve(
 flags.includes('--project')?process.cwd():homedir(),h==='codex'?'.agents':'.claude'));
const allowedLead=[
 'SKILL.md','agents/openai.yaml','assets/team.json','assets/template.json','assets/workshop.html',
 'references/diagrams.md','references/discovery.md','references/plan.md','references/research.md','references/review.md','references/session.md',
 'scripts/biz.mjs','scripts/diagrams.mjs','scripts/model.cjs','scripts/team.mjs'
];
function checkFiles(name,files){
 const allowed=name==='build-my-biz'?allowedLead:['SKILL.md'];
 const actual=files.map(f=>f.replaceAll('\\','/')).sort();
 if(JSON.stringify(allowed)!==JSON.stringify(actual))throw Error('配布対象外のファイルまたは不足があります '+name);
}
function entries(p){
 const f=lstatSync(p);
 if(f.isSymbolicLink()||(!f.isDirectory()&&!f.isFile()))throw Error('通常のファイルを指定してください '+p);
 return f.isDirectory()?readdirSync(p).flatMap(x=>entries(join(p,x)).map(y=>join(x,y))):[''];
}
function fingerprint(path){
 const h=createHash('sha256');
 for(const f of entries(path).map(f=>f.replaceAll('\\','/')).sort()){
  h.update(f+'\0'+readFileSync(join(path,f),'utf8').replaceAll('\r\n','\n')+'\0');
 }
 return h.digest('hex');
}
function protect(path){
 if(existsSync(path)&&(lstatSync(path).isSymbolicLink()||!lstatSync(path).isDirectory()))throw Error('導入先を確認してください '+path);
}
agenda();
const work=[];
for(const parent of targets){
 protect(parent);protect(join(parent,'skills'));
 for(const name of names){
  const source=join(root,name),path=join(parent,'skills',name),files=entries(source).sort();
  checkFiles(name,files);
  protect(path);
  const upgrade=existsSync(path);
  if(upgrade){
   if(fingerprint(source)===fingerprint(path))continue;
   // Only exact matches for published versions may be upgraded.
   const prior={
    'build-my-biz':[
     '12cd7a263d8f910b9937b09dc4fdbecf474caa887d0b26773f1d7397669aaad3',
     'cc9827c6fd90b716f8053ffa37926a2af3ffb5d7054b4d0746b161224d640c4c',
     '565fc0ddb26415a1d335e1d7863ed75c9ea0daf40485770b1f70f936a24e476d',
     'fabb6ffd975026725874be326ff8c44d4128c00106a0c3f1d15bc14e69a40827'
    ],
    'bmb-research':['f3fb0dc54221731770d7812af5f5ee847cb2d8d73a19bb1a20983f7aacc3a451']
   };
   if(!flags.includes('--upgrade')||!prior[name]?.includes(fingerprint(path))){
    throw Error('既存版を保護しました。旧公式版の移行は --upgrade、独自の変更がある場合は別の作業フォルダで --project を使えます。 '+path);
   }
  }
  work.push({source,path,files,parent,name,upgrade});
 }
}
for(const item of work){
 const {source,parent,name,files}=item;
 mkdirSync(parent,{recursive:true});
 const stage=mkdtempSync(join(parent,'.bmb-install-'));
 item.temp=join(stage,'new',name);
 for(const f of files){
  const dest=join(item.temp,f);
  mkdirSync(dirname(dest),{recursive:true});
  copyFileSync(join(source,f),dest,constants.COPYFILE_EXCL);
 }
 item.stage=stage;
}
for(const {parent,name,temp,path,upgrade,stage} of work.sort((a,b)=>Number(a.upgrade)-Number(b.upgrade))){
 mkdirSync(join(parent,'skills'),{recursive:true});
 const backup=join(stage,'previous',name);
 if(upgrade){
  mkdirSync(dirname(backup),{recursive:true});
  renameSync(path,backup);
  console.log('旧版を退避 '+backup);
 }
 try{renameSync(temp,path)}catch(e){
  if(upgrade&&!existsSync(path))renameSync(backup,path);
  throw e;
 }
 rmdirSync(dirname(temp));if(!upgrade)rmdirSync(stage);
 console.log('導入 '+path);
}
for(const parent of targets)console.log('準備完了 '+names.length+' skills · '+join(parent,'skills'));
