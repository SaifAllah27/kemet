import { preview } from 'vite'
import { chromium } from 'playwright-core'
const server = await preview({preview:{host:'127.0.0.1',port:4200}})
const browser = await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try {
  for(let trial=1;trial<=3;trial++){
    const page = await browser.newPage({viewport:{width:1440,height:840}})
    await page.addInitScript(() => {
      const method = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function(type,...rest) {
        const start = performance.now()
        const result = method.call(this,type,...rest)
        if(type.includes('webgl') && result && !window.gl) window.gl=[start,performance.now()]
        return result
      }
      new MutationObserver(() => {
        if(!window.marker && document.querySelector('.pin.region')) window.marker=performance.now()
      }).observe(document,{subtree:true,childList:true})
    })
    for(const cache of ['cold','warm']){
      await page.goto(server.resolvedUrls.local[0]+'explore')
      await page.waitForSelector('.pin.region',{timeout:60000})
      console.log(trial,cache,await page.evaluate(()=>{
        const times=performance.getEntriesByType('resource')
        const end=match=>times.find(r=>match.test(r.name))?.responseEnd||0
        return [end(/Atlas-.*js/),...window.gl,end(/egypt.geojson/),window.marker,performance.now()].map(Math.round)
      }))
      await page.waitForTimeout(450)
    }
    await page.close()
  }
} finally { await browser.close(); await server.close() }
