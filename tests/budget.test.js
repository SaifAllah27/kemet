import test from 'node:test'
import assert from 'node:assert/strict'
import {budget,normalize,visitCost,defaults} from '../src/trip/budget.js'
test('empty even with transport',()=>assert.equal(budget({transport:true}).total,0))
test('single and accommodation',()=>{
 const ids=['amun']
 assert.equal(budget({ids}).total,1050)
 assert.equal(budget({ids,days:1}).total,200)
 assert.equal(budget({ids,stay:'none'}).total,200)
 assert.equal(budget({ids,stay:'comfort'}).total,1800)
})
test('shared, individual, odd room occupancy and removal',()=>{
 const trip={ids:['blue-hole','wadi-qnai'],people:3,days:3,transport:true}
 const result=budget(trip)
 assert.equal(result.total,350*3+1400+850*4+1500)
 assert.equal(result.each,result.total/3)
 assert.equal(budget({...trip,ids:['blue-hole']}).total,result.total-1400)
})
test('missing differs from free',()=>{
 assert.equal(visitCost({amount:0,unit:'person'},3),0)
 assert.equal(budget({ids:['lake-siwa'],days:1}).total,null)
 const partial=budget({ids:['lake-siwa','amun'],days:1})
 assert.equal(partial.missing,1)
 assert.equal(partial.total,200)
})
test('invalid storage and stale selections',()=>{
 assert.deepEqual(normalize(null),defaults)
 assert.deepEqual(normalize({ids:['amun','amun',null,'old'],people:-2,days:1.1,stay:'constructor',transport:1}),{...defaults,ids:['amun']})
})

import ar from '../src/i18n/ar.json' with {type:'json'}
import sights from '../src/data/attractions.json' with {type:'json'}
import places from '../src/data/destinations.json' with {type:'json'}
import guides from '../src/data/guides.json' with {type:'json'}
import regions from '../src/data/regions.json' with {type:'json'}
import packages from '../src/data/packages.json' with {type:'json'}
import {editions} from '../src/components/map/editions.js'
import {interests} from '../src/data/interests.js'

test('Arabic content coverage for local records',()=>{
  for(const item of [...sights,...places,...regions,...interests,...Object.values(guides),...Object.values(editions)]){
    const strings=['name','description','activity','duration','advice','alt','caption','coverAlt','headline','story','title','category','copy'].map(k=>item[k])
    for(const value of [...strings,...(item.activities||[]).flat(),...(item.notes||[]).flat(),...(item.tags||[])])
      if(value)assert.match(ar[value]||'',/[؀-ۿ]/,value)
  }
})
test('bilingual packages resolve to known sites and supported preferences',()=>{
  for(const item of packages){
    const plan=normalize({...item,ids:item.attractionIds})
    assert.deepEqual(plan.ids,item.attractionIds)
    assert.equal(plan.days,item.days)
    assert.equal(plan.stay,item.stay)
    assert.match(item.nameAr,/[؀-ۿ]/)
    assert.match(item.descriptionAr,/[؀-ۿ]/)
    assert(budget(plan).total>0)
  }
})
