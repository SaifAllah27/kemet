import {useLocale} from '../../i18n/Locale'
import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import {photo} from './catalog'
import {useAttraction} from '../attractions/AttractionPanel'
const LocalMap=lazy(()=>import('./LocalMap'))

export default function Places({place}){
  const {t:tr}=useLocale()
  const root=useRef(null)
  const [ready,load]=useState(false)
  const open=useAttraction()
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){load(true);observer.disconnect()}
    },{rootMargin:'250px'})
    observer.observe(root.current)
    return ()=>observer.disconnect()
  },[])
  return <div className="local-grid" ref={root}>
    <div className="local-frame">
      {ready && <Suspense fallback={<p role="status">{tr("Loading map…")}</p>}><LocalMap place={place}/></Suspense>}
    </div>
    <div>{place.stops.map((site,i)=>
      <button key={site.id} className="sight-button" onClick={()=>open(site)} aria-haspopup="dialog">
        <span className="place-photo sight-image"><img loading="lazy" src={photo(site.photo+"-360")} alt=""/></span>
        <span><small>0{i+1} / {tr(site.duration)}</small><strong>{tr(site.name)}</strong>{!site.specific&&<small>{tr(site.caption)}</small>}</span>
        <span aria-hidden="true">{tr("↗")}</span>
      </button>)}</div>
  </div>
}
