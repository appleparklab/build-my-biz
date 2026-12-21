import {readFileSync,writeFileSync,mkdirSync,existsSync,renameSync,mkdtempSync,realpathSync} from 'node:fs';
import {resolve,join,dirname,isAbsolute,relative,sep} from 'node:path';
import model from './model.cjs';
import {diagrams} from './diagrams.mjs';
import {agenda} from './team.mjs';
const asset=name=>readFileSync(new URL(name,import.meta.url),'utf8').replace(/^\uFEFF/,'');
const read=name=>model.validate(JSON.parse(readFileSync(name,'utf8').replace(/^\uFEFF/,'')));
const [cmd,src,out,...rest]=process.argv.slice(2);
const skillsDir=realpathSync(new URL('../../',import.meta.url));
const privateBoundary=existsSync(join(skillsDir,'..','install.mjs'))?dirname(skillsDir):skillsDir;
function external(path){
 // Resolve the closest existing ancestor, including junctions in a future output path.
 const requested=resolve(path);
 let base=requested;
 while(!existsSync(base)&&base!==dirname(base))base=dirname(base);
 const actual=resolve(realpathSync(base),relative(base,requested));
 for(let parent=dirname(actual);parent!==dirname(parent);parent=dirname(parent)){
  if(existsSync(join(parent,'build-my-biz','SKILL.md'))||
     (existsSync(join(parent,'install.mjs'))&&existsSync(join(parent,'skills','build-my-biz','SKILL.md'))))
   throw Error('案件のファイルはスキル・配布フォルダの外に置いてください');
 }
 const rel=relative(privateBoundary,actual);
 if(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep))
  throw Error('案件のファイルはスキル・配布フォルダの外に置いてください');
 return actual;
}
function search(){
 let args=process.argv.slice(3),n=6,i=args.indexOf('--limit');
 if(i!==-1){n=Number(args.splice(i,2)[1]);if(!Number.isInteger(n)||n<1||n>40)throw Error('上限は1〜40件です')}
 const norm=s=>s.normalize('NFKC').toLowerCase();
 const ix=args.indexOf('--index');
 if(ix<0||!args[ix+1]||args[ix+1].startsWith('--'))throw Error('検索には今回使用する外部JSONを --index で指定してください');
 const file=external(args.splice(ix,2)[1]);
 const entries=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
 if(!Array.isArray(entries)||entries.some(x=>!x||typeof x!=='object'||Array.isArray(x)))
  throw Error('外部索引はオブジェクトの配列で指定してください');
 const terms=args.filter(v=>v!=='--ai').flatMap(x=>norm(x).split(/[\s、,]+/)).filter(Boolean);
 const hits=entries.filter(x=>!args.includes('--ai')||x.ai===true).map(x=>{
 const values=[x.name,x.sector,x.category,(x.tags||[]).join(' '),JSON.stringify([x.mechanisms,x.approach,x.metric,x.source])].map(v=>norm(String(v||'')));
 const score=terms.reduce((s,t)=>s+values.reduce((a,f,j)=>a+(f.includes(t)?[8,6,4,3,2][j]:0),0),0);
 return {score,x}
 }).filter(r=>!terms.length||r.score>0).sort((a,b)=>b.score-a.score);
 console.log(JSON.stringify({total:hits.length,cases:hits.slice(0,n).map(r=>r.x)},null,2));
}
function save(dest,files,first){
 const dir=external(dest);
 if(existsSync(dir))throw Error('出力先は新しい名前を指定してください');
 mkdirSync(dirname(dir),{recursive:true});
 const tmp=mkdtempSync(join(dirname(dir),'.biz-'));
 for(const [name,data] of Object.entries(files))writeFileSync(join(tmp,name),data,{flag:'wx',mode:0o600});
 renameSync(tmp,dir);console.log(join(dir,first));
}
function render(d,dest){
 const json=JSON.stringify(d,null,2),pilot=model.pilot(d);
 const page=asset('../assets/workshop.html').replace('/*MODEL*/',()=>asset('./model.cjs').replace('/*TEAM*/null',()=>JSON.stringify(JSON.parse(asset('../assets/team.json'))).replaceAll('<','\\u003c'))).replace('/*CASE*/',()=>json.replaceAll('<','\\u003c'));
 const extras=pilot?{'pilot.md':pilot,'measurements.csv':'\ufeff日付,事業案,現行または試行,対象件数,作業時間（分）,手戻り（件）,直接費（円）,指標名,測定値,単位,品質確認,備考\r\n'}:{};
 save(dest,{'case.json':json,'plan.md':model.report(d),'index.html':page,...extras},'index.html');
}
try{
 if(cmd==='agenda')console.log(JSON.stringify(agenda(src),null,2));
 else if(cmd==='board'&&src){
  const d=read(src);
  console.log(JSON.stringify(d.options.map(o=>({name:o.name,...model.board(o,d),minutes:o.minutes||[]})),null,2));
 }
 else if(cmd==='search')search();
 else if(cmd==='demo'&&src)render(model.validate(JSON.parse(asset('../assets/template.json'))),src);
 else if(cmd==='render'&&src&&out)render(read(src),out);
 else if(cmd==='diagrams'&&src&&out)save(out,diagrams(read(external(src))),'01-decision.svg');
 else if(cmd==='inspect'&&src){const d=read(src),o=d.options[d.selected];console.log(JSON.stringify({title:d.title,stage:d.stage,choice:o.name,memo:d.memo,strategy:d.strategy,experiment:o.experiment,board:model.board(o,d),minutes:o.minutes||[],assumptions:o.economics,result:model.calc(o.economics),capacity:model.capacity(o),test:model.expand(o.test,o),history:d.history},null,2))}
 else throw Error('使い方: agenda [all|discover|design|review|decide|followup] / board 案件.json / search --index 外部.json [語 ...] [--ai] [--limit 6] / demo 出力先 / render 案件.json 新規出力先 / diagrams 案件.json 新規出力先 / inspect 案件.json');
}catch(e){console.error(e.message);process.exitCode=1}
