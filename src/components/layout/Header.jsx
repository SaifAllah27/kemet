import Brand from '../layout/Brand'
import {useTrip} from '../../trip/Trip'
import {matchesName} from '../../i18n/translate'
import {useLocale} from '../../i18n/Locale'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Button } from '../ui/Controls'
import {LanguageSwitch} from '../../i18n/Locale'
import destinations from '../../data/destinations.json'
import attractions from '../../data/attractions.json'
import { useAttraction } from '../attractions/AttractionPanel'

export default function Header({ home }) {
  const {t:tr,number}=useLocale()
  const trip=useTrip()
  const openAttraction = useAttraction()
  const [clear, setClear] = useState(true)
  useEffect(() => {
    if (!home) return
    const update = () => setClear(window.scrollY < 48)
    update()
    window.addEventListener('scroll', update, {passive:true})
    return () => window.removeEventListener('scroll', update)
  }, [home])
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const panel = useRef(null)
  const [mode, setMode] = useState('')
  const [query, setQuery] = useState('')
  const sights = mode==="Search"&&query.trim()?attractions.filter(item => matchesName(item.name,query)):[]
  const results = mode==="Search"?destinations.filter(item => matchesName(item.name,query)):[]

  useEffect(() => {
    const desktop = matchMedia('(min-width: 54rem)')
    const reset = () => setOpen(false)
    desktop.addEventListener('change', reset)
    return () => desktop.removeEventListener('change', reset)
  }, [])

  function show(name) {
    setOpen(false)
    setQuery('')
    setMode(name)
  }

  useEffect(() => {
    if (!mode) return
    panel.current.showModal()
    if (mode === 'Search') panel.current.querySelector('input').focus()
  }, [mode])

  return <header className={home && clear && !open ? 'over-photo' : ''} onKeyDown={event => {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      toggle.current.focus()
    }
  }} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }}>
    <div className="wrap bar">
      <Link to="/" className="brand" aria-label="KEMET" onClick={() => setOpen(false)}><Brand/></Link>
      <Button ref={toggle} className="toggle" aria-controls="primary" aria-expanded={open}
        onClick={() => setOpen(!open)}>{tr(open ? 'Close' : 'Menu')}</Button>
      <nav id="primary" aria-label={tr("Primary")} data-open={open} onClick={() => setOpen(false)}>
        <NavLink to="/explore">{tr("Explore Egypt")}</NavLink>
        <NavLink to="/destinations">{tr("Destinations")}</NavLink>
        <NavLink to="/journeys">{tr("Journeys")}</NavLink>
      </nav>
      <LanguageSwitch />
      <Button aria-label={tr("Search")} onClick={() => show('Search')}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
        </svg>
      </Button>
      <Button className="trip" onClick={()=>{setOpen(false);trip.open()}}>{tr("My Trip")} <span aria-live="polite" key={trip.ids.length}>{number(trip.ids.length)}</span></Button>
    </div>
    <dialog ref={panel} aria-labelledby="panel-title" onClose={() => setMode('')}>
      <Button className="close" onClick={() => panel.current.close()}>{tr("Close")}</Button>
      <LanguageSwitch />
      <h2 id="panel-title">{tr(mode)}</h2>
      <div hidden={mode !== 'Search'}>
        <label>{tr("Destination or attraction")}<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
        {results.map(item => <Link key={item.id} to={'/destinations/' + item.slug}
          onClick={() => panel.current.close()}>{tr(item.name)}</Link>)}
        {sights.map(item=><button className="search-sight" key={item.id} onClick={()=>openAttraction(item)}>{tr(item.name)} <small>{tr(destinations.find(t=>t.id===item.destinationId)?.name)}</small></button>)}
        {!results.length && !sights.length && <p role="status">{tr("No matching places.")}</p>}
      </div>
    </dialog>
  </header>
}
