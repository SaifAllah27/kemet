import {useRef,useEffect} from 'react'
import {Link,useSearchParams,useParams} from 'react-router-dom'
import records from '../data/packages.json'
import {destinations,photo} from '../components/destinations/catalog'
import {useAttraction} from '../components/attractions/AttractionPanel'
import {useTrip} from '../trip/Trip'
import {budget,normalize} from '../trip/budget'
import Budget,{Allowance} from '../trip/Budget.jsx'
import {useLocale} from '../i18n/Locale'
import {useMotion} from '../animations/motion'
import Page from './Page'
import '../styles/journeys.css'

function Sequence({journey}){
  const {t,l}=useLocale()
  return <ol className="sequence" aria-label={l('Suggested sequence','ترتيب مقترح')}>
    {journey.stops.map(s=><li key={s.id}>{t(s.name)}</li>)}
  </ol>
}

const unique=items=>[...new Set(items)]
const siteById=new Map(destinations.flatMap(p=>p.sights).map(site=>[site.id,site]))
const collection=records.map(record=>{
  const plan=normalize({...record,ids:record.attractionIds})
  const stops=plan.ids.map(id=>siteById.get(id))
  const towns=unique(stops.map(s=>destinations.find(p=>p.id===s.destinationId)))
  return {...record,plan,stops,towns,regions:unique(towns.map(p=>p.region)),
    experiences:unique(towns.flatMap(p=>p.themes.map(t=>t.name))),cost:budget(plan)}
})
export default function Journeys(){
  const {slug}=useParams()
  const item=collection.find(row=>row.slug===slug)
  if(slug&&!item)return <Page kind="missing"/>
  return <Edition key={slug} selected={item}/>
}

