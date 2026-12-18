import Budget,{Allowance} from './Budget.jsx'
import {normalize,defaults,budget} from './budget'
import {createContext,useContext,useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {useLocale,LanguageSwitch} from '../i18n/Locale'
import {destinations,photo} from '../components/destinations/catalog'
import {useMotion} from '../animations/motion'
import './trip.css'

const Trip=createContext(null)
export const useTrip=()=>useContext(Trip)

export function TripProvider({children}){
  const {l,t,ar,money,number}=useLocale()
  const [trip,set]=useState(()=>{
    try{return normalize(JSON.parse(localStorage.getItem('kemet.trip')))}catch{return defaults}
  })
  const totals=budget(trip)
  const [temporary,warn]=useState(false)
  useEffect(()=>{
    try{localStorage.setItem('kemet.trip',JSON.stringify(trip));warn(false)}catch{warn(true)}
  },[trip])
  const [visible,show]=useState(false)
  const [clear,confirm]=useState(false)
  const panel=useRef(null)
  const [pending,choose]=useState(null)
  function open(plan){
    if(plan?.ids && !trip.ids.length) set(plan)
    choose(plan?.ids && trip.ids.length?plan:null)
    confirm(false)
    show(true)
    panel.current.showModal()
    panel.current.scrollTop=0
  }
  function toggle(id){
    set(old=>({...old,ids:old.ids.includes(id)?old.ids.filter(x=>x!==id):[...old.ids,id]}))
  }
  useEffect(()=>{
    const dismiss=()=>panel.current?.close()
    window.addEventListener('popstate',dismiss)
    return ()=>window.removeEventListener('popstate',dismiss)
  },[])
  useMotion(panel,gsap=>{
    if(visible) gsap.from(panel.current,{xPercent:ar?-100:100,duration:.44,ease:'power3.out'})
  },[visible])
  const close=()=>panel.current.close()
  return <Trip.Provider value={{ids:trip.ids,open,toggle}}>
    {children}
    <dialog className="trip-book" ref={panel} onClose={()=>show(false)} aria-labelledby="trip-title">
      <div className="book-bar"><LanguageSwitch/>
        {!!trip.ids.length&&!pending&&<button className="jump-budget" onClick={()=>panel.current.querySelector('.budget')?.focus()}>
          {totals.missing?l('Subtotal','مجموع جزئي'):l('Estimate','تقدير')} <strong key={totals.total}>{totals.total===null?l('Unknown','غير معروف'):money(totals.total)}</strong>
        </button>}<button onClick={close}>{t('Close ×')}</button></div>
      <h2 id="trip-title">{t('My Trip')} <small>{number(trip.ids.length)}</small></h2>
      {temporary && <p role="status">{l("Changes only saved for this session.","تُحفظ التغييرات لهذه الجلسة فقط.")}</p>}
      {visible && (pending?<section className="decision">
        <h3>{l('Keep your saved places?','هل تريد الاحتفاظ باختياراتك؟')}</h3>
        <p>{l('Merge keeps your preferences and adds only new places. Replace adopts the suggested stay, duration and transport for your group.','الدمج يحفظ تفضيلاتك ويضيف الأماكن الجديدة فقط. الاستبدال يعتمد الإقامة والمدة والتنقّل المقترحة لمجموعتك.')}</p>
        <button className="action" onClick={()=>{set(normalize({...trip,ids:[...trip.ids,...pending.ids]}));choose(null)}}>{l('Merge','دمج')}</button>
        <button onClick={()=>{set({...pending,people:trip.people});choose(null)}}>{l('Replace','استبدال')}</button>
        <button onClick={close}>{l('Cancel','إلغاء')}</button>
      </section>:trip.ids.length ? <>
        {destinations.map(place=>{
          const stops=place.sights.filter(site=>trip.ids.includes(site.id))
          return stops.length>0 && <section key={place.id}>
            <h3>{t(place.name)} <small> / {t(place.region)}</small></h3>
            {stops.map(site=><div className="kept" key={site.id}>
              <img loading="lazy" src={photo(site.photo+"-360")} alt={t(site.alt||place.coverAlt)}/>
              <div><strong>{t(site.name)}</strong>{!site.specific&&<small>{t(site.experience?'Experience':site.caption)}</small>}<small>{t(site.duration)}</small><small><Allowance site={site}/></small></div>
              <button aria-label={l('Remove ','حذف ')+t(site.name)} onClick={()=>toggle(site.id)}>×</button>
            </div>)}
          </section>
        })}
        <Budget trip={trip} set={set}/>
        <div className="trip-end">
          <button onClick={close}>{l('Continue exploring','تابع الاستكشاف')}</button>
          {!clear?<button onClick={()=>confirm(true)}>{l('Clear trip','مسح الرحلة')}</button>:
            <div role="group"><strong>{l('Clear all selections?','مسح كل الاختيارات؟')}</strong>
              <button onClick={()=>confirm(false)}>{l('Cancel','إلغاء')}</button>
              <button onClick={()=>set(defaults)}>{l('Yes, clear','نعم، امسح')}</button></div>}
        </div>
      </>:<>
        <img className="empty-photo" src="/images/home/03-820.webp" alt={t('Hikers descending through the boulders of Mount Sinai')}/>
        <p>{t('Your trip is empty.')}</p>
        <p>{l('Open an attraction and save it here to plan your route.','افتح تفاصيل أي معلم وأضفه هنا لتبدأ تخطيط رحلتك.')}</p>
        <Link to="/explore" onClick={close}>{t('Explore Egypt')}</Link>
        <Link to="/journeys" onClick={close}>{t('Curated journeys')}</Link>
      </>)}
    </dialog>
  </Trip.Provider>
}
