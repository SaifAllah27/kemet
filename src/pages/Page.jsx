import {useLocale} from '../i18n/Locale'
import { useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { Action } from '../components/ui/Controls'
import { useMotion } from '../animations/motion'
import destinations from '../data/destinations.json'
import packages from '../data/packages.json'
import regions from '../data/regions.json'

function Landscape() {
  const {t:tr}=useLocale()
  return <svg className="art" viewBox="0 0 500 540" aria-hidden="true">
    <defs><clipPath id="arch"><path d="M10 530V250a240 240 0 0 1 480 0v280Z"/></clipPath></defs>
    <g clipPath="url(#arch)">
      <rect width="500" height="540" fill="var(--limestone)"/>
      <circle cx="298" cy="191" r="83" fill="var(--red-coral)"/>
      <path d="M0 210Q65 200 230 275T500 260V540H0" fill="var(--sand)"/>
      <path d="M0 385C230 342 328 216 500 223V540H0" fill="var(--sinai-copper)"/>
      <path d="M0 285C215 290 348 448 500 376V540H0" fill="var(--teal)"/>
      {Array.from({length: 35}, (_, i) => <path key={i} d="M0 293C215 298 348 456 500 384"
        transform={'translate(0 ' + i * 8 + ')'} fill="none" stroke="var(--sand)" strokeOpacity=".54"/>)}
    </g>
  </svg>
}

export default function Page({ kind }) {
  const {t:tr}=useLocale()
  const { slug } = useParams()
  const scope = useRef(null)
  const place = destinations.find(item => item.slug === slug)
  const journey = packages.find(item => item.slug === slug)
  const region = regions.find(item => item.id === place?.regionId)
  const titles = { home: 'Egypt, beyond the expected.', explore: 'Explore Egypt',
    destinations: 'Destinations', journeys: 'Journeys', place: place?.name, journey: journey?.name }
  const title = titles[kind] || 'Page not found'
  useEffect(() => { document.title = tr(title) + ' | KEMET' }, [title,tr])
  useMotion(scope, gsap => {
    gsap.timeline().from('.art', { y: 12, duration: .7, ease: 'power3.out' })
      .from('h1', { y: 8, duration: .5, ease: 'power3.out' }, 0)
  }, [title])

  return <section className="wrap spread" ref={scope}>
    <div>
      {region && <p>{tr(region.name)}</p>}
      <h1>{tr(title)}</h1>
      {kind === 'home' && <p>{tr("Discover places. Find experiences. Create your own journey.")}</p>}
      <div className="links">
        {kind === 'destinations' ? destinations.map(item =>
          <Action key={item.id} to={'/destinations/' + item.slug}>{tr(item.name)}</Action>)
          : kind === 'home' ? <Action to="/explore">{tr("Explore Egypt")}</Action>
          : kind === 'explore' || place ? <Action to="/destinations">{tr("Destinations")}</Action>
          : <Action to="/">{tr("Return home")}</Action>}
      </div>
    </div>
    <Landscape />
  </section>
}
