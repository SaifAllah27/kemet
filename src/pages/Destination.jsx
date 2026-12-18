import {useAttraction} from '../components/attractions/AttractionPanel'
import {useTrip} from '../trip/Trip'
import {useLocale} from '../i18n/Locale'
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { destinations, photo } from '../components/destinations/catalog'
import { coordinates } from '../components/map/editions'
import { useMotion } from '../animations/motion'
import Page from './Page'
import Places from '../components/destinations/Places'
import '../styles/places.css'

export default function Destination(){
  const {slug}=useParams()
  const place=destinations.find(p=>p.slug===slug)
  return place ? <Guide key={slug} place={place}/> : <Page kind="missing"/>
}

function Guide({place:p}){
  const trip=useTrip()
  const open=useAttraction()
  const {t:tr}=useLocale()
  const root=useRef(null)
  useEffect(()=>{document.title=tr(p.name)+' | KEMET'},[p.name,tr])
  useMotion(root,gsap=>{
    gsap.timeline({defaults:{ease:'power3.out'}})
      .fromTo('.guide-cover img',{scale:1.18,clipPath:'inset(12% 30% 12% 30%)'},{scale:1,clipPath:'inset(0% 0% 0% 0%)',duration:1.35,ease:'expo.inOut'})
      .from('.guide-cover h1 span',{yPercent:105,duration:.95},.38)
      .from('.guide-cover small',{clipPath:'inset(0 100% 0 0)',duration:.65},.32)
    gsap.to('.guide-cover picture',{yPercent:14,ease:'none',scrollTrigger:{trigger:root.current.querySelector('.guide-cover'),start:'top top',end:'bottom top',scrub:true}})
    const image=root.current.querySelector('.story-photo')
    gsap.from(image,{clipPath:'inset(0 20% 12% 0)',ease:'none',scrollTrigger:{trigger:image,start:'top 93%',end:'center 55%',scrub:.45}})
    root.current.querySelectorAll('.sight-image').forEach(el=>{
      gsap.from(el,{clipPath:'inset(0 0 0 38%)',duration:.75,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 95%',once:true}})
    })
  },[])
  return <article ref={root} className="guide" style={{'--local':'var(--'+p.accent+')'}}>
    <div className="guide-cover">
      <picture><img srcSet={photo(p.hero+"-820")+" 820w, "+photo(p.hero)+" 1600w"} sizes="100vw" src={photo(p.hero)} alt={tr(p.alt)} fetchPriority="high"/></picture>
      <div className="wrap">
        <Link to="/destinations">{tr("← All destinations")}</Link>
        <div className="place-kicker">{tr(p.region)}</div>
        <h1><span>{tr(p.name)}</span></h1>
        <small>{tr(coordinates(p.coordinates))}</small>
      </div>
    </div>
    <section className="wrap guide-story">
      <div><div className="place-kicker">{tr("A sense of place")}</div><h2>{tr(p.headline || p.name)}</h2>
        <p>{tr(p.description)}</p><p>{tr(p.story)}</p>
        <a className="place-link" href="#local">{tr("Explore the map ↓")}</a>
      </div>
      <div className="place-photo story-photo">{p.cover===p.hero?<div className="guide-index">
        <small>{tr(p.region)} · {tr(coordinates(p.coordinates))}</small>
        {p.stops.map((s,i)=><button key={s.id} onClick={()=>open(s)}>0{i+1} / {tr(s.name)} {tr('↗')}</button>)}
      </div>:<img src={photo(p.cover)} alt={tr(p.coverAlt)} loading="lazy"/>}</div>
    </section>
    <section className="guide-discover" id="local"><div className="wrap">
      <div className="place-kicker">{tr("Around")} {tr(p.name)}</div>
      <h2>{tr("Places to explore")}</h2>
      <p className="local-caption">{tr("Select a number or a place below. This map shows approximate positions, not routes or entrances.")}</p>
      <Places place={p}/>
      <Link className="place-link" to={'/explore?place='+p.id}>{tr("Open in Explorer ↗")}</Link>
    </div></section>
    <section className="wrap field-notes">
      <div><div className="place-kicker">{tr("Experiences")}</div>
        <h2>{tr("Time in")} {tr(p.name)}</h2>
        {p.activities?.map(([name,copy])=>{
          const site=p.sights.find(item=>item.experience && item.name===name)
          return <div className="activity" key={name}><h3>{tr(name)}</h3><p>{tr(copy)}</p>
            {site&&<button className="place-link" onClick={()=>open(site)}>{tr("Attraction details ↗")}</button>}
          </div>
        })}
      </div>
      <aside>
        <h3>{tr("Know before you go")}</h3>
        {p.notes?.map(([label,copy])=><div key={label}><strong>{tr(label)}</strong><p>{tr(copy)}</p></div>)}
        {p.source && <a className="place-link" href={p.source}>{tr(p.source.includes('wikipedia')?'Explore the background ↗':'Official destination guide ↗')}</a>}
      </aside>
    </section>
    <section className="guide-trip"><div className="wrap">
      <h2>{tr("Plan your journey")}</h2>
      <p>{tr("Compare the places around")} {tr(p.name)} {tr("before choosing your next stop.")}</p>
      <Link className="place-link" to={'/explore?place='+p.id}>{tr("Map your visit ↗")}</Link>
      <button className="place-link" onClick={()=>trip.open()}>{tr("Open My Trip")}</button>
    </div></section>
    <section className="wrap related">
      <div className="place-kicker">{tr("Elsewhere in Egypt")}</div>
      <h2>{tr("Where next?")}</h2>
      <div>{destinations.filter(item=>item.id!==p.id).sort((a,b)=>Number(b.regionId===p.regionId)-Number(a.regionId===p.regionId)).slice(0,2).map(item=>
        <Link key={item.id} to={'/destinations/'+item.slug}><span className="place-photo"><img src={photo(item.hero+"-360")} loading="lazy" alt=""/></span>{tr(item.name)} {tr("↗")}</Link>)}</div>
      <Link className="place-link" to="/#credits">{tr("Photography credits")}</Link>
    </section>
  </article>
}
