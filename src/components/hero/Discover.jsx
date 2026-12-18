import {useLocale} from '../../i18n/Locale'
import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { towns,groups } from '../map/catalog'
import { coordinates } from '../map/editions'
import { interests } from '../../data/interests'
import guides from '../../data/guides.json'
import { useMotion } from '../../animations/motion'

const photos={dahab:'u61', siwa:'siwa',luxor:'luxor'}
function path(key) {
  return '/images/'+(key==='luxor'||key==='siwa' ? key+'-960' : 'home/'+key)+'.webp'
}
export function Interests(){
  const {t:tr}=useLocale()
  const [active,setActive]=useState(0)
  return <section className="wrap interests">
    <div>
      <small>{tr("Explore your way")}</small>
      <h2>{tr("What calls to you?")}</h2>
      {interests.map(({name,photo},i)=><Link key={name} data-active={i===active}
        to={'/explore?interest='+encodeURIComponent(name)}
        onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)}>
        <img loading="lazy" src={photo==='luxor'?'/images/luxor-320.webp':path(photo+'-thumb')} alt=""/><span>{tr(name)}</span><span aria-hidden="true">{tr("↗")}</span>
      </Link>)}
    </div>
    <div className="interest-image" aria-hidden="true">
      <img loading="lazy" key={active} src={path(interests[active].photo)} alt=""/>
      <span>0{tr(active+1)} / 06</span>
    </div>
  </section>
}
export function Featured(){
  const {t:tr,ar}=useLocale()
  const root=useRef(null)
  useMotion(root,gsap=>{
    const section=root.current,rail=section.querySelector('.travel-strip')
    const media=gsap.matchMedia()
    media.add('(min-width: 980px) and (min-height: 650px) and (pointer:fine)',()=>{
      section.classList.add('panorama')
      const rtl=()=>ar
      const linksWidth=()=>rail.lastElementChild.offsetWidth*rail.children.length+parseFloat(getComputedStyle(rail).columnGap)*(rail.children.length-1)-rail.clientWidth
      const timeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
        trigger:section,start:'top top',end:'bottom bottom',scrub:true,invalidateOnRefresh:true
      }})
      timeline.to(rail,{x:()=> (rtl()?1:-1)*(linksWidth()),duration:1},0)
      const links=Array.from(rail.children)
      links.forEach((item,i)=>{
        const at=Math.max(0,(i-.8)/(links.length-1))
        timeline.fromTo(item.querySelector('img'),{scale:1.18,xPercent:()=>rtl()?-6:6},
          {scale:1.12,xPercent:()=>rtl()?4:-4,duration:Math.min(.42,1-at)},at)
        if(i)timeline.from(item.querySelector('h3'),{clipPath:'inset(0 0 94% 0)',y:28,duration:.18},at+.04)
      })
      function follow(e){
        const index=links.indexOf(e.target)
        if(index<0||!e.target.matches(':focus-visible'))return
        const range=timeline.scrollTrigger
        window.scrollTo({top:range.start+(range.end-range.start)*index/(links.length-1),behavior:'instant'})
      }
      rail.addEventListener('focusin',follow)
      return ()=>{rail.removeEventListener('focusin',follow);section.classList.remove('panorama')}
    })
    media.add('(max-width: 979px), (max-height: 649px), (pointer:coarse)',()=>{
    root.current.querySelectorAll('.feature').forEach(item=>{
      const tl=gsap.timeline({scrollTrigger:{trigger:item,start:'top 95%',end:'center 48%',scrub:.45}})
      tl.from(item.querySelector('figure'),{clipPath:item.matches(':nth-of-type(even)')?'inset(12% 0 0 18%)':'inset(0 14% 12% 0)',duration:1,ease:'none'})
        .fromTo(item.querySelector('img'),{scale:1.14,yPercent:-5},{scale:1.04,yPercent:1,duration:1,ease:'none'},0)
        .from(item.querySelector('h3'),{xPercent:item.matches(':nth-of-type(even)')?-9:9,clipPath:'inset(0 0 65% 0)',duration:.8},.05)
    })
    })
    return ()=>media.revert()
  },[tr])
  return <section className="features" dir={ar?'rtl':'ltr'} ref={root}><div className="wrap">
    <small>{tr("Featured destinations")}</small>
    <h2>{tr("Places worth")}<br/>{tr("getting lost in.")}</h2>
    <div className="travel-strip">{['dahab','aswan','tunis-village','alexandria'].map(id=>towns.find(t=>t.id===id)).map((town,i)=><Link className="feature" key={town.id} to={'/destinations/'+town.slug}>
      <figure><img src={photos[town.id]?path(photos[town.id]):'/images/'+guides[town.id].hero+'.webp'} loading="lazy" alt=""/></figure>
      <div>
        <small>0{i+1} / {tr(groups.find(g=>g.id===town.regionId).name)}</small>
        <h3>{tr(town.name)}</h3>
        <span className="position">{tr(coordinates(town.coordinates))}</span>
        <p>{tr(town.description)}</p>
        <span className="text-link">{tr("Discover")} {tr(town.name)} {tr("↗")}</span>
      </div>
    </Link>)}
  </div></div></section>
}
