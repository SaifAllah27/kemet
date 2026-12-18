import {useRef} from 'react'
import {useMotion} from '../../animations/motion'
import Brand from '../layout/Brand'
import {useTrip} from '../../trip/Trip'
import {useLocale} from '../../i18n/Locale'
import { Link } from 'react-router-dom'
import { Action } from '../ui/Controls'
import credits from '../../data/photoCredits.json'

function PhotoCredits(){
  const {t:tr}=useLocale()
  return <details id="credits" className="photo-credits" open={window.location.hash==='#credits'}>
    <summary>{tr("Photography & credits")}</summary>
    <p>{tr("Photographs have been resized and cropped for display. Adaptations of share-alike works retain their original licenses.")}</p>
    {credits.map(({title,url,author,license})=><div key={title}>
      <a href={url}>{tr(title)} · {author}</a>
      {license==='CC0'?<a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>:license==='PD'?<a href={url}>{tr('Public domain')}</a>:license ? <a href={'https://creativecommons.org/licenses/'+license+'/'}>{tr("CC")} {license.replace('/',' ').toUpperCase()}</a>
        : <a href="https://unsplash.com/license">{tr("Unsplash License")}</a>}
    </div>)}
  </details>
}

export default function Closing() {
  const trip=useTrip()
  const frame=useRef(null)
  useMotion(frame,gsap=>{
    gsap.from('figure img',{scale:1.16,clipPath:'inset(14% 0 0 0)',ease:'none',scrollTrigger:{trigger:frame.current,start:'top 96%',end:'center 52%',scrub:.4}})
  },[])
  const {t:tr}=useLocale()
  return <>
    <section className="trip-intro">
      <img loading="lazy" src="/images/home/03.webp" alt={tr("Hikers descending through the boulders of Mount Sinai")}/>
      <div className="wrap">
        <small>{tr("Planning your trip")}</small>
        <h2>{tr("Your Egypt.")}<br/>{tr("Your journey.")}</h2>
        <p>{tr("Start with one place you keep thinking about. Look around it on the map, then choose where your journey might take you next.")}</p>
        <Action to="/explore">{tr("Find a starting point")}</Action>
        <button className="trip-link" onClick={()=>trip.open()}>{tr("Open My Trip")}</button>
      </div>
      <svg viewBox="0 0 500 300" aria-hidden="true">
        <path d="M50 248C165 228 110 103 260 152S380 81 455 45" fill="none" stroke="currentColor" strokeDasharray="4 7"/>
        <circle cx="50" cy="248" r="5"/><circle cx="260" cy="152" r="5"/><circle cx="455" cy="45" r="5"/>
      </svg>
    </section>
    <section ref={frame} className="wrap journeys-intro">
      <figure><img loading="lazy" src="/images/home/u44.webp" alt={tr("A felucca on the Nile in Cairo")}/><figcaption>{tr("Cairo · The Nile")}</figcaption></figure>
      <div>
        <small>{tr("Curated journeys")}</small>
        <h2>{tr("Journeys,")}<br/>{tr("thoughtfully crafted.")}</h2>
        <p>{tr("A river can be a thread through a journey. Follow the Nile from Cairo’s busy waterfront to the quieter courtyards of Luxor.")}</p>
        <Link className="journey-sample" to="/journeys/nubian-temples">{tr('Aswan')} · {tr('Abu Simbel')} {tr('↗')}</Link>
        <Action to="/journeys">{tr("Explore journeys")}</Action>
      </div>
    </section>
    <section className="beyond">
      <div className="wrap">
        <div>
          <small>{tr("Discover more · Rosetta")}</small>
          <h2>{tr("Beyond the familiar.")}</h2>
          <p>{tr("Look up in the lanes of Rashid. Dark brick frames a screen of carved wood, filtering the light from the Nile.")}</p>
          <Link className="text-link" to="/destinations/rosetta">{tr("Look closer at Rosetta ↗")}</Link>
        </div>
        <img loading="lazy" src="/images/atlas/rosetta.webp" alt={tr("Rosetta · regional view")}/>
      </div>
    </section>
    <section className="farewell">
      <img loading="lazy" src="/images/home/00.webp" alt={tr("Sunrise beyond the ridges of Mount Sinai")}/>
      <div className="wrap">
        <div className="end-sign"><Brand/></div>
        <h2>{tr("There is always")}<br/>{tr("more to Egypt.")}</h2>
        <p>{tr("We start with geography. You bring the curiosity.")}</p>
        <Action to="/explore">{tr("Explore Egypt")}</Action>
      </div>
    </section>
    <footer className="end-page">
      <div className="wrap">
        <div className="foot-row">
          <Link className="brand" aria-label="KEMET" to="/" onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><Brand/></Link>
          <Link to="/explore">{tr("Explore Egypt")}</Link>
          <Link to="/destinations">{tr("Destinations")}</Link>
          <Link to="/journeys">{tr("Journeys")}</Link>
        </div>
        <PhotoCredits />
      </div>
    </footer>
  </>
}
