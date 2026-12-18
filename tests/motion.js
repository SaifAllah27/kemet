import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const server=await preview({preview:{host:'127.0.0.1',port:4292}})
const browser=await chromium.launch({channel:'msedge'})
const folder='docs/studio/'
mkdirSync(folder,{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const url=server.resolvedUrls.local[0]
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const wait=n=>p.waitForTimeout(n)
 const shot=name=>p.screenshot({path:folder+name+'.png'})
 await p.goto(url)
 await p.waitForSelector('.panorama')
 await p.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})))
 const record=process.argv.includes('--record')
 const cdp=await p.context().newCDPSession(p)
 const frames=[]
 if(record){
   cdp.on('Page.screencastFrame',e=>{
     cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})
     if(!frames.length||e.metadata.timestamp-frames.at(-1)[0]>.075)frames.push([e.metadata.timestamp,e.data])
   })
   await cdp.send('Page.startScreencast',{format:'jpeg',quality:76,maxWidth:960,maxHeight:600})
 }
 await p.reload()
 await p.waitForSelector('.panorama')
 await wait(2000)
 await shot('home')
 const next=p.locator('.chapter-controls button').last()
 await next.click()
 await p.waitForSelector('.scene-location a:text("Hurghada")')
 await wait(1500)
 const scroll=(selector,fraction=0)=>p.evaluate(async ([s,f])=>{
    const element=document.querySelector(s)
    const start=scrollY,delta=element.getBoundingClientRect().top+(element.offsetHeight-innerHeight)*f
    const from=performance.now()
    await new Promise(done=>requestAnimationFrame(function tick(now){
      const t=Math.min(1,(now-from)/1400)
      window.scrollTo(0,start+delta*(1-Math.cos(Math.PI*t))/2)
      if(t>=1)done()
      else requestAnimationFrame(tick)
    }))
 },[selector,fraction])
 await scroll('.atlas-intro')
 await wait(700)
 await scroll('.features')
 await wait(300)
 await scroll('.features',.34)
 await wait(300)
 await shot('strip')
 await scroll('.features',1)
 await wait(350)
 const onScreen=()=>p.locator('.feature').last().evaluate(el=>{const b=el.getBoundingClientRect();return b.right<=innerWidth+3&&b.left>=-3})
 assert(await onScreen(),'last guide offscreen')
 if(record){
   await cdp.send('Page.stopScreencast')
   console.log('frames',frames.length)
   // Mux captured browser frames as animated WebP. No synthetic frames.
   const sharp=(await import('node:module')).createRequire(import.meta.url)('../node_modules/.tools/node_modules/sharp')
   const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
   const u24=n=>u32(n).subarray(0,3)
   const chunk=(id,data)=>Buffer.concat([Buffer.from(id),u32(data.length),data,Buffer.alloc(data.length%2)])
   const parts=[Buffer.from('WEBP'),chunk('VP8X',Buffer.concat([u32(2),u24(719),u24(449)])),chunk('ANIM',Buffer.alloc(6))]
   for(const [i,[time,data]] of frames.entries()){
     const compressed=await sharp(Buffer.from(data,'base64')).resize(720,450).webp({quality:64}).toBuffer()
     const delay=i+1<frames.length?Math.round((frames[i+1][0]-time)*1000):900
     parts.push(chunk('ANMF',Buffer.concat([Buffer.alloc(6),u24(719),u24(449),u24(delay),Buffer.from([2]),compressed.subarray(12)])))
   }
   const file=Buffer.concat(parts)
   writeFileSync(folder+'motion.webp',Buffer.concat([Buffer.from('RIFF'),u32(file.length),file]))
 }
 await p.evaluate(()=>scrollTo(0,0))
 await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('.chapter-controls button:last-child').click()})
 await p.waitForSelector('.scene-location a:text("Cairo")')
 await p.click('.bar .language')
 await p.evaluate(()=>document.fonts.ready)
 await wait(550)
 await scroll('.features',1)
 await wait(500)
 console.log(await p.locator('.feature').last().evaluate(el=>[el.getBoundingClientRect().toJSON(),el.parentElement.style.transform,document.dir,scrollY]))
 assert(await onScreen(),'RTL last guide offscreen')
 await p.setViewportSize({width:390,height:844})
 await p.waitForSelector('.panorama',{state:'detached'})
 await p.evaluate(()=>scrollTo(0,0))
 await wait(500)
 await shot('mobile')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.setViewportSize({width:1280,height:800})
 await wait(300)
 assert.equal(await p.locator('.panorama').count(),0)
 await p.click('.bar .language')
 await p.goto(url+'destinations/tunis-village')
 await p.waitForSelector('.guide')
 await shot('destination')
 await p.locator('.sight-button').first().scrollIntoViewIfNeeded()
 await p.waitForSelector('.local-pin')
 await wait(1600)
 await p.locator('.sight-button').first().click()
 await p.waitForSelector('.sight-dialog[open] img')
 await shot('attraction')
 await p.keyboard.press('Escape')
 await p.goto(url+'explore')
 await p.waitForSelector('.pin.region',{timeout:60000})
 await wait(1500)
 await shot('atlas')
 assert.deepEqual(errors,[])
 console.log('motion checks passed')
}finally{await browser.close();await server.close()}
