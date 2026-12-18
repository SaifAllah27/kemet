import {mkdirSync} from 'node:fs'
import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

mkdirSync('docs/final',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4281}})
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage({reducedMotion:'reduce',hasTouch:true})
 page.setDefaultTimeout(45000)
 await page.addInitScript(()=>{
   window.lab={lcp:0,shift:0}
   new PerformanceObserver(list=>{
     for(const entry of list.getEntries())window.lab.lcp=Math.round(entry.startTime)
   }).observe({type:'largest-contentful-paint',buffered:true})
   new PerformanceObserver(list=>{
     for(const entry of list.getEntries())if(!entry.hadRecentInput)window.lab.shift+=entry.value
   }).observe({type:'layout-shift',buffered:true})
 })
 const issues=[]
 page.on('pageerror',error=>{issues.push(error.message);console.error(error.message)})
 page.on('console',msg=>{if(msg.type()==='error')issues.push(msg.text())})
 page.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
 const go=async path=>{
   await page.goto(server.resolvedUrls.local[0]+path)
   await page.waitForSelector('main h1')
   await page.evaluate(()=>document.fonts.ready)
 }
 const click=s=>page.locator(s).first().click()
 const esc=()=>page.keyboard.press('Escape')
 async function shot(name){
   await page.waitForTimeout(380)
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   if(overflow>1)issues.push(name+' overflow '+overflow)
   await page.screenshot({path:'docs/final/'+name+'.png'})
 }
 const atlas=async name=>{
   await page.waitForSelector('.pin.region')
   await page.waitForTimeout(650)
   const labels=await page.locator('.pin.region span').evaluateAll(nodes=>nodes.filter(n=>{
     const b=n.getBoundingClientRect()
     return getComputedStyle(n).visibility==='visible'&&b.left>=0&&b.right<=innerWidth&&b.top>0&&b.bottom<innerHeight
   }).length)
   console.log(name,labels,'labels')
   if(labels!==9)issues.push(name+' '+labels+' labels')
   await shot(name)
 }
 async function panel(prefix){
   await go('destinations/alexandria')
   await shot(prefix+'guide')
   await page.locator('.sight-button').first().scrollIntoViewIfNeeded()
   await page.waitForSelector('.local-pin')
   await page.waitForSelector('.local-canvas .maplibregl-ctrl-scale:not(:empty)')
   await page.waitForTimeout(1600)
   assert.equal(await page.locator('.local-view').evaluate(el=>getComputedStyle(el).isolation),'isolate')
   await click('.sight-button')
   await shot(prefix+'attraction')
   await esc()
 }
 const panelOnly=process.argv.includes('--panel')
 for(const mobile of [false,true]){
   const prefix=mobile?'mobile-':''
   await page.setViewportSize({width:mobile?390:1440,height:mobile?844:920})
   if(panelOnly){await panel(prefix);continue}
   await go('')
   await page.locator('.arrival img').last().evaluate(img=>img.decode())
   await page.evaluate(()=>document.fonts.ready)
   await shot(prefix+'home')
   console.log('Lab before interaction',await page.evaluate(()=>window.lab))
   assert(!await page.locator('.maplibregl-canvas').count())
   console.log('Home resource bytes',await page.evaluate(()=>performance.getEntriesByType('resource').reduce((a,r)=>a+r.encodedBodySize,0)))
   if(!mobile)await page.locator('.bar .brand').screenshot({path:'docs/final/brand.png'})
   else{await click('.toggle');await shot('menu');await esc()}
   await click('.bar .language')
   await shot(prefix+'ar-home')
   await go('explore')
   await atlas(prefix+'ar-map')
   await click('.bar .language')
   await atlas(prefix+'map')
   await click('.switch')
   await page.waitForSelector('.gazetteer')
   assert.equal(await page.locator('.gazetteer article').count(),9)
   await shot(prefix+'list')
   if(!mobile){
     for(let i=0;i<9;i++){
       const section=page.locator('.gazetteer article').nth(i)
       await section.locator('button').first().click()
       await page.waitForSelector('.preview h2')
       assert(await page.locator('.gazetteer article').count()>=3)
       await page.locator('.trail button').first().click()
       await page.waitForFunction(()=>document.querySelectorAll('.gazetteer article').length===9)
     }
   }
   await page.locator('.gazetteer article').filter({hasText:'Greater Cairo'}).first().locator('button').first().click()
   await page.waitForURL(/place=cairo/)
   await page.locator('.gazetteer article').filter({hasText:'Giza'}).first().locator('button').first().click()
   await page.waitForURL(/place=giza/)
   await shot(prefix+'list-places')
   const save=page.locator('.entry-links button[aria-pressed]').first()
   await save.click()
   assert.equal(await save.getAttribute('aria-pressed'),'true')
   await save.click()
   assert.equal(await save.getAttribute('aria-pressed'),'false')
   await click('.switch')
   await page.waitForSelector('.pin.site')
   assert.equal(await page.locator('.pin.site').count(),2)
   await shot(prefix+'selected')
   await page.goBack()
   await page.waitForSelector('.gazetteer')
   await page.goForward()
   await page.waitForSelector('.pin.site')
   await page.locator('.trail button').nth(1).click()
   await page.waitForSelector('.pin.town')
   await shot(prefix+'region')
   await go('destinations')
   await shot(prefix+'directory')
   await panel(prefix)
   await go('journeys')
   await shot(prefix+'journeys')
   await go('journeys/nubian-temples')
   await shot(prefix+'journey')
   await click('.route-lead button')
   if(await page.locator('.decision').count())await click('.decision button')
   await page.waitForSelector('.kept')
   await shot(prefix+'trip')
   await click('.jump-budget')
   await shot(prefix+'cost')
   await click('.trip-book .language')
   await shot(prefix+'ar-trip')
   await esc()
   await click('.bar .language')
   await click('[aria-label=Search]')
   await page.fill('header input','القاهرة')
   await shot(prefix+'search')
   await esc()
   console.log(prefix+'screens complete',issues)
 }
 if(!panelOnly){
   await page.setViewportSize({width:320,height:760})
   await go('explore')
   await atlas('small-map')
 }
 assert.deepEqual(issues,[])
}finally{await browser.close();await server.close()}
