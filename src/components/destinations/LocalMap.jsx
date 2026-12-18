import {useMapLanguage} from '../map/useMapLanguage'
import {useLocale} from '../../i18n/Locale'
import {useEffect,useRef,useState} from 'react'
import {Map,Marker,NavigationControl,ScaleControl} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import {style} from '../map/style'
import {useAttraction} from '../attractions/AttractionPanel'

export default function LocalMap({place}){
  const {t:tr}=useLocale()
  const element=useRef(null)
  const [failed,fail]=useState(false)
  const open=useAttraction()
  useEffect(()=>{
    let map
    try{
      map=new Map({container:element.current,style,center:place.coordinates,zoom:8.6,minZoom:6,maxZoom:9,
        maxBounds:[[18,12],[44,42]],renderWorldCopies:false,dragRotate:false,touchPitch:false,
        maxPitch:0,cooperativeGestures:true,pixelRatio:Math.min(devicePixelRatio,1.5),attributionControl:false})
    }catch{fail(true);return}
    map.touchZoomRotate.disableRotation()
    map.addControl(new NavigationControl({showCompass:false}))
    map.addControl(new ScaleControl({maxWidth:65}),'top-left')
    const unavailable=()=>fail(true)
    map.on('error',unavailable)
    map.on('webglcontextlost',unavailable)
    const markers=place.stops.map((site,index)=>{
      const button=document.createElement('button')
      button.className='local-pin'
      button.textContent=index+1
      button.setAttribute('aria-label',site.name)
      button.onclick=()=>{
        map.easeTo({center:site.coordinates,zoom:9,duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:550})
        open(site)
      }
      return new Marker({element:button}).setLngLat(site.coordinates).addTo(map)
    })
    // Keep the pin tip at the real coordinate and stagger close button centers.
    function layout(){
      const points=place.stops.map(site=>map.project(site.coordinates))
      markers.forEach((marker,i)=>{
        const near=points.some((p,j)=>j!==i && p.dist(points[i])<58)
        const dy=near?(i%2?30:-30):0
        const node=marker.getElement()
        node.style.setProperty('--stem',dy+'px')
        marker.setOffset([0,dy])
      })
    }
    const points=place.stops.map(site=>site.coordinates)
    const xs=points.map(c=>c[0]),ys=points.map(c=>c[1])
    function frame(){map.fitBounds([[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]],
      {maxZoom:9,padding:Math.min(66,element.current.clientWidth/5),duration:0})}
    frame()
    layout()
    map.on('zoomend',layout)
    let width=element.current.clientWidth
    const observer=new ResizeObserver(()=>{
      map.resize()
      if(element.current.clientWidth!==width){
        width=element.current.clientWidth
        frame()
      }
    })
    observer.observe(element.current)
    return ()=>{
      observer.disconnect()
      markers.forEach(m=>m.remove())
      map.remove()
    }
  },[place,open])
  useMapLanguage(element,tr)
  useEffect(()=>{
    element.current.querySelectorAll('.local-pin').forEach((pin,i)=>pin.setAttribute('aria-label',tr(place.stops[i].name)))
  },[tr,place])
  return <div className="local-view">
    <div ref={element} className="local-canvas" hidden={failed}/>
    {failed && <p role="status">{tr("Map unavailable. Choose a place from the list.")}</p>}
    <small>{place.id==='wadi-el-hitan'&&<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap · </a>}<a href="https://www.naturalearthdata.com/">{tr("Natural Earth")}</a> · <a href="https://www.geonames.org/">{tr("GeoNames")}</a> · <a href="https://creativecommons.org/licenses/by/4.0/">{tr("CC BY 4.0")}</a></small>
  </div>
}
