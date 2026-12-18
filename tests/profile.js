import {preview} from 'vite'
import {chromium} from 'playwright-core'
const server=await preview({preview:{host:'127.0.0.1',port:4291}})
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 for(let i=0;i<2;i++){
  const p=await browser.newPage({viewport:{width:1280,height:800}})
  await p.addInitScript(()=>{
    window.tasks=[]
    new PerformanceObserver(list=>tasks.push(...list.getEntries().map(t=>Math.round(t.duration)))).observe({type:'longtask'})
  })
  for(const run of ['fresh','repeat']){
   await p.goto(server.resolvedUrls.local[0]+'explore')
   await p.waitForSelector('.pin.region',{timeout:60000})
   const start=await p.evaluate(()=>Math.round(performance.now()))
   await p.waitForTimeout(1100)
   const stats={i,run,start}
   for(const [name,selector,result] of [['region','.pin.region','.pin.town'],['town','.pin.town','.pin.site'],['reset','.reset','.pin.region']]){
    stats[name]=await p.evaluate(async ([selector,result])=>{
      const t=performance.now(),frames=[]
      let response
      document.querySelector(selector).click()
      await new Promise(resolve=>requestAnimationFrame(function sample(now){
        if(document.querySelector(result))response??=Math.round(performance.now()-t)
        frames.push(now)
        if(now-t<1200)requestAnimationFrame(sample)
        else resolve()
      }))
      return [response,frames.length,Math.round(Math.max(...frames.slice(1).map((n,i)=>n-frames[i])))]
    },[selector,result])
   }
   stats.block=await p.evaluate(()=>tasks.reduce((s,t)=>s+t-50,0))
   console.log(JSON.stringify(stats))
  }
  await p.close()
 }
}finally{await browser.close();await server.close()}
