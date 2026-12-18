import {useLocale} from '../../i18n/Locale'
import {useState,useRef} from 'react'
import { Link } from 'react-router-dom'
import { groups,references } from '../map/catalog'
import { editions } from '../map/editions'
import { Action } from '../ui/Controls'
import { useMotion } from '../../animations/motion'

const merc = angle => Math.asinh(Math.tan(angle*Math.PI/180))*180/Math.PI
function position([lon,lat]){
  return {left:(lon-24)*50/6.8+'%',top:(merc(32.5)-merc(lat))*50/6.4+'%'}
}

export default function HomeAtlas(){
  const {t:tr}=useLocale()
  const [active,select] = useState(groups[0])
  const root=useRef(null)
  useMotion(root, gsap=>{
    const tl=gsap.timeline({scrollTrigger:{trigger:root.current,start:'top bottom',end:'center center',scrub:.5}})
    const landscape=root.current.previousElementSibling?.querySelector('.scenery')
    if(landscape)tl.to(landscape,{borderRadius:'0 0 50% 50%',duration:.78,ease:'power1.inOut'},0)
    tl.from('.traces',{yPercent:-35,scaleY:1.6,duration:1.4,ease:'none'},0)
      .from('.traces path',{strokeDashoffset:1,stagger:.035,duration:1,ease:'none'},0)
      .fromTo('.map-paper',{scale:1.32,clipPath:'circle(5% at 55% 22%)'},{scale:1,clipPath:'circle(100% at 55% 22%)',duration:1.22},.12)
      .from('.atlas-story h2',{clipPath:'inset(0 0 70% 0)',duration:.65},.18)
      .from('.ink',{opacity:0,duration:.68},.62)
      .from('.outline-map button',{scale:.4,opacity:.35,stagger:.04,duration:.48},.75)
  },[])
  return <section className="atlas-intro" ref={root}>
    <svg className="traces" aria-hidden="true" viewBox="0 0 1400 440" preserveAspectRatio="none">
      {Array.from({length:14},(_,i)=><path key={i} pathLength="1" strokeDasharray="1" d={'M-30 '+(30+i*12)+' Q250 '+(300+i*5)+' 605 '+(90+i*13)+' T1450 '+(175+i*14)}/>)}
    </svg>
    <div className="wrap atlas-layout">
      <div className="atlas-story">
        <small>{tr("Egypt by region")}</small>
        <h2>{tr("One country.")}<br/>{tr("Endless discoveries.")}</h2>
        <div className="regions">{groups.map(g=><button key={g.id} aria-pressed={active===g} onClick={()=>select(g)}>{tr(editions[g.id].title)}</button>)}</div>
        <p aria-live="polite">{tr(editions[active.id].copy)}</p>
        <Action to={'/explore?place='+active.id}>{tr("Explore")} {tr(editions[active.id].title)}</Action>
        <Link className="text-link" to="/explore">{tr("View all of Egypt")}</Link>
      </div>
      <div className="outline-map national">
        <div className="map-paper">
          <img loading="lazy" src="/maps/home.svg" alt={tr("Egypt, the Nile and Sinai Peninsula")}/>
          <div className="ink"><img loading="lazy" src="/maps/relief.webp" alt="" style={{
            ...position([12,42]),width:37*50/6.8+'%',height:(merc(42)-merc(12))*50/6.4+'%'
          }}/></div>
        </div>
        {groups.map(g=><button aria-label={tr(editions[g.id].title)} style={position(g.coordinates)} key={g.id} aria-pressed={active===g} onClick={()=>select(g)}><span>{tr(editions[g.id].title)}</span></button>)}
        {references.filter(p=>!p.context).map(p=><span key={p.geoId} style={position(p.coordinates)}>{tr(p.name)}</span>)}
      </div>
      <details className="home-info"><summary>{tr("Natural Earth · GeoNames · Map info")}</summary>
        {tr("Egypt administers the Halayeb Triangle, which Sudan also claims. The dashed line marks the dispute. Shalateen lies north of the triangle. Regional points mark sample towns. Access is unconfirmed.")}
        <a href="https://www.naturalearthdata.com/">{tr("Natural Earth")}</a> · <a href="https://www.geonames.org/">{tr("GeoNames")}</a> · <a href="https://creativecommons.org/licenses/by/4.0/">{tr("CC BY 4.0")}</a>
      </details>
    </div>
  </section>
}
