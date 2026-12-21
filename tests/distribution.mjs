// Check the actual package, including a ZIP checkout without Git.
import {readdirSync,readFileSync,lstatSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {specialists} from '../skills/build-my-biz/scripts/team.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const packages=['build-my-biz',...specialists.map(id=>'bmb-'+id)];
assert.equal(new Set(packages).size,10);
const allowed=new Set([
 '.gitattributes','.gitignore','README.md','README.en.md','LICENSE','install.mjs',
 'tests/check.mjs','tests/browser.cjs','tests/fixture.cjs','tests/distribution.mjs','docs/render.cjs',
 ...['agent-flow','first-workshop'].flatMap(n=>['docs/'+n+'.png','docs/'+n+'-mobile.png']),
 ...packages.map(name=>'skills/'+name+'/SKILL.md'),
 ...['agents/openai.yaml','assets/team.json','assets/template.json','assets/workshop.html',
  'references/diagrams.md','scripts/diagrams.mjs',
  'references/discovery.md','references/plan.md','references/research.md','references/review.md',
  'references/session.md','scripts/biz.mjs','scripts/model.cjs','scripts/team.mjs'].map(f=>'skills/build-my-biz/'+f)
]);
const docsLinks=new Set(['https://developers.openai.com/codex/skills/','https://code.claude.com/docs/en/skills',
 'https://github.com/appleparklab','https://github.com/appleparklab/build-my-biz','https://github.com/appleparklab/build-my-biz.git',
 'https://github.com/appleparklab/build-my-biz/archive/refs/heads/main.zip']);
function audit(dir=''){
 for(const name of readdirSync(join(root,dir))){
  if(!dir&&['.git','.agents','.claude','node_modules','debug.log'].includes(name))continue;
  const file=dir+name,stat=lstatSync(join(root,file));
  assert(!stat.isSymbolicLink(),file);
  if(stat.isDirectory()){audit(file+'/');continue}
  assert(allowed.delete(file),'Unexpected package file: '+file);
  if(file.endsWith('.png')||file==='tests/distribution.mjs')continue;
  const text=readFileSync(join(root,file),'utf8');
  const body=file==='skills/build-my-biz/scripts/diagrams.mjs'?text.replace('xmlns="http://www.w3.org/2000/svg"',''):text;
  for(const link of body.match(/https?:\/\/[^\s)>"']+/g)||[])
   assert(file.startsWith('README')&&docsLinks.has(link),'Unexpected URL in '+file);
  assert(!/(?:株式会社|合同会社|有限会社|[\w.+-]+@[\w.-]+\.[a-z]{2,}|[a-z]:[\\/]Users[\\/])/i.test(text),'Check for identifiers in '+file);
 }
}
audit();
assert.equal(allowed.size,0,'Incomplete distribution: '+[...allowed].join(', '));
const d=JSON.parse(readFileSync(join(root,'skills/build-my-biz/assets/template.json'),'utf8'));
for(const key of ['assets','facts','sources','history'])assert.deepEqual(d[key],[]);
assert.equal(d.options.length,1);
assert.equal(d.options[0].economics,null);
console.log('PASS · distribution file list, links, identifiers and empty template');
