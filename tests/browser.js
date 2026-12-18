import { preview } from 'vite'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const server = await preview({ preview: { host: '127.0.0.1', port: 4181 } })
let browser
try {
  browser = await chromium.launch({ channel: 'msedge' })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  page.setDefaultTimeout(30000)
  const url = server.resolvedUrls.local[0]
  for (const width of [1440,1024,768,390,320]) {
    await page.setViewportSize({ width, height: 820 })
    await page.emulateMedia({ reducedMotion: width < 800 ? 'reduce' : 'no-preference' })
    for (const route of ['', 'explore','destinations','destinations/dahab','journeys','journeys/unknown','unknown']) {
      assert.equal((await page.goto(url + route)).status(), 200)
      await page.locator('h1').waitFor().catch(error=>{console.error(width,route,errors);throw error})
      await page.evaluate(() => document.fonts.ready)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), width + ' ' + route)
      if (width < 800) assert.equal(await page.locator('h1').evaluate(el => el.style.transform), '')
      if (route.includes('unknown')) assert.equal(await page.locator('h1').innerText(), 'Page not found')
    }
    if (width < 800) {
      await page.click('.toggle')
      await page.keyboard.press('Escape')
      assert(await page.locator('.toggle:focus').count())
      await page.click('.toggle')
    }
    await page.click('nav a[href="/explore"]')
    await page.waitForURL(url + 'explore')
    await page.goBack()
    await page.waitForURL(url + 'unknown')
    await page.click('[aria-label="Search"]')
    await page.locator('input:focus').waitFor()
    await page.fill('input','Siw')
    await page.click('dialog a')
    await page.waitForURL(url + 'destinations/siwa')
    await page.click('.trip')
    await page.keyboard.press('Escape')
    await page.locator('dialog.trip-book').waitFor({state:'hidden'})
    assert.equal(await page.locator('dialog[open]').count(),0)
    assert(await page.locator('.trip:focus').count())
    console.log(width, 'passed')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
