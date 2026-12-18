import { preview } from 'vite'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const server = await preview({preview:{host:'127.0.0.1',port:4190}})
const url = server.resolvedUrls.local[0] + 'explore'
const browser = await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try {
  const page = await browser.newPage({hasTouch:true})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', msg => {if (msg.type()==='error') errors.push(msg.text())})
  page.setDefaultTimeout(45000)
  const client = await page.context().newCDPSession(page)
  const touch = (type, points) => client.send('Input.dispatchTouchEvent',{type,touchPoints:points})
  for (const width of [1440,1024,768,390,320]) {
    await page.setViewportSize({width,height:840})
    await page.emulateMedia({reducedMotion:width === 1440 ? 'no-preference':'reduce'})
    await page.goto(url)
    await page.waitForSelector('.pin.region')
    console.log('marker visible ms', Math.round(await page.evaluate(() => performance.now())))
    await page.waitForTimeout(550)
    console.log(width, await page.evaluate(() => ({
      resources: performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.encodedBodySize,0),
      elapsed: Math.round(performance.now()), overflow:document.documentElement.scrollWidth-innerWidth
    })))
    await page.waitForFunction(() => performance.getEntriesByType('resource').some(r => r.name.includes('relief.webp')))
    await page.waitForTimeout(450)
    await page.screenshot({path:'docs/map-'+width+'.png'})
    await page.locator('.pin.region').first().focus()
    assert(await page.locator('.pin.region:focus').count())
    assert(await page.locator('.pin.label').filter({hasText:'Halayeb'}).count())
    assert(await page.locator('.pin.label').filter({hasText:'Shalateen'}).count())
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (width===390) {
      const mark = page.locator('.pin.region').first()
      const initial = await mark.boundingBox()
      await touch('touchStart',[{x:145,y:295}])
      for (const x of [156,166,176,186,196]) await touch('touchMove',[{x,y:295}])
      await touch('touchEnd',[])
      await page.waitForTimeout(500)
      assert((await mark.boundingBox()).x > initial.x + 10)
      await page.click('.reset')
      await page.waitForTimeout(400)
      assert(Math.abs((await mark.boundingBox()).x-initial.x) < 3)
      await page.click('.maplibregl-ctrl-zoom-in')
      await page.waitForTimeout(800)
      assert(Math.abs((await mark.boundingBox()).x-initial.x) > 10)
      await page.click('.reset')
      console.log('touch pan, reset and zoom passed')
    }
    if (width===1440) await page.evaluate(() => {
      const start = performance.now()
      window.framesSeen = []
      function sample(now) {
        window.framesSeen.push(now)
        if (now - start < 1200) requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    })
    await page.locator('.pin.region').filter({hasText:'Sinai'}).tap()
    await page.waitForTimeout(width===1440?1250:450)
    if (width===1440) console.log('desktop frame sample',await page.evaluate(() => {
      const times = window.framesSeen
      return [times.length, Math.round(times.at(-1)-times[0])]
    }))
    if (width===1440) await page.waitForTimeout(850)
    if ([1440,390].includes(width)) await page.screenshot({path:'docs/map-region-'+width+'.png'})
    await page.locator('.pin.town').filter({hasText:'Dahab'}).tap()
    await page.waitForTimeout(width===1440?1250:450)
    await page.locator('.preview img').evaluate(img => img.decode())
    if (width===1440) await page.waitForTimeout(850)
    if ([1440,390].includes(width)) await page.screenshot({path:'docs/map-destination-'+width+'.png'})
    await page.locator('.pin.site').filter({hasText:'Blue Hole'}).tap()
    await page.waitForSelector('.preview h2:text("Blue Hole")')
    if (width===1440) {
      await page.click('.preview .search-sight')
      await page.waitForSelector('.sight-dialog[open] h2:text("Blue Hole")')
      await page.keyboard.press('Escape')
      await page.waitForSelector('.sight-dialog[open]',{state:'detached'})
    }
    if (width===390) {
      await page.waitForTimeout(550)
      await page.screenshot({path:'docs/map-detail.png'})
      await page.tap('.handle')
      await page.tap('.handle')
    }
    await page.click('.preview a')
    await page.waitForURL('**/destinations/dahab')
    await page.locator('.maplibregl-canvas').waitFor({state:'detached'})
    await page.goBack()
    await page.waitForSelector('.pin.site')
    await page.click('.reset')
    await page.waitForSelector('.pin.region')
    await page.selectOption('.tools select','Heritage')
    await page.waitForFunction(()=>document.querySelectorAll('.pin.region').length===1)
    await page.fill('.tools input','Karnak')
    await page.locator('.place-row').press('Enter')
    await page.waitForSelector('.preview h2:text("Karnak")')
    await page.locator('.preview img').evaluate(img => img.decode())
    await page.click('.credits')
    await page.waitForSelector('#map-info')
    await page.keyboard.press('Escape')
    await page.click('.switch')
    await page.locator('.maplibregl-canvas').waitFor({state:'detached'})
    console.log(width,'interactions passed',errors)
  }
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type,...args) {
      return type.startsWith('webgl') ? null : original.call(this,type,...args)
    }
  })
  await page.goto(url)
  await page.waitForSelector('text=Map unavailable')
  for(const place of ['Western Desert','Siwa'])await page.locator('.gazetteer article').filter({has:page.getByRole('heading',{name:place,exact:true})}).locator('button').first().click()
  await page.waitForSelector('.preview h2:text("Siwa")')
  console.log('fallback passed')
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
  await server.close()
}
