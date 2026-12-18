import { preview } from 'vite'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { interests } from '../src/data/interests.js'
const server=await preview({preview:{host:'127.0.0.1',port:4220}})
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const url=server.resolvedUrls.local[0]
try {
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.setDefaultTimeout(30000)
  const captures = process.argv.includes('--capture')
  for(const width of captures ? [1440,390] : [1440,390,320,768,1024]){
    await page.setViewportSize({width,height:width>800?900:844})
    await page.emulateMedia({reducedMotion:width<800?'reduce':'no-preference'})
    await page.goto(url)
    await page.waitForSelector('.arrival img')
    await page.evaluate(()=>document.fonts.ready)
    assert.equal(await page.locator('.home section').count(),8)
    await page.waitForTimeout(width>800?1650:200)
    const perf=await page.evaluate(()=>({width:document.documentElement.scrollWidth,js:performance.getEntriesByType('resource').filter(r=>r.name.includes('.js')).map(r=>r.name.split('/').pop()),hero:Math.round(performance.getEntriesByType('resource').find(r=>r.name.endsWith('u60.webp')||r.name.endsWith('mobile.webp'))?.responseEnd)}))
    console.log(width,perf)
    assert(!perf.js.some(name=>name.startsWith('Atlas-')))
    assert(perf.width<=width)
    if(width<800)assert.equal(await page.locator('.hero-line span').first().evaluate(e=>e.style.transform),'')
    if([1440,390,320].includes(width)) await page.screenshot({path:'docs/home-hero-'+width+'.png'})
    await page.evaluate(async()=>{
      for(const el of document.querySelectorAll('.home section'))el.scrollIntoView()
      await Promise.all(Array.from(document.querySelectorAll('.home img'),img=>{img.loading='eager';return img.decode()}))
    })
    await page.waitForTimeout(900)
    if([1440,390].includes(width)){
      await page.emulateMedia({reducedMotion:'reduce'})
      await page.evaluate(()=>window.scrollTo(0,0))
      await page.waitForTimeout(700)
      // Avoid the 8192px raster wrap in headless Edge for the full desktop capture.
      if(width===1440) await page.setViewportSize({width,height:800})
      await page.screenshot({fullPage:true,path:'docs/home-full-'+width+'.png'})
      if(width===1440) await page.setViewportSize({width,height:900})
      if(width===1440)await page.emulateMedia({reducedMotion:'no-preference'})
      await page.evaluate(()=>scrollTo(0,document.querySelector('.atlas-intro').offsetTop-document.querySelector('header').offsetHeight))
      await page.waitForTimeout(900)
      await page.screenshot({path:'docs/home-atlas-'+width+'.png'})
    }
    await page.locator('.regions button').nth(1).click()
    assert.equal(await page.locator('.atlas-story .action').getAttribute('href'),'/explore?place=western-desert')
    await page.evaluate(()=>scrollTo(0,0))
    await page.locator('.chapter-controls button').last().click()
    await page.waitForSelector('.scene-location strong a:text("Hurghada")')
    await page.locator('.chapter-controls button').first().click()
    await page.waitForSelector('.scene-location strong a:text("Dahab")')
    if(process.argv.includes('--review') && width===390) break
  }
  if(!captures && !process.argv.includes('--review')){
    await page.setViewportSize({width:390,height:844})
    await page.click('.toggle')
    await page.keyboard.press('Escape')
    await page.click('.trip')
    await page.keyboard.press('Escape')
    for(const name of ['Hurghada','Alexandria','White Desert','Luxor','Cairo','Dahab']){
      await page.locator('.chapter-controls button').last().click()
      await page.waitForSelector('.scene-location strong a:text("'+name+'")')
    }
    const go=async(selector,ending)=>{
      await page.locator(selector).first().click()
      await page.waitForURL(url+ending)
      await page.waitForSelector('main h1')
      await page.goBack()
      await page.waitForSelector('.home')
    }
    await go('.arrival .action','explore')
    await go('.feature','destinations/dahab')
    await go('.journeys-intro .action','journeys')
    await go('.beyond .text-link','destinations/rosetta')
    await go('.trip-intro .action','explore')
    await go('.farewell .action','explore')
    await page.locator('.outline-map button').nth(2).click()
    await go('.atlas-story .action','explore?place=nile')
    for(const [i,theme] of interests.entries()){
      await page.locator('.interests a').nth(i).click()
      await page.waitForSelector('.place-row')
      assert.equal(await page.inputValue('.tools select'),theme.name)
      assert.equal(await page.locator('.place-row').count(),theme.matches.length)
      if(i===0)await page.waitForSelector('.pin.town')
      await page.goBack()
      await page.waitForSelector('.home')
    }
  }
  console.log('console and page errors',errors)
  assert.deepEqual(errors,[])
  console.log('Homepage checks passed')
}finally{await browser.close();await server.close()}
