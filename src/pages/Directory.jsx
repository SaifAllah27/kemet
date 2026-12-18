import {useLocale} from '../i18n/Locale'
import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { destinations, matchesPlace, regionOptions, photo } from '../components/destinations/catalog'
import { interests } from '../data/interests'
import { coordinates } from '../components/map/editions'
import '../styles/places.css'

export default function Directory(){
  const {t:tr,number}=useLocale()
  const [params,setParams]=useSearchParams()
  const q=params.get('q') || ''
  const region=params.get('region') || ''
  const theme=params.get('theme') || ''
  const results=destinations.filter(p=>matchesPlace(p,q) && (!region||p.regionId===region) &&
    (!theme||p.themes.some(t=>t.name===theme)))
  const field=key=>({value:params.get(key)||'',onChange:e=>{
    const next=new URLSearchParams(params)
    if(e.target.value) next.set(key,e.target.value)
    else next.delete(key)
    setParams(next,{replace:true})
  }})
  useEffect(()=>{document.title=tr('Destinations')+' | KEMET'},[tr])
  return <div className="directory wrap">
    <div className="place-kicker">{tr("Egypt by region")}</div>
    <h1>{tr("Destinations")}</h1>
    <p className="collection-note">{tr("Follow the Nile, cross the desert or trace the coast. Choose a region to begin.")}</p>
    <div className="place-filters">
      <input type="search" aria-label={tr("Search destinations and attractions")} placeholder={tr("Search places or attractions")} {...field('q')}/>
      <select aria-label={tr("Region")} {...field('region')}><option value="">{tr("All regions")}</option>
        {regionOptions.map(r=><option key={r.id} value={r.id}>{tr(r.name)}</option>)}</select>
      <select aria-label={tr("Experience")} {...field('theme')}><option value="">{tr("All experiences")}</option>
        {interests.map(t=><option key={t.name} value={t.name}>{tr(t.name)}</option>)}</select>
      <button onClick={()=>setParams({},{replace:true})}>{tr("Clear filters")}</button>
    </div>
    <p role="status">{tr(results.length ? number(results.length)+' '+tr(results.length===1?'destination':'destinations') : 'No matches. Try another place or clear the filters.')}</p>
    {results.map((p,i)=><article className="directory-entry" key={p.id}>
      <Link className="place-photo" to={'/destinations/'+p.slug} aria-label={tr('Visit ')+tr(p.name)}>
        <img srcSet={photo(p.hero+'-820')+' 820w, '+photo(p.hero)+' 1600w'} sizes="(max-width:800px) 94vw, 48vw" src={photo(p.hero)} alt={tr(p.alt)} loading={i?'lazy':'eager'}/></Link>
      <div>
        <div className="place-kicker" style={{borderInlineStart:'2rem solid var(--'+p.accent+')',paddingInlineStart:12}}>{tr(p.region)}</div>
        <h2><Link to={'/destinations/'+p.slug}>{tr(p.name)}</Link></h2>
        <small>{tr(coordinates(p.coordinates))}</small>
        <p>{tr(p.description)}</p>
        <Link className="place-link" to={'/destinations/'+p.slug}>{tr("Discover")} {tr(p.name)} {tr("↗")}</Link>
        <Link className="place-link" to={'/explore?place='+p.id}>{tr("View on map")}</Link>
      </div>
    </article>)}
    <Link className="place-link" to="/#credits">{tr("Photography credits")}</Link>
  </div>
}
