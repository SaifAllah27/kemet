import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { booleanPointInPolygon as contains } from '@turf/boolean-point-in-polygon'

const read = path => JSON.parse(readFileSync(path))
const layers = read('public/maps/egypt.geojson').features
const [egypt] = layers.filter(f => f.properties.kind === 'egypt')
const disputes = layers.filter(f => f.properties.kind === 'dispute')
const places = read('src/data/destinations.json')
const sites = read('src/data/attractions.json')

test('clipped layers have no empty parts', () => {
  function check(coords) {
    assert(coords.length > 0)
    if (typeof coords[0] === 'number') {
      assert(coords.every(Number.isFinite))
    } else coords.forEach(check)
  }
  layers.forEach(f => check(f.geometry.coordinates))
})

test('country, coasts and islands', () => {
  assert.equal(egypt.geometry.type,'MultiPolygon')
  assert(egypt.geometry.coordinates.length > 1)
  for (const polygon of egypt.geometry.coordinates)
    for (const ring of polygon) assert.deepEqual(ring[0], ring.at(-1))
  // Small islands, lagoon and shoreline points outside the generalized land polygon.
  const coastal=new Set(['taba','burullus','blue-hole','sharm-el-sheikh-2','taba-1','taba-2','hurghada-1','marsa-alam-1','burullus-1','suez-city-1'])
  for (const place of [...places,...sites]) {
    if(place.experience){
      const parent=(place.anchorId?sites:places).find(p=>p.id===(place.anchorId||place.destinationId))
      assert(!parent.experience && (!place.anchorId || parent.destinationId===place.destinationId))
      assert.deepEqual(place.coordinates,parent.coordinates,place.name)
    } else assert.equal(contains(place.coordinates,egypt),!coastal.has(place.id),place.name)
    assert(Number.isInteger(place.geoId)||place.source==='https://www.openstreetmap.org/node/927749497'||/^https:\/\/(en|de)\.wiki(pedia|voyage)\.org\/wiki\//.test(place.source),place.id)
    const [lon,lat]=place.coordinates
    assert(lon>24&&lon<37&&lat>22&&lat<32)
  }
})
test('Halayeb within disputed area, Shalateen north of it', () => {
  assert.equal(disputes.length,2)
  for (const [point,disputed] of [[[36.64679,22.22273],true],[[35.59094,23.13235],false]]) {
    assert(contains(point,egypt))
    assert.equal(disputes.some(f => contains(point,f)),disputed)
  }
})
test('each site within its reviewed destination radius', () => {
  for (const place of places) {
    const [x,y] = place.coordinates
    const entries = sites.filter(s => s.destinationId === place.id)
    assert(entries.length >= 2)
    for(const site of entries){
      const [u,v] = site.coordinates
      const radius=(site.anchorId||site.id)==='sharm-el-sheikh-2'?22:place.id==='burullus'?19:15
      assert(Math.hypot((x-u)*Math.cos(y*Math.PI/180),y-v)*111.32 < radius,site.name)
      assert(site.activity && site.duration && site.advice && site.source.startsWith('https://'))
      assert(readFileSync('public/images/'+site.photo+'.webp').length > 0)
    }
  }
})

test('all regions have guides, map editions, photos and journeys',async()=>{
 const {editions}=await import('../src/components/map/editions.js')
 const guides=read('src/data/guides.json')
 const credits=read('src/data/photoCredits.json')
 const trips=read('src/data/packages.json')
 assert.equal(places.length,41)
 assert.equal(new Set([...places,...sites,...read('src/data/regions.json')].map(p=>p.id)).size,places.length+sites.length+9)
 assert(sites.length>=150 && trips.length>=12)
 for(const region of read('src/data/regions.json')){
   assert(editions[region.id])
   assert(trips.some(j=>j.attractionIds.some(id=>places.find(t=>t.id===sites.find(s=>s.id===id).destinationId).regionId===region.id)))
 }
 for(const p of places){
   const g=guides[p.id]
   for(const file of [g.hero,g.cover]){
     assert(readFileSync('public/images/'+file+'.webp').length)
     if(/^(atlas|field)\//.test(file))assert(credits.some(c=>c.asset===file&&c.author&&c.license&&c.url.startsWith('https://commons.wikimedia.org/')))
   }
   const stops=sites.filter(s=>s.destinationId===p.id&&!s.experience)
   assert.equal(new Set(stops.map(s=>s.coordinates.join())).size,stops.length)
   assert(stops.length>=2)
 }
})

test('distinct destination heroes, image derivatives and credit records',()=>{
 const byTown=read('src/data/guides.json')
 const guides=Object.values(byTown)
 const image=name=>readFileSync('public/images/'+name+'.webp')
 assert.equal(new Set(guides.map(g=>createHash('sha256').update(image(g.hero)).digest('hex'))).size,places.length)
 for(const g of guides)assert(image(g.hero+'-820').length)
 for(const a of sites)assert(image(a.photo+'-360').length && a.caption && a.alt,a.id)
 const credits=read('src/data/photoCredits.json')
 for(const c of credits.filter(c=>c.asset?.startsWith('field/'))){
   assert(c.author && c.license && c.url.startsWith('https://commons.wikimedia.org/'))
   assert(image(c.asset).length)
 }
 const physical=sites.filter(s=>!s.experience)
 assert.equal(physical.length,82)
 assert.equal(sites.length-physical.length,76)
 assert(physical.filter(s=>s.specific).length>=71)
 assert.equal(new Set(physical.map(s=>s.photo)).size,physical.length)
 for(const site of physical)assert.notEqual(site.photo,byTown[site.destinationId].hero)
 assert.equal(new Set(read('src/data/packages.json').map(j=>j.image)).size,12)
 for(const site of physical.filter(s=>!s.specific))assert.match(site.caption,/^Regional view · /,site.id)
 assert.equal(new Set(credits.map(c=>c.title)).size,credits.length)
})
