const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('/Users/adityabharadwaj/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const ROOT=path.resolve(__dirname,'..'),BASE=process.env.SUNLABS_URL||'http://127.0.0.1:4173';
(async()=>{
 const launch={headless:true,args:['--disable-background-networking']};
 const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
 if(!fs.existsSync(chromium.executablePath())&&fs.existsSync(chrome))launch.executablePath=chrome;
 const browser=await chromium.launch(launch);
 const report={checks:[],screenshots:[],requests_failed:[],external_requests:[],console_errors:[],layouts:[]};
 function ok(name){report.checks.push(name);console.log('PASS',name);}
 async function makePage(options={}){
  const page=await browser.newPage(options);
  page.on('pageerror',error=>report.console_errors.push(error.message));
  page.on('response',response=>{if(response.status()>=400)report.requests_failed.push(response.status()+' '+response.url());});
  await page.route(/^https?:\/\//,route=>{if(!route.request().url().startsWith(BASE+'/')){report.external_requests.push(route.request().url());return route.abort();}return route.continue();});
  await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__copiedBrief=text;}}});});
  await page.goto(BASE,{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  return page;
 }
 try{
  const desktop=await makePage({viewport:{width:1440,height:1000}});
  assert.equal(await desktop.title(),'sunlabs — intelligence, learned from the world.');ok('Page title and document load');
  assert(await desktop.evaluate(()=>document.fonts.check('32px "Instrument Serif"')&&document.fonts.check('14px "DM Sans"')));ok('Both self-hosted font families loaded');
  assert.equal(await desktop.locator('main').count(),1);ok('Single main landmark');
  assert(await desktop.locator('#workshop-art').evaluate(im=>im.complete&&im.naturalWidth>0));ok('Corrected GIF loads');
  assert((await desktop.locator('#workshop-art').evaluate(im=>im.currentSrc)).endsWith('workshop-loop.gif'));ok('GIF is the default animated hero');
  await desktop.getByRole('button',{name:'Pause background animation'}).click();
  await desktop.waitForFunction(()=>document.querySelector('#workshop-art').currentSrc.endsWith('workshop-poster.jpg')&&document.querySelector('#workshop-art').complete);
  assert((await desktop.locator('#workshop-art').evaluate(im=>im.currentSrc)).endsWith('workshop-poster.jpg'));ok('Pause replaces GIF with a static poster');
  await desktop.getByRole('button',{name:'Play background animation'}).click();
  await desktop.waitForFunction(()=>document.querySelector('#workshop-art').currentSrc.endsWith('workshop-loop.gif')&&document.querySelector('#workshop-art').complete);
  assert((await desktop.locator('#workshop-art').evaluate(im=>im.currentSrc)).endsWith('workshop-loop.gif'));ok('Play restores the GIF');
  const trigger=desktop.locator('.nav-contact');await trigger.click();
  await desktop.waitForFunction(()=>document.activeElement===document.querySelector('[name=name]'));
  assert(await desktop.locator('#contact-dialog').evaluate(d=>d.open));ok('Contact dialog opens and focuses the first input');
  await desktop.keyboard.press('Escape');await desktop.waitForFunction(()=>!document.querySelector('#contact-dialog').open);
  assert(await trigger.evaluate(el=>document.activeElement===el));ok('Escape closes dialog and restores focus');
  await trigger.click();
  await desktop.locator('[name=name]').fill('Test Visitor');await desktop.locator('[name=email]').fill('not-an-email');await desktop.locator('[name=message]').fill('A packaging-data pilot for a prototype robot.');
  assert.equal(await desktop.locator('#inquiry-form').evaluate(f=>f.checkValidity()),false);ok('Invalid email is rejected');
  await desktop.locator('[name=email]').fill('hello@example.com');
  await desktop.getByRole('button',{name:'Copy project brief'}).click();
  await desktop.waitForFunction(()=>window.__copiedBrief?.includes('Test Visitor'));
  assert((await desktop.locator('#form-status').textContent()).includes('Nothing has been sent'));ok('Copy creates a real local brief without claiming delivery');
  const downloadEvent=desktop.waitForEvent('download');await desktop.getByRole('button',{name:'Download instead'}).click();const download=await downloadEvent;
  assert.equal(download.suggestedFilename(),'sunlabs-project-brief.txt');await download.saveAs(path.join(ROOT,'.preview','test-brief.txt'));
  assert(fs.readFileSync(path.join(ROOT,'.preview','test-brief.txt'),'utf8').includes('hello@example.com'));ok('Download produces the expected text brief');
  await desktop.getByRole('button',{name:'Close inquiry'}).click();
  await desktop.getByRole('link',{name:'Our approach',exact:true}).click();assert(new URL(desktop.url()).hash==='#approach');ok('Approach navigation targets its section');
  await desktop.close();
  for(const [name,width,height] of [['desktop',1440,1000],['laptop',1280,800],['mobile',390,844],['small-mobile',320,740]]){
   const page=await makePage({viewport:{width,height}});
   await page.evaluate(()=>document.querySelector('#motion-toggle').click());
   await page.waitForFunction(()=>document.querySelector('#workshop-art').currentSrc.endsWith('workshop-poster.jpg')&&document.querySelector('#workshop-art').complete);
   await page.evaluate(()=>{document.activeElement?.blur();document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,0);});
   const layout=await page.evaluate(()=>{const h=document.querySelector('h1'),r=document.createRange();r.selectNodeContents(h);const text=r.getBoundingClientRect(),hero=document.querySelector('.hero').getBoundingClientRect();return {viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,h1Right:text.right,heroRight:hero.right,heroHeight:hero.height,scrollY:window.scrollY};});
   report.layouts.push({name,...layout});assert(layout.scrollWidth<=width+1,`${name}: horizontal overflow ${layout.scrollWidth} > ${width}`);assert(layout.h1Right<=layout.heroRight-8,`${name}: wordmark overflows`);ok(name+' responsive layout fits without horizontal overflow');
   await page.screenshot({path:path.join(ROOT,'.preview',name+'.png'),fullPage:false});report.screenshots.push(name+'.png');
   if(name==='desktop'){await page.screenshot({path:path.join(ROOT,'.preview','desktop-full.png'),fullPage:true});report.screenshots.push('desktop-full.png');}
   if(name==='mobile'){await page.locator('[data-contact]').first().click();assert(await page.locator('#contact-dialog').evaluate(d=>d.open));const bounds=await page.locator('#contact-dialog').boundingBox();assert(bounds.width<=width-20);ok('Mobile dialog fits the viewport');await page.screenshot({path:path.join(ROOT,'.preview','mobile-dialog.png')});}
   await page.close();
  }
  const reduce=await makePage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  assert((await reduce.locator('#workshop-art').evaluate(im=>im.currentSrc)).endsWith('workshop-poster.jpg'));ok('Reduced-motion preference starts with a static poster');
  assert.equal(await reduce.getByRole('button',{name:'Play background animation'}).count(),1);ok('Reduced-motion visitors can explicitly enable animation');await reduce.close();
  assert.equal(report.requests_failed.length,0,JSON.stringify(report.requests_failed));ok('No failed page/asset requests');
  assert.equal(report.external_requests.length,0,JSON.stringify(report.external_requests));ok('No third-party browser requests');
  assert.equal(report.console_errors.length,0,JSON.stringify(report.console_errors));ok('No browser JavaScript errors');
  report.status='passed';console.log(JSON.stringify(report,null,2));
 }catch(error){report.status='failed';report.error=error.stack;console.error(error);process.exitCode=1;}
 finally{fs.writeFileSync(path.join(ROOT,'.preview','smoke-results.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
})();
