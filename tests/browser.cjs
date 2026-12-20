const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const fixture=require('./fixture.cjs');
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'biz-browser-'));
function render(id,edit){
 const d=fixture();edit?.(d);
 const file=path.join(temp,id+'.json');fs.writeFileSync(file,JSON.stringify(d));
 require('node:child_process').execFileSync(process.execPath,[path.resolve('skills/build-my-biz/scripts/biz.mjs'),'render',file,path.join(temp,id)]);
 return pathToFileURL(path.join(temp,id,'index.html')).href;
}
const team=render('a');
const cap=render('b',d=>{d.options[0].availableHours=7;Object.assign(d.options[0].economics,{units:4,hours:1.5})});
const edit=render('c',d=>{d.options[2].economics={price:1,hours:1,rate:4000,extra:3000,units:1,fixed:10000}});
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined});
 try{for(let width of [1366,390]){
 const page=await browser.newPage({viewport:{width,height:width===390?844:880},acceptDownloads:true});
 page.setDefaultTimeout(4000);
 const err=[];page.on('pageerror',e=>err.push(e.message));page.on('request',r=>{if(r.url().startsWith('https:'))err.push(r.url())});
 await page.goto(team);
 await page.click('[data-tab="2"]');
 assert.equal(await page.locator('#voices .point').count(),9);
 assert.match(await page.textContent('#strategy'),/事業戦略/);assert.match(await page.textContent('#plan'),/S2/);
 assert.match(await page.innerText('#voices'),/30,000円/);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 await page.screenshot({path:path.join(out,'board'+width+'.png'),fullPage:true});
 await page.fill('#memo','受注上限を確認');await page.fill('#owner','運営責任者');await page.fill('#due','金曜日');
 await page.click('#logMinute');await page.click('[data-tab="1"]');
 await page.fill('#available','30');await page.click('[data-tab="2"]');
 assert.match(await page.innerText('#voices'),/10件では月90,000円/);
 await page.click('#minutes summary');assert.match(await page.innerText('#minutes'),/6件では月30,000円/);
 await page.selectOption('#choose','1');assert.match(await page.innerText('#voices'),/52,000円/);
 await page.selectOption('#choose','0');assert.equal(await page.inputValue('#owner'),'運営責任者');
 const teamFile=await download('#save','team'+width+'.json');
 await page.reload();await page.setInputFiles('#file',teamFile);
 await page.waitForFunction(()=>document.querySelector('#owner').value==='運営責任者');
 await page.click('[data-tab="2"]');await page.click('#minutes summary');
 assert.match(await page.innerText('#minutes'),/6件では月30,000円/);
 await page.goto(cap);
 await page.click('[data-tab="1"]');assert((await page.innerText('#scenario')).includes('時間超過'));
 await page.fill('#units','6');assert((await page.innerText('#results')).includes('時間超過'));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 await page.goto(edit);
 const check=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 await check();await page.screenshot({path:path.join(out,'home'+width+'.png'),fullPage:true});
 await page.locator('.opt').nth(2).click();
 await page.click('#edit summary');await page.fill('#payer','P');await page.fill('#name','Q');await page.click('[data-tab="1"]');await check();
 await page.fill('#price','12000');await page.fill('#units','3');
 assert.match(await page.innerText('#results'),/5,000円/);
 await page.screenshot({path:path.join(out,'finance'+width+'.png'),fullPage:true});
 await page.fill('#units','-1');await page.click('[data-tab="2"]');assert(await page.isVisible('#finance'));await page.fill('#units','3');
 await page.click('[data-tab="3"]');await check();assert.match(await page.innerText('#message'),/12,000円/);
 await page.click('[data-tab="2"]');await check();await page.selectOption('#stage',{label:'検証中'});await page.fill('#memo','翌月確認');await page.click('[data-tab="4"]');await page.fill('#result','確認待ち');await page.click('#add');
 async function download(id,name){let event=page.waitForEvent('download');await page.click(id);let f=path.join(out,name);await(await event).saveAs(f);return f}
 await page.click('[data-tab="2"]');await page.selectOption('#choose','0');assert.equal(await page.inputValue('#stage'),'仮説');await page.selectOption('#choose','2');assert.equal(await page.inputValue('#memo'),'翌月確認');
 const filed=await download('#save',width+'.json'),result=JSON.parse(fs.readFileSync(filed));assert.equal(result.selected,2);assert.equal(result.options[2].economics.units,3);assert.equal(result.history[0].kind,'未返信');assert.equal(result.options[2].name,'Q');assert.equal(result.options[2].payer,'P');
 const md=await download('#report',width+'.md');assert(fs.readFileSync(md,'utf8').includes('翌月確認'));
 await page.reload();await page.setInputFiles('#file',filed);
 await page.waitForFunction(()=>document.querySelectorAll('.opt')[2].getAttribute('aria-pressed')==='true');
 await page.click('[data-tab="2"]');assert.equal(await page.inputValue('#memo'),'翌月確認');assert.equal(await page.inputValue('#stage'),'検証中');assert.deepEqual(err,[]);await page.close();console.log('PASS '+width);
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