function Edition({selected}){
  const {t,l,number,money}=useLocale()
  const trip=useTrip()
  const open=useAttraction()
  const [params,update]=useSearchParams()
  const root=useRef(null)
  const heading=selected?l(selected.name,selected.nameAr):t('Journeys')
  const filters=[
    ['region',t('All regions'),unique(collection.flatMap(j=>j.regions)).map(v=>[v,t(v)])],
    ['days',l('Any duration','كل المدد'),unique(collection.map(j=>j.days)).sort((a,b)=>a-b).map(n=>[n,l(n===1?'1 day':n+' days',n===1?'يوم واحد':n===2?'يومان':number(n)+' أيام')])],
    ['limit',l('Any budget','كل الميزانيات'),[2000,3000,5000,7500].map(n=>[n,l('Up to ','حتى ')+money(n)])],
    ['theme',t('All experiences'),unique(collection.flatMap(j=>j.experiences)).map(v=>[v,t(v)])]
  ]
  const rows=selected?[selected]:collection.filter(j=>
    (!params.get('region')||j.regions.includes(params.get('region'))) &&
    (!params.get('theme')||j.experiences.includes(params.get('theme'))) &&
    (!params.get('days')||j.days===Number(params.get('days'))) &&
    (!params.get('limit')||(!j.cost.missing && j.cost.total<=Number(params.get('limit')))))
  useEffect(()=>{document.title=heading+' | KEMET'},[heading])
  useMotion(root,gsap=>{
    gsap.from('h1',{clipPath:'inset(0 0 100% 0)',duration:.8,ease:'power3.out'})
    if(selected){
      const stops=Array.from(root.current.querySelectorAll('.route-stop'))
      gsap.from('.journey-title img',{scale:1.16,clipPath:'inset(0 28% 0 28%)',duration:1.4,ease:'expo.out'})
      stops.forEach(stop=>{
        gsap.timeline({scrollTrigger:{trigger:stop,start:'top 94%',end:'bottom 66%',scrub:.22}})
          .fromTo(stop,{'--draw':0},{'--draw':1,ease:'none'},0)
          .from(stop.querySelector('img'),{clipPath:'inset(0 0 100% 0)',ease:'none'},0)
          .from(stop.querySelector('span'),{x:document.dir==='rtl'?16:-16,duration:.32},.09)
      })
    }
    root.current.querySelectorAll('.route-lead').forEach(row=>{
      const line=row.querySelector('.sequence')
      gsap.timeline({scrollTrigger:{trigger:row,start:'top 94%',once:true}})
        .from(row.querySelector('.route-photo'),{clipPath:'inset(0 0 18% 14%)',duration:1,ease:'power3.out'})
        .from(line,{'--trace':0,duration:.85,ease:'power2.inOut'},.1)
        .from(line.children,{clipPath:'inset(0 0 100% 0)',duration:.52,stagger:.12},.25)
    })
  },[params.toString()])
  return <div className={selected?"journeys voyage":"journeys collection"} ref={root}>
    {selected?<Link to="/journeys">{l('← All journeys','كل الرحلات →')}</Link>:<small>{t('Curated journeys')}</small>}
    <div className="journey-title">
      {selected&&<img src={photo(selected.image)} alt="" fetchPriority="high"/>}
      <h1>{heading}</h1>
      <p>{selected?t(selected.style):l('Follow a thread through Egypt. Choose a sequence of places, then make the route your own.','تتبّع حكاية عبر مصر. اختر محطات تستوقفك ثم رتّب رحلتك بطريقتك.')}</p>
    </div>
    {!selected&&<>
      <div className="journey-filters">
        {filters.map(([key,label,values])=><select key={key} aria-label={label} value={params.get(key)||''} onChange={event=>{
          const next=new URLSearchParams(params)
          if(event.target.value)next.set(key,event.target.value)
          else next.delete(key)
          update(next,{replace:true})
        }}><option value="">{label}</option>{values.map(([id,text])=><option key={id} value={id}>{text}</option>)}</select>)}
        <button onClick={()=>update({})}>{t('Clear filters')}</button>
      </div>
      <small>{l('Planning estimates for one traveler. Budget limits exclude incomplete estimates.','تقديرات للتخطيط لمسافر واحد. تُستبعد التقديرات غير المكتملة عند تحديد سقف للميزانية.')}</small>
      {!rows.length&&<p role="status">{t('No matches. Try another place or clear the filters.')}</p>}
    </>}
    {rows.map((j,i)=>{
      const cover=j.towns[0], name=l(j.name,j.nameAr)
      const path='/journeys/'+j.slug
      return <article key={j.id}>
        <div className="route-lead">
          <div className="route-photo"><img loading={i?'lazy':'eager'} src={photo(selected&&cover.hero!==j.image?cover.hero:j.image)} alt=""/>
            <span dir="ltr">{String(collection.indexOf(j)+1).padStart(2,'0')} / {String(collection.length).padStart(2,'0')}</span></div>
          <div>
            <small>{j.regions.map(t).join(' · ')} / {j.towns.map(p=>t(p.name)).join(' · ')}</small>
            {!selected&&<h2><Link to={path}>{name}</Link></h2>}
            <p>{l(j.description,j.descriptionAr)}</p>
            <Sequence journey={j}/>
            <small>{selected?j.experiences.map(t).join(' · '):t(j.style)}</small>
            <div className="route-price">{l('Days','الأيام')} {number(j.days)} · {j.cost.missing?l('Partial estimate','تقدير جزئي'):l('Estimated budget','الميزانية التقديرية')} {j.cost.total===null?l('Unknown','غير معروف'):money(j.cost.total)}</div>
            {selected?<button className="action" onClick={()=>trip.open(j.plan)}>{l('Customize this trip','خصّص هذه الرحلة')}</button>:<Link className="text-link" to={path}>{l('View journey ↗','اكتشف الرحلة ↖')}</Link>}
          </div>
        </div>
        {selected&&<div className="route-body">
          <section><h2>{l('Along the way','على امتداد الرحلة')}</h2>
            <p>{l('A suggested order of visits. Arrange travel between stops separately.','ترتيب مقترح للزيارات. رتّب التنقّل بين المحطات على حدة.')}</p>
            {j.stops.map(site=><button className="route-stop" key={site.id} onClick={()=>open(site)}>
              <img loading="lazy" src={photo(site.photo+"-360")} alt={t(site.alt)}/>
              <span>{t(site.name)}<small>{!site.specific&&t(site.caption)+' · '}{t(site.duration)} · <Allowance site={site}/></small></span>{t('↗')}
            </button>)}
            {j.towns.map(p=><Link key={p.id} to={'/destinations/'+p.slug}>{t('Discover')} {t(p.name)}</Link>)}
          </section>
          <Budget trip={j.plan}/>
        </div>}
      </article>
    })}
    {selected&&<section className="other-trips">
      <h2>{l('Another path','رحلات أخرى')}</h2>
      {collection.filter(j=>j!==selected).sort((a,b)=>b.experiences.filter(e=>selected.experiences.includes(e)).length-a.experiences.filter(e=>selected.experiences.includes(e)).length).slice(0,2).map(j=>
        <Link key={j.slug} to={'/journeys/'+j.slug}>{l(j.name,j.nameAr)} {t('↗')}</Link>)}
    </section>}
    <Link to="/#credits">{t('Photography credits')}</Link>
  </div>
}
