import {placeControls} from './placement'
import {useMapLanguage} from './useMapLanguage'
import {useLocale} from '../../i18n/Locale'
import { useEffect, useRef, useState } from 'react'
import { Map, Marker, NavigationControl, ScaleControl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { groups, towns, sites, references } from './catalog'
import { editions } from './editions'
import { style, relief, shading } from './style'

const bounds = [[24.55,21.65],[37.2,31.95]]
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Atlas({ selected, allowed, choose, reset, fail, viewport, revision, expanded, townsOnly }) {
  const {t:tr}=useLocale()
  const container = useRef(null)
  const instance = useRef(null)
  const pool=useRef(new globalThis.Map())
  const chooseRef=useRef(choose)
  chooseRef.current=choose
  const placeId=useRef()
  placeId.current=selected?.id
  const previous=useRef()
  useEffect(()=>{previous.current=selected?.id},[selected])
  const restored = useRef(false)
  const [level, setLevel] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let map
    try {
      map = new Map({container:container.current, style, attributionControl:false,
        bounds, fitBoundsOptions:{padding:Math.min(48,container.current.clientWidth * .11)},
        pixelRatio:Math.min(devicePixelRatio,1.5),
        renderWorldCopies:false, maxZoom:9, maxBounds:[[18,12],[44,42]], pitchWithRotate:false,
        dragRotate:false, touchPitch:false, maxPitch:0, fadeDuration:0})
    } catch { fail(); return }
    instance.current = map
    map.touchZoomRotate.disableRotation()
    map.addControl(new NavigationControl({showCompass:false}), 'top-right')
    map.addControl(new ScaleControl({maxWidth:85}), 'bottom-left')
    const onError = event => { if (event.sourceId !== 'relief') fail() }
    map.on('error', onError)
    map.on('webglcontextlost', fail)
    map.once('load', () => {
      setReady(true)
      map.addSource('relief',relief)
      map.addLayer(shading,'outline')
    })
    map.on('moveend', () => {
      const zoom = map.getZoom()
      setLevel(zoom >= 7.7 ? 2 : zoom >= 6.3 ? 1 : 0)
      viewport.current = {place:placeId.current,center:map.getCenter().toArray(), zoom}
    })
    const timeout = setTimeout(() => { if (!map.isStyleLoaded()) fail() }, 20000)
    map.once('load', () => clearTimeout(timeout))
    const resize = new ResizeObserver(() => map.resize())
    resize.observe(container.current)
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const stop = () => map.stop()
    preference.addEventListener('change', stop)
    return () => {
      clearTimeout(timeout)
      preference.removeEventListener('change', stop)
      resize.disconnect()
      map.off('error', onError)
      map.off('webglcontextlost', fail)
      pool.current.forEach(marker=>marker.remove())
      pool.current.clear()
      map.remove()
      restored.current = false
    }
  }, [fail, viewport])

  useEffect(() => {
    const map = instance.current
    if (!map) return
    const initial = !restored.current
    restored.current = true
    const duration = initial || reduced() ? 0 : selected?.destinationId ? 330 : 590
    map.stop()
    // Use the final mobile sheet height before fitting, including after history navigation.
    const saved = viewport.current
    if (!selected) setLevel(0)
    map.resize()
    if (initial && saved && saved.place===selected?.id) map.jumpTo(saved)
    else if (initial && !selected) return
    else if (!selected) map.fitBounds(bounds, {padding:Math.min(48,map.getContainer().clientWidth * .11), duration, linear:true})
    else if(selected.kind==='Region'||selected.kind==='Destination'||selected.destinationId){
      const regional=selected.kind==='Region'
      const records=regional?towns.filter(p=>p.regionId===selected.id):sites.filter(s=>!s.experience&&s.destinationId===(selected.destinationId||selected.id))
      const xs=records.map(p=>p.coordinates[0]),ys=records.map(p=>p.coordinates[1])
      const box=map.getContainer()
      const padding=Math.min(92,Math.min(box.clientWidth,box.clientHeight)*.24)
      map.fitBounds([[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]],
        {padding,maxZoom:regional?8:9,duration,linear:true})
    }
  }, [selected, revision, viewport, expanded])

  // Do not replace every marker when a camera journey ends on the same detail level.
  const returning = !selected && !!previous.current
  const depth = townsOnly||selected?.kind==='Region'?1:selected?2:returning?0:level
  useEffect(() => {
    const map = instance.current
    if (!map || !ready) return
    const markers = []
    const used=new Set()
    function mark(item, type, active = false) {
      const interactive = type !== 'label' && type !== 'country'
      const id=type+':'+(item.id||item.name)
      used.add(id)
      const edition = editions[item.regionId || item.id]
      const text=tr(type==='region'?edition.title:item.name)
      const existing=pool.current.get(id)
      if(existing){
        const node=existing.getElement()
        node.classList.toggle('picked',active)
        if(node.firstChild.textContent!==text)node.firstChild.textContent=text
        if(interactive)node.setAttribute('aria-label',tr(item.kind)+' · '+tr(item.name))
        markers.push(existing)
        return
      }
      const node = document.createElement(interactive ? 'button' : 'span')
      node.className = 'pin ' + type + (active ? ' picked' : '')
      const caption = document.createElement('span')
      caption.textContent = text
      node.append(caption)
      if (interactive) {
        const icon = document.createElement('i')
        icon.setAttribute('aria-hidden','true')
        const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
        svg.setAttribute('viewBox','0 0 22 22')
        const path = document.createElementNS(svg.namespaceURI,'path')
        path.setAttribute('d', type === 'site' ? 'M11 2L20 11L11 20L2 11Z M11 8V14M8 11H14' :
          type === 'town' ? 'M4 11A7 7 0 1 0 18 11A7 7 0 1 0 4 11M11 1V6M11 16V21M1 11H6M16 11H21' : edition.path)
        svg.append(path)
        icon.append(svg)
        node.append(icon,document.createElement('b'))
        node.style.setProperty('--delay', Math.min(8,markers.length) * 30 + 'ms')
        node.style.setProperty('--accent', 'var(--' + groups.find(g => g.id === (item.regionId || item.id)).accent + ')')
        node.onclick = () => chooseRef.current(item)
        node.setAttribute('aria-label', tr(item.kind) + ' · ' + tr(item.name))
      }
      markers.push(new Marker({element:node,anchor:'center'})
        .setLngLat(item.coordinates).addTo(map))
      pool.current.set(id,markers.at(-1))
    }
    const focus=selected?.destinationId||selected?.id
    const records=[groups,towns,sites][depth].filter(item=>{
      if(depth===1 && selected && item.regionId!==selected.id)return false
      if(depth===2 && selected && item.destinationId!==focus)return false
      return !item.experience && (allowed.includes(item.id)||(focus&&item.destinationId===focus))
    })
    for(const item of records)mark(item,['region','town','site'][depth],item===selected||selected?.anchorId===item.id)
    if (!depth && container.current.clientWidth > 620)
      mark({name:'Egypt',coordinates:[29.445837,26.186173]},'country')
    for (const point of references) {
      if (!point.context) mark(point,'label')
    }
    for(const [id,marker] of pool.current)if(!used.has(id)){
      marker.remove()
      pool.current.delete(id)
    }
    let frame
    function schedule(){
      if(frame)return
      frame=requestAnimationFrame(()=>{
        frame=0
        placeControls(map,markers)
      })
    }
    schedule()
    map.on('resize',schedule)
    map.on('moveend',schedule)
    return () => {
      cancelAnimationFrame(frame)
      map.off('resize',schedule)
      map.off('moveend',schedule)
    }
  }, [selected, allowed, depth, ready,tr])
  useMapLanguage(container,tr)

  return <div className="atlas">
    <div className="canvas" ref={container} data-ready={ready} />
    <button className="reset" onClick={reset}><span aria-hidden="true">⟲</span> {tr("Reset")}</button>
    {!ready && <span className="loading" role="status">{tr("Opening the atlas…")}</span>}
  </div>
}
