import places from '../../data/destinations.json'
import sights from '../../data/attractions.json'
import regions from '../../data/regions.json'

export const references = [
  { name: 'Cairo', coordinates: [31.24967,30.06263], geoId: 360630, context:true },
  { name: 'Alexandria', coordinates: [29.91582,31.20176], geoId: 361058, context:true },
  { name: 'Aswan', coordinates: [32.89942,24.09082], geoId: 359792, context:true },
  { name: 'Halayeb', coordinates: [36.64679,22.22273], geoId: 374290 },
  { name: 'Shalateen', coordinates: [35.59094,23.13235], geoId: 8555994 }
]
const accents = { sinai: 'sinai-copper', 'western-desert': 'desert-olive', nile:'nile-reed', 'red-sea':'red-aqua',mediterranean:'med-blue',cairo:'cairo-clay',fayoum:'fayoum-lake',delta:'delta-leaf',suez:'suez-slate' }
// Use published destination points as travel-region anchors, never synthetic centroids.
const anchors={mediterranean:'marsa-matrouh','red-sea':'marsa-alam',delta:'burullus',fayoum:'wadi-el-hitan'}
export const groups = places.filter((place,i)=>places.findIndex(p=>p.regionId===place.regionId)===i).map(place => ({
  ...regions.find(r => r.id === place.regionId),
  coordinates: (places.find(t=>t.id===anchors[place.regionId])||place).coordinates,
  accent: accents[place.regionId] || 'teal',
  tags: [...new Set(places.filter(p=>p.regionId===place.regionId).flatMap(p=>p.tags))],
  kind: 'Region'
}))
export const towns = places.map(place => ({ ...place, kind: 'Destination' }))
export const sites = sights.map(site => {
  const parent = places.find(p => p.id === site.destinationId)
  return { ...site, kind: site.experience?'Experience':'Attraction', regionId: parent.regionId, tags: parent.tags }
})
export const catalog = [...groups, ...towns, ...sites]
