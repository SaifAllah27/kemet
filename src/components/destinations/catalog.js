import {matchesName} from '../../i18n/translate'
import { towns, sites } from '../map/catalog'
import regions from '../../data/regions.json'
import guides from '../../data/guides.json'
import { interests } from '../../data/interests'

export const destinations = towns.map(town => ({
  ...town, ...guides[town.id],
  region:regions.find(r=>r.id===town.regionId).name,
  sights:sites.filter(s=>s.destinationId===town.id),
  stops:sites.filter(s=>s.destinationId===town.id&&!s.experience),
  themes:interests.filter(t=>t.matches.includes(town.id))
}))

export const regionOptions = regions.filter(r=>towns.some(t=>t.regionId===r.id))
export const photo = key => '/images/'+key+'.webp'
export function matchesPlace(place, query) {
  return [place.name,place.region,...place.sights.map(s=>s.name)]
    .some(text=>matchesName(text,query))
}
