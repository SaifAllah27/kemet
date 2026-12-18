// Run against the Natural Earth extracts specified in docs/MAP.md.
import { bboxClip } from '@turf/bbox-clip'
import { readFileSync, writeFileSync } from 'node:fs'

const features = []
const read = name => JSON.parse(readFileSync('node_modules/' + name + '.json')).features
const clip = [18,12,44,42]
function add(feature, kind) {
  const geometry = bboxClip(feature,clip).geometry
  if (geometry.type === 'MultiPolygon') {
    geometry.coordinates = geometry.coordinates.filter(polygon => polygon.length)
  }
  if (geometry.coordinates.length) features.push({type:'Feature',properties:{kind},geometry})
}
for (const item of read('ne_10m_admin_0_countries')) {
  add(item, item.properties.ADMIN === 'Egypt' ? 'egypt' : 'land')
}
for (const item of read('lakes')) add(item, 'lake')
for (const item of read('disputes')) {
  if (['Halayib Triangle','Bir Tawil'].includes(item.properties.NAME)) add(item,'dispute')
}
for (const item of read('ne_10m_rivers_lake_centerlines')) {
  if (/Nile|Suez Canal|Rosetta Branch|Damietta Branch|El Bahr el A/.test(item.properties.name)) add(item,'river')
}
console.log(features.reduce((counts,{properties:{kind}}) => {
  counts[kind] = (counts[kind] || 0) + 1
  return counts
},{}))
writeFileSync('public/maps/egypt.geojson',JSON.stringify({type:'FeatureCollection',features}))
