// Overview artwork uses the same unsimplified national and dispute rings as Explorer.
import {readFileSync,writeFileSync} from 'node:fs'
const data=JSON.parse(readFileSync('public/maps/egypt.geojson')).features
const mercator=lat=>Math.asinh(Math.tan(lat*Math.PI/180))*180/Math.PI
const point=([x,y])=>[(x-24)*50,(mercator(32.5)-mercator(y))*50].map(v=>v.toFixed(2))
function paths(geometry) {
  const lines = geometry.type.includes('Line')
  const parts = geometry.type==='MultiPolygon' ? geometry.coordinates.flat() :
    geometry.type==='LineString' ? [geometry.coordinates] : geometry.coordinates
  return parts.map(p=>'M'+p.map(point).join('L')+(lines?'':'Z')).join('')
}
const shape=kind=>data.filter(f=>f.properties.kind===kind).map(f=>paths(f.geometry)).join('')
const egypt=shape('egypt')
const line=(kind,color,width,dash='')=>'<path d="'+shape(kind)+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" '+dash+'/>'
writeFileSync('public/maps/home.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 640">
<defs><path id="land" d="${egypt}" fill-rule="evenodd"/><clipPath id="clip"><use href="#land"/></clipPath></defs>
<use href="#land" fill="#e5dccb" stroke="#83bdb4" stroke-opacity=".2" stroke-width="12" stroke-linejoin="round"/>
<g clip-path="url(#clip)">
${line('river','#357e79',2)}
<path d="${shape('lake')}" fill="#357e79"/>
${line('dispute','#5d635e',1.3,'stroke-dasharray="4 4"')}
</g></svg>`)
