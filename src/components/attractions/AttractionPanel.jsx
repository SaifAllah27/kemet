import {Allowance} from '../../trip/Budget.jsx'
import {useTrip} from '../../trip/Trip'
import {useLocale,LanguageSwitch} from '../../i18n/Locale'
import {createContext,useContext,useEffect,useRef,useState} from 'react'
import {coordinates} from '../map/editions'
import {useMotion} from '../../animations/motion'
import {destinations,photo} from '../destinations/catalog'
import './panel.css'

const OpenSight=createContext(null)
export const useAttraction=()=>useContext(OpenSight)

export function AttractionProvider({children}){
  const {t:tr,ar,l}=useLocale()
  const trip=useTrip()
  const [site,open]=useState(null)
  const [expanded,expand]=useState(false)
  const dialog=useRef(null)
  const animation=useRef(null)
  const saved=trip.ids.includes(site?.id)
  const town=destinations.find(p=>p.id===site?.destinationId)
  const linked=town?.sights.filter(item=>item.anchorId===site?.id)??[]
  useEffect(()=>{
    if(!site)return
    const el=dialog.current
    el.showModal()
    el.scrollTop=0
    return ()=>el.close()
  },[site])
  useMotion(dialog,gsap=>{
    if(!site)return
    const mobile=matchMedia('(max-width: 700px)').matches
    const stage=dialog.current
    animation.current=gsap.timeline().from(stage,{[mobile?'yPercent':'xPercent']:!mobile&&ar?-100:100,duration:.42,ease:'power3.out'})
      .from(stage.querySelector('figure'),{clipPath:'inset(0 0 64% 0)',duration:.46,ease:'power3.out'},.08)
      .from(stage.querySelector('h2'),{clipPath:'inset(0 0 100% 0)',duration:.36},.12)
    return ()=>{animation.current=null}
  },[site])
  function close(){
    const tween=animation.current
    const finish=()=>{open(null);expand(false)}
    if(tween && tween.progress()>0) tween.eventCallback('onReverseComplete',finish).timeScale(1.7).reverse()
    else finish()
  }
  return <OpenSight.Provider value={open}>
    {children}
    <dialog ref={dialog} className="sight-dialog" aria-labelledby="sight-title"
      data-expanded={expanded} onCancel={e=>{e.preventDefault();close()}}
      onClick={e=>{if(e.target===dialog.current){const r=e.target.getBoundingClientRect()
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top)close()}}}>
      {site && <div>
        <div className="sight-bar"><LanguageSwitch/>
          <button className="sheet-size" aria-expanded={expanded} onClick={()=>expand(!expanded)}>{tr(expanded?'Reduce':'Expand')} {tr("view")}</button>
          <button onClick={close}>{tr("Close ×")}</button>
        </div>
        <figure><img src={photo(site.photo || town.cover)} alt={tr(site.alt || town.coverAlt)}/>
          <figcaption>{tr(site.caption || town.name)}</figcaption></figure>
        <div className="sight-copy">
          <small>{tr(town.region)} / {tr(town.name)} · {site.experience?l('Suggested experience','تجربة مقترحة'):l('Mapped visit','زيارة على الخريطة')}</small>
          <h2 id="sight-title">{tr(site.name)}</h2>
          <small>{site.experience?l('Area reference · ','نقطة مرجعية · '):''}{tr(coordinates(site.coordinates))}</small>
          <div className="stop-meta"><div><strong>{tr("Suggested time")}</strong>{tr(site.duration)}</div>
            <div><strong>{l('Planning estimate only','تقدير للتخطيط فقط')}</strong><Allowance site={site}/></div></div>
          <p>{tr(site.description)}</p>
          {!site.experience&&<><h3>{tr("What to do")}</h3><p>{tr(site.activity)}</p></>}
          {linked.length>0&&<div className="linked-ideas"><strong>{tr('Experiences')}</strong>
            {linked.map(item=><button key={item.id} onClick={()=>open(item)}>{tr(item.name)} {tr('↗')}</button>)}</div>}
          {site.anchorId&&<button className="back-parent" onClick={()=>open(town.sights.find(s=>s.id===site.anchorId))}>{tr(town.sights.find(s=>s.id===site.anchorId).name)} {tr('↗')}</button>}
          <h3>{tr("Before you go")}</h3><p>{tr(site.advice)}</p>
          {site.area&&!site.experience&&<p>{tr('Area marker only. Confirm the exact meeting point and access locally.')}</p>}

          <a href={site.source || town.source}>{tr(site.geoId&&site.source.includes('geonames')?'View on map':'Visitor information ↗')}</a>
        </div>
        <div className="save-stop">
          <button className="action" aria-pressed={saved} onClick={()=>trip.toggle(site.id)}>
            {saved?l('Added · Remove from My Trip','تمت الإضافة · حذف من رحلتي'):tr("Add to My Trip")}
          </button>
        </div>
      </div>}
    </dialog>
  </OpenSight.Provider>
}
