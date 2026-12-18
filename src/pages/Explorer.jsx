import {Browse,Coverage} from '../components/map/Browse'
import {matchesName} from '../i18n/translate'
import {useLocale} from '../i18n/Locale'
import { useEffect, lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useMotion } from '../animations/motion'
import { catalog, groups, sites, towns } from '../components/map/catalog'
import { Action } from '../components/ui/Controls'
import { interests } from '../data/interests'
import guides from '../data/guides.json'
import { useAttraction } from '../components/attractions/AttractionPanel'
import { coordinates, editions } from '../components/map/editions'
import '../styles/explorer.css'

const Atlas = lazy(() => import('../components/map/Atlas'))
const views = new Map()

export default function Explorer() {
  const {t:tr,l,number}=useLocale()
  useEffect(()=>{document.title=tr('Explore Egypt')+' | KEMET'},[tr])
  const openAttraction = useAttraction()
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const viewport = useRef(views.get(location.key))
  const info = useRef(null)
  const sheet = useRef(null)
  const [failed, setFailed] = useState(false)
  const list=params.get('view')==='list'
  const [expanded, expand] = useState(!!params.get("place")||!!params.get("q"))
  const [revision, refresh] = useState(0)
  const query=params.get('q')||''
  function search(text){
    const next=new URLSearchParams(params)
    if(text)next.set('q',text)
    else next.delete('q')
    setParams(next,{replace:true,preventScrollReset:true})
    sheet.current.scrollTop=0
  }
  const theme = interests.find(t => t.name === params.get('interest'))
  const tag = theme?.name || (groups.some(g => g.tags.includes(params.get('interest'))) ? params.get('interest') : '')
  const selected = catalog.find(item => item.id === params.get('place') && (!tag || item.tags.includes(tag) || theme?.matches.includes(item.destinationId||item.id)))
  const region = groups.find(g => g.id === (selected?.regionId || selected?.id))
  const town = towns.find(t => t.id === (selected?.destinationId || selected?.id))
  const matches = useMemo(() => catalog.filter(item =>
    (theme ? theme.matches.includes(item.id) : !tag || item.tags.includes(tag)) && matchesName(item.name,query)
  ), [query, tag, theme])
  const allowed = useMemo(() => [...new Set(matches.flatMap(item => [item.id,item.destinationId,item.regionId].filter(Boolean)))], [matches])
  const showList = failed || list
  const rows = query || (theme&&!selected) ? matches : !region ? matches.filter(i => i.kind === 'Region')
    : !town ? towns.filter(t => t.regionId === region.id && allowed.includes(t.id)) : sites.filter(s => s.destinationId === town.id)
  const fail = useCallback(() => {setFailed(true); expand(true)}, [])
  const choose=useCallback((item,interest=tag,asList=list)=>{
    const next={...(item&&{place:item.id}),...(interest&&{interest}),...(asList&&{view:'list'})}
    setParams(next,{preventScrollReset:true})
    refresh(n=>n+1)
    expand(!!item)
    sheet.current.scrollTop=0
  },[tag,list,setParams])
  const switchView=()=>{
    const next=new URLSearchParams(params)
    if(list)next.delete('view')
    else next.set('view','list')
    setParams(next,{preventScrollReset:true})
  }
  useEffect(()=>{
    sheet.current.scrollTop=0
    expand(!!selected||!!query)
  },[selected,showList,!!query])
  const reset=()=>choose(null,'')
  const chapter = editions[region?.id]
  useMotion(sheet, gsap => {
    gsap.timeline({defaults:{ease:'power3.out'}})
      .from('.sheet-heading h1 span',{yPercent:100,duration:.72})
      .from('.tools',{clipPath:'inset(0 85% 0 0)',duration:.56},.13)
  }, [])
  useMotion(sheet, gsap => {
    const tl = gsap.timeline({defaults:{ease:'power3.out'}})
    tl.from('.trail > *', {x:-8,opacity:.2,duration:.32,stagger:.05})
    const pictures = sheet.current.querySelectorAll('.plate')
    if (pictures.length) tl.from(pictures, {clipPath:'inset(0 100% 0 0)',duration:.66,stagger:{amount:.24}},0)
    if (selected && !query) tl.from('.preview h2',{clipPath:'inset(0 0 100% 0)',duration:.55},.08)
  }, [selected, showList, !!query])

  return <div className={'explorer' + (showList ? ' listing' : '')}>
    <section ref={sheet} className="sheet" data-expanded={expanded} data-selected={!!selected && !query} aria-label={tr("Explore places")}>
      <button className="handle" aria-expanded={expanded} onClick={() => {sheet.current.scrollTop = 0; expand(!expanded)}}>
        {tr(expanded ? 'Collapse' : 'Expand')} {tr(selected ? 'details' : 'places')}
      </button>
      <div className="atlas-top"><div className="sheet-heading">
        <h1><span>{tr("Explore Egypt")}</span></h1>
        {!failed && <button className="switch" onClick={switchView}>{tr(list ? 'Map view' : 'List view')}</button>}
      </div>
      {failed && <p role="status">{tr("Map unavailable. Browse all places below.")}</p>}
      <div className="tools">
        <label className="find">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input aria-label={tr("Search places")} type="search" placeholder={tr("Search places")} value={query}
          onFocus={() => expand(true)} onChange={e => search(e.target.value)} /></label>
        <select aria-label={tr("Interest")} value={tag} onChange={e => choose(null,e.target.value)}>
          <option value="">{tr("All interests")}</option>
          {groups.map(g => <option key={g.id} value={g.tags[0]}>{tr(g.tags[0])}</option>)}
          {interests.map(i => <option key={i.name} value={i.name}>{tr(i.name)}</option>)}
        </select>
      </div>
      <div className="trail" aria-label={tr("Geographic path")}>
        <button onClick={reset} aria-label={l('Back to Egypt','العودة إلى مصر')}>{tr('Egypt')}</button>
        {region && <button onClick={() => choose(region,'')}>{tr(chapter.title)}</button>}
        {town && <button onClick={() => choose(town)}>{tr(town.name)}</button>}
        {selected?.destinationId && <span>{tr(selected.name)}</span>}
      </div>
      <div className="atlas-actions">
        <button onClick={reset}>{l('View all places','كل الأماكن')}</button>
        {region&&<select aria-label={l('Change destination','تغيير الوجهة')} value={town?.id||''} onChange={e=>choose(towns.find(p=>p.id===e.target.value),'')}>
          <option disabled value="">{tr('Destinations')}</option>
          {groups.map(g=><optgroup key={g.id} label={tr(g.name)}>{towns.filter(p=>p.regionId===g.id).map(p=><option key={p.id} value={p.id}>{tr(p.name)}</option>)}</optgroup>)}
        </select>}
      </div></div>
      <div className="results">
        {selected && !query && <div className="preview" aria-live="polite">
          <figure className="plate">
            <img src={selected.photo?'/images/'+selected.photo+'.webp':town ? '/images/'+guides[town.id].hero+'-820.webp' : '/images/'+(chapter.image||chapter.key+'-960')+'.webp'} alt={tr(selected.photo?selected.alt:town?guides[town.id].alt:chapter.alt)} />
            <figcaption>{tr(selected.photo?selected.caption:town?.name || towns.find(t => t.id===chapter.key)?.name)}</figcaption>
          </figure>
          <small>{tr(region.name)} · {tr(chapter.category)}</small>
          <h2>{tr(selected.name)}</h2>
          <div className="position">{tr(!town && 'Regional starting point · ')}{tr(coordinates(selected.coordinates))}</div>
          <p>{tr(selected.experience?selected.activity:selected.description || chapter.copy)}</p>
          {town&&<Coverage items={sites.filter(s=>s.destinationId===town.id)}/>}
          {selected.destinationId && <button className="search-sight" onClick={()=>openAttraction(selected)}>{tr("Attraction details ↗")}</button>}
          {town && <div onClick={() => {
            views.clear()
            views.set(location.key, viewport.current)
          }}><Action to={'/destinations/' + town.slug}>{tr("Explore")} {tr(town.name)}</Action></div>}
        </div>}
        <small role="status">{number(rows.length)} · {tr(theme&&!town ? 'Matching destinations' : query || showList ? 'Places' : !region ? 'Regions' : !town ? 'Destinations' : 'Attractions')}</small>
        {showList?<Browse {...{rows,choose,failed}} map={item=>choose(item,tag,false)}/>:rows.map(item => {
          const entry = editions[item.regionId || item.id]
          const illustrated = !query && !showList && !selected
          return <button className="place-row" key={item.id} aria-pressed={selected === item}
          onClick={() => choose(item)}>
          {illustrated && <span className="plate"><img src={'/images/'+(entry.image?entry.image+'-360':entry.key+'-320')+'.webp'} alt="" loading="lazy" /></span>}
          <span className="row-text">
            <small>{tr(illustrated ? entry.number+'  /  '+tr(entry.category) : item.kind)}{item.anchorId&&' · '+tr(sites.find(s=>s.id===item.anchorId)?.name)}</small>
            <strong>{tr(illustrated ? entry.title : item.name)}</strong>
            {illustrated && <span>{tr(entry.copy)}</span>}
          </span>
          <span className="direction" aria-hidden="true">{tr("↗")}</span>
        </button>})}
        {!rows.length && <p role="status">{tr("No matching places. Try a different interest or name.")}</p>}
      </div>
      {showList && <button className="list-info" onClick={() => info.current.showModal()}>{tr("Natural Earth · GeoNames · Map info")}</button>}
    </section>
    {!showList && <Suspense fallback={<p role="status">{tr("Loading map…")}</p>}>
      <Atlas {...{selected, allowed, choose, reset, fail, viewport, revision, expanded}} townsOnly={!!theme&&!selected} />
    </Suspense>}
    {!showList && <button className="credits" onClick={() => info.current.showModal()}>{tr("Natural Earth · GeoNames · Map info")}</button>}
    <dialog ref={info} aria-labelledby="map-info">
      <button className="close" onClick={() => info.current.close()}>{tr("Close")}</button>
      <h2 id="map-info">{tr("Map information")}</h2>
      <p>{tr("Egypt administers the Halayeb Triangle. Sudan also claims it. Broken outlines show the triangle and Bir Tawil, which neither country claims. Shalateen lies north of the triangle.")}</p>
      <p>{tr("Locations indicate geography only. Access has not been confirmed. Regions are travel categories. This overview is unsuitable for navigation.")}</p>
      <a href="https://www.naturalearthdata.com/">{tr("Natural Earth · adapted public domain geography")}</a>
      <a href="https://www.geonames.org/">{tr("GeoNames · selected points and adapted names")}</a>
      <a href="https://creativecommons.org/licenses/by/4.0/">{tr("CC BY 4.0")}</a>
      <a href="https://maplibre.org/">{tr("MapLibre GL JS")}</a>
      <p>{tr("Relief from Natural Earth, derived from SRTM Plus. Regional photographs are resized and cropped for display.")}</p>
      <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors · ODbL</a>
      <a href="https://en.wikivoyage.org/wiki/Egypt">{tr("Wikivoyage contributors · selected coordinates")}</a>
      <a href="https://en.wikipedia.org/wiki/Egypt">{tr("Wikipedia contributors · geographic references")}</a>
      <a href="/#credits">{tr("Photography credits")}</a>
      {Object.values(editions).filter(entry=>entry.author).map(entry => <div className="credit-line" key={entry.key}>
        <a href={'https://commons.wikimedia.org/wiki/File:'+entry.source}>{tr(entry.title)} · {tr(entry.author)}</a>
        <a href={'https://creativecommons.org/licenses/by/'+entry.version+'/'}>{tr("CC BY")} {tr(entry.version)}</a>
      </div>)}
    </dialog>
  </div>
}
