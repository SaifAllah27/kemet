import {Link} from 'react-router-dom'
import {towns} from '../components/map/catalog'
import {coordinates} from '../components/map/editions'
import {useLocale} from '../i18n/Locale'
import { useEffect, useRef, useState } from 'react'
import { Action } from '../components/ui/Controls'
import { useMotion } from '../animations/motion'
import '../styles/home.css'
import HomeAtlas from '../components/hero/HomeAtlas'
import { Interests, Featured } from '../components/hero/Discover'
import Closing from '../components/hero/Closing'

const scenes = [
  ['u60','Dahab','Sinai','Blue water and the rocky shoreline north of Dahab'],
  ['u10','Hurghada','Red Sea','The shallows off Hurghada'],
  ['u00','Alexandria','Mediterranean Coast','Boats in Alexandria'],
  ['u24','White Desert','Western Desert','Travelers in the White Desert'],
  ['u37','Luxor','Nile Valley','Balloons over Luxor'],
  ['u40','Cairo','Greater Cairo','The mosques of Al-Rifai and Sultan Hassan']
]
function Hero() {
  const {t:tr}=useLocale()
  const [index,setIndex] = useState(0)
  const [previous,remember] = useState(null)
  const directionRef=useRef(1)
  const requested = useRef(0)
  const hero = useRef(null)
  const [photo,name,region,alt] = scenes[index]
  const town=towns.find(p=>p.name===name)
  const file = key => '/images/home/'+(key==='u60' && matchMedia('(max-width:700px)').matches ? 'mobile' : key+(matchMedia('(max-width:700px)').matches?'-820':''))+'.webp'
  async function change(direction) {
    const next = (requested.current + direction + scenes.length) % scenes.length
    requested.current = next
    const image = new Image()
    image.src = file(scenes[next][0])
    try {
      await image.decode()
      if (requested.current === next && hero.current && next !== index) {
        directionRef.current=direction
        remember(photo)
        setIndex(next)
      }
    } catch { requested.current = index }
  }
  useMotion(hero, gsap => {
    gsap.timeline({defaults:{ease:'power3.out'}})
      .fromTo('.scenery',{clipPath:'inset(38% 6% 38% 6%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.38,ease:'expo.inOut'},0)
      .from('.hero-copy p',{clipPath:'inset(0 0 100% 0)',duration:.8},.68)
      .from('.hero-copy .action',{y:18,scale:.95,duration:.7},.79)
      .from(document.querySelector('header .bar'),{y:-14,opacity:.3,duration:.7},.24)
      .from(document.querySelector('header .river'),{y:9,scale:.42,transformOrigin:'50% 100%',duration:.9},.3)
      .from('.chapter-index i',{scaleX:0,transformOrigin:'left',duration:.9},.1)
      .from('.hero-line span',{yPercent:110,skewY:3,stagger:.13,duration:.94},.39)
      .from('.chapter-controls',{opacity:.45,y:12,duration:.8},.42)
    gsap.to('.scenery',{yPercent:12,ease:'none',scrollTrigger:{trigger:hero.current,start:'top top',end:'bottom top',scrub:true}})
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      const button = hero.current.querySelector('.action')
      const x = gsap.quickTo(button,'x',{duration:.35}), y = gsap.quickTo(button,'y',{duration:.35})
      const move = e => { const r=button.getBoundingClientRect(); x((e.clientX-r.left-r.width/2)*.08); y((e.clientY-r.top-r.height/2)*.14) }
      const reset = () => { x(0); y(0) }
      button.addEventListener('pointermove',move)
      button.addEventListener('pointerleave',reset)
      return () => { button.removeEventListener('pointermove',move); button.removeEventListener('pointerleave',reset) }
    }
  },[])
  useMotion(hero, gsap => {
    const sign=directionRef.current*(document.dir==='rtl'?-1:1)
    const tl=gsap.timeline({defaults:{ease:'power3.out'}})
    if(!previous){
      tl.from('.scenery img',{scale:1.17,duration:2,ease:'power2.out'})
      return
    }
    tl.to('.scenery img:first-child',{xPercent:-sign*6,scale:1.14,duration:1.08},0)
      .from('.scenery img:last-child',{clipPath:sign>0?'polygon(100% 0,100% 0,100% 100%,122% 100%)':'polygon(0 0,0 0,-22% 100%,0 100%)',duration:1.08,ease:'expo.inOut'},0)
      .from('.scenery img:last-child',{scale:1.19,xPercent:sign*5,duration:1.62},0)
      .from('.chapter-index small,.scene-location strong,.scene-location small,.hero-position',{x:sign*24,clipPath:'inset(100% 0 0 0)',duration:.64,stagger:.065},.14)
  },[index])
  return <section className="arrival" ref={hero} aria-label={tr("Landscapes of Egypt")}>
    <div className="scenery">
      {previous && <img src={file(previous)} alt="" />}
      <img key={photo} style={{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}} src={file(photo)} alt={tr(alt)} fetchPriority="high"/>
    </div>
    <div className="wrap hero-copy">
      <div className="chapter-index"><i/><small>{tr('Landscapes of Egypt')} / 0{index+1}</small></div>
      <h1><span className="hero-line"><span>{tr("Egypt, beyond")}</span></span>{' '}<span className="hero-line"><span>{tr("the")} <em>{tr("expected.")}</em></span></span></h1>
      <p>{tr("Discover places. Find experiences. Create your own journey.")}</p>
      <Action to="/explore">{tr("Explore Egypt")}</Action>
    </div>
    <div className="wrap chapter-controls">
      <div className="scene-location" aria-live="polite"><small>{tr(region)}</small><strong><Link to={'/destinations/'+town.slug}>{tr(name)} {tr("↗")}</Link></strong></div>
      <span className="hero-position">{tr(coordinates(town.coordinates))}</span>
      <div className="chapter-meter">0{index+1}<i style={{'--step':(index+1)/scenes.length}}/>06</div>
      <button aria-label={tr("Previous landscape")} onClick={()=>change(-1)}>{"←"}</button>
      <button aria-label={tr("Next landscape")} onClick={()=>change(1)}>→</button>
    </div>
  </section>
}

export default function Home() {
  const {t:tr}=useLocale()
  useEffect(()=>{
    document.title = tr('Egypt, beyond the expected.')+' | KEMET'
  },[tr])
  useEffect(()=>{
    if (window.location.hash === '#credits') document.getElementById('credits')?.scrollIntoView()
  },[])
  return <div className="home"><Hero /><HomeAtlas /><Interests /><Featured /><Closing /></div>
}
