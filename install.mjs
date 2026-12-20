import {homedir} from 'node:os';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {copyFileSync,constants,existsSync,mkdirSync,readdirSync,readFileSync,lstatSync} from 'node:fs';
const [host,scope='--user']=process.argv.slice(2);
if(!['codex','claude','both'].includes(host)||!['--user','--project'].includes(scope)){
 console.error('node install.mjs codex|claude|both [--user|--project]');process.exit(2);
}
const source=fileURLToPath(new URL('./skills/build-my-biz/',import.meta.url));
function entries(p){
 const f=lstatSync(p);if(f.isSymbolicLink())throw Error('リンクを含むフォルダには導入できません');
 return f.isDirectory()?readdirSync(p).sort().flatMap(x=>entries(join(p,x)).map(y=>join(x,y))):[''];
}
const files=entries(source);
const dirs=(host==='both'?['codex','claude']:[host]).map(h=>resolve(scope==='--project'?process.cwd():homedir(),h==='codex'?'.agents':'.claude','skills','build-my-biz'));
for(const path of dirs)if(existsSync(path)){
 const saved=entries(path);
 if(JSON.stringify(saved)!==JSON.stringify(files)||files.some(f=>!readFileSync(join(path,f)).equals(readFileSync(join(source,f)))))throw Error('既存版を保護しました。内容を確認してください '+path);
}
for(const path of dirs){
 if(!existsSync(path)){
  for(const file of files){
   const dest=join(path,file);
   mkdirSync(resolve(dest,'..'),{recursive:true});
   copyFileSync(join(source,file),dest,constants.COPYFILE_EXCL);
  }
 }
 console.log('準備完了 '+path)
}
