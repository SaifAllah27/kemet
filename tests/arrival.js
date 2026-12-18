import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

mkdirSync('docs/final',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4279}})
const browser=await chromium.launch({channel:'msedge'})
const url=server.resolvedUrls.local[0]
try{
  for(const width of [1440,390]){
    const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.addInitScript(()=>{
      window.lab={lcp:0,shift:0}
      new PerformanceObserver(list=>{
        for(const e of list.getEntries())window.lab.lcp=Math.round(e.startTime)
      }).observe({type:'largest-contentful-paint',buffered:true})
      new PerformanceObserver(list=>{
        for(const e of list.getEntries())if(!e.hadRecentInput)window.lab.shift+=e.value
      }).observe({type:'layout-shift',buffered:true})
    })
    for(const pass of ['fresh','repeat']){
      await page.goto(url)
      await page.locator('.arrival img').last().evaluate(i=>i.decode())
      await page.evaluate(()=>document.fonts.ready)
      await page.waitForFunction(()=>window.lab.lcp>0,null,{timeout:10000})
      await page.waitForTimeout(1400)
      const result=await page.evaluate(()=>{
        const resources=performance.getEntriesByType('resource')
        const hero=resources.filter(r=>r.name===document.querySelector('.arrival img').src)
        return {...window.lab,requests:hero.length,start:Math.round(hero[0]?.startTime),map:resources.some(r=>r.name.includes('/maps/egypt.geojson')||r.name.includes('/style-'))}
      })
      console.log(width,pass,result)
      assert.equal(result.requests,1)
      assert(!result.map)
    }
    await page.locator('footer').scrollIntoViewIfNeeded()
    await page.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})))
    await page.screenshot({path:'docs/final/footer-'+width+'.png'})
    // The directory itself features Dahab. Use a Nile detail that has no Dahab pictures.
    await page.goto(url+'journeys/nubian-temples')
    await page.waitForSelector('.route-lead')
    assert(!await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/\/(mobile|u60)\.webp$/.test(r.name)&&r.initiatorType==='link')))
    assert.deepEqual(errors,[])
    await page.close()
    // Keep the full page below Headless Edge's 8192px software raster limit.
    const full=await browser.newPage({viewport:{width,height:800},deviceScaleFactor:.8,reducedMotion:'reduce'})
    await full.goto(url)
    await full.waitForSelector('.end-page')
    await full.evaluate(()=>document.fonts.ready)
    await full.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})))
    await full.screenshot({path:'docs/final/full-'+width+'.png',fullPage:true})
    await full.close()
  }
}finally{
  await browser.close()
  await server.close()
}
