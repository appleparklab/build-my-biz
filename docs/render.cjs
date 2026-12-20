// Generate the English diagrams locally using Playwright and Chromium.
const {chromium}=require('playwright');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const {roles}=require('../skills/build-my-biz/assets/team.json');
assert.equal(Object.keys(roles).length,9);

const css=`
*{box-sizing:border-box}
body{margin:0;background:#fff;color:#101925;font:19px/1.36 Arial,sans-serif;--blue:#204df2;--ink:#101925;--pale:#f1f5ff;--rule:#c9d4e9;--slate:#405270}
main{padding:28px 34px}header,footer,.action{display:flex;align-items:center;justify-content:space-between;gap:15px}
h1,h2,h3,p{margin:0;text-wrap:pretty}
header{border-bottom:2px solid;padding-bottom:15px}
h1{font-size:33px;letter-spacing:-1.1px;line-height:1.14}
header b,small,em{font:700 15px/1.25 Consolas,monospace;letter-spacing:.05em;color:var(--blue)}
header b{white-space:nowrap;color:var(--slate)}
p{color:var(--slate)}
.start{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:20px}
.start article{padding:16px 20px;background:var(--pale);border-left:3px solid var(--blue)}
h2{font-size:23px;letter-spacing:-.45px;margin:3px 0 4px}
.bridge{background:radial-gradient(#d6e1ff 1px,transparent 1.2px) 1px 1px/10px 10px;display:flex;justify-content:center;margin:18px 0}
.bridge b{background:white;padding:0 15px;color:var(--blue);font-size:18px}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.steps section{border:1px solid var(--rule);border-top:3px solid var(--ink);padding:16px 17px 20px}
.steps section h2{margin:7px 0}
.steps p{min-height:82px}
.out{margin-top:12px;padding-top:12px;border-top:1px solid var(--rule);font-weight:bold;color:var(--blue);font-size:18px}
.action{background:var(--blue);color:#fff;margin-top:20px;padding:16px 20px}
.action b{font-size:21px;max-width:38%}.action span{border-left:1px solid #aebfff;flex:1;padding-left:20px}
footer{margin-top:15px;color:var(--slate);font-size:17px}footer b{color:var(--blue)}
.lead{background:var(--pale);margin:18px 0;padding:14px 20px;display:flex;gap:28px;align-items:center}.lead strong{white-space:nowrap;color:var(--blue);font-size:22px}
.row{display:grid;grid-template-columns:50px 1fr 1.3fr;gap:15px;padding:18px 0;align-items:center;border-top:1px solid var(--rule)}
.row .num{border:1px solid var(--blue);border-radius:50%;height:40px;width:40px;display:grid;place-items:center;font:bold 16px Consolas,monospace;color:var(--blue)}
.row h2{font-size:21px;margin:0 0 5px}.row em{font:normal 17px/1.4 Arial;color:var(--blue)}
.row p{font-size:19px}.row:last-of-type{border-bottom:1px solid var(--rule)}
@media(max-width:600px){main{padding:16px}header{gap:6px;align-items:start}header b{font-size:11px;margin-top:4px}h1{font-size:23px;text-wrap:balance}body{font-size:16px}.start,.steps{grid-template-columns:1fr;gap:9px}.start article,.steps section{padding:11px 13px}h2,.row h2{font-size:19px}.steps p{min-height:0}.out{font-size:16px;margin-top:8px;padding-top:7px}.action,.lead,footer{display:block}.action,.lead{padding:12px 14px}.action b{font-size:18px}.action span{display:block;padding:0;border:0;margin-top:4px}.row{grid-template-columns:32px 1fr;gap:6px 11px;padding:13px 0}.row p{grid-column:2;font-size:16px}.row em{font-size:15px}.row .num{width:32px;height:32px;align-self:start;font-size:13px}.lead strong{font-size:20px}small{font-size:12px}footer{font-size:15px}footer span{display:block} .bridge b{font-size:15px}}
`;
const stages=[
 ['Find your customer','Which problem is urgent? Who pays to solve it today?','A target customer and evidence'],
 ['Shape the offer','What will you deliver? How will buyers find you? What will you charge?','An offer and a sales channel'],
 ['Check the numbers','How many orders can you fill? What would it cost to break even?','A cost model and its limits']
];
const journey=`<header><h1>From an idea to a first market test</h1><b>BUILD MY BIZ / 01</b></header>
<div class="start"><article><small>START A BUSINESS</small><h2>What could I build?</h2><p>Share a skill, a customer problem or an idea.</p></article><article><small>GROW A BUSINESS</small><h2>Where could we grow?</h2><p>Share your website, current offer or bottleneck.</p></article></div>
<div class="bridge"><b>↓　Build My Biz　↓</b></div>
<div class="steps">${stages.map(([t,q,out],i)=>`<section><small>0${i+1}</small><h2>${t}</h2><p>${q}</p><div class="out">${out}</div></section>`).join('')}</div>
<div class="action"><b>04　Test the business</b><span>Take a draft offer to a real buyer. Try the delivery process on a small scale and measure time, cost and quality.</span></div>
<footer><span><b>Bring back real results ↺</b>　Revise the price, scope or market before investing further.</span></footer>`;
const groups=[
 ['Where to compete','Discovery · Research · Strategy','Assess your strengths, check alternatives and choose a customer segment to pursue.'],
 ['What to sell','Sales · Operations','Define the smallest offer a buyer can order and the steps needed to deliver it.'],
 ['What could go wrong','Finance · Challenge','Check margins at realistic volumes and identify the assumption that could change the decision.'],
 ['How to prove it','Customer validation · Field testing','Test willingness to pay and compare the proposed process with the current one.']
];
const team=`<header><h1>Nine specialties behind your business plan</h1><b>BUILD MY BIZ / 02</b></header>
<div class="lead"><strong>Build My Biz</strong><p>The lead uses the skills your question calls for and carries the evidence from one step to the next.</p></div>
${groups.map(([title,list,body],i)=>`<section class="row"><div class="num">0${i+1}</div><div><h2>${title}</h2><em>${list}</em></div><p>${body}</p></section>`).join('')}
<div class="action"><b>Ready for a pilot</b><span>Business plan · Pricing model · Customer proposal · Pilot instructions · Measurement sheet</span></div>
<footer><span>You choose what to launch and approve any external action.</span></footer>`;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined});
 try{
  for(const width of [1120,400])for(const [id,body] of [['agent-flow',journey],['first-workshop',team]]){
   const page=await browser.newPage({viewport:{width,height:1300},deviceScaleFactor:2});
   await page.setContent('<meta charset="utf-8"><style>'+css+'</style><main>'+body+'</main>');
   const name=id+(width===400?'-mobile':'')+'.png';
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name);
   await page.locator('main').screenshot({path:join(__dirname,name)});await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
