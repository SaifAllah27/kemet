import {useLocale} from '../i18n/Locale'
import pricing from '../data/pricing.json'
import {budget,rate,normalize} from './budget'

export function Allowance({site}){
  const {money,l}=useLocale()
  const rule=rate(site)
  if(!rule)return l('Price unknown','التكلفة غير معروفة')
  return rule.amount===0?l('Free','مجانًا'):money(rule.amount)+' '+(rule.unit==='shared'?l('per group','للمجموعة'):l('per person','للفرد'))
}

export default function Budget({trip,set}){
  const {money,l,number}=useLocale()
  const b=budget(trip)
  const show=n=>n===null?l('Unknown','غير معروف'):money(n)
  const stays={none:l('Exclude','بدون إقامة'),simple:l('Simple','بسيطة'),comfort:l('Comfort','مريحة'),premium:l('Premium','فاخرة')}
  function field(key){
    return {value:trip[key],onChange:e=>set(normalize({...trip,[key]:key==='stay'?e.target.value:Number(e.target.value)}))}
  }
  const options=max=>Array.from({length:max},(_,i)=><option key={i} value={i+1}>{number(i+1)}</option>)
  return <section className="budget" tabIndex={-1}>
    <h3>{l('Estimated budget','الميزانية التقديرية')}</h3>
    {set?<div className="preferences">
      <label>{l('Travelers','المسافرون')}<select {...field('people')}>{options(30)}</select></label>
      <label>{l('Days','الأيام')}<select {...field('days')}>{options(60)}</select></label>
      <label>{l('Stay','الإقامة')}<select {...field('stay')}>{Object.entries(stays).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
      <label><input type="checkbox" checked={trip.transport} onChange={e=>set({...trip,transport:e.target.checked})}/>
        {l('Include local transport','احتساب التنقّل المحلي')}</label>
    </div>:<p>{l('Travelers','المسافرون')} {number(trip.people)} · {stays[trip.stay]} · {trip.transport?l('With local transport','مع التنقّل المحلي'):l('Excludes transport','بدون تنقّل')}</p>}
    <div className="cost-line">{l('Activities','الأنشطة')}<span>{show(b.activities)}</span></div>
    <div className="cost-line">{l('Stay','الإقامة')} · {number(b.rooms)} {l('rooms','غرف')} × {number(b.nights)} {l('nights','ليالٍ')}<span>{money(b.lodging)}</span></div>
    <div className="cost-line">{l('Local transport','التنقّل المحلي')}<span>{money(b.travel)}</span></div>
    <div aria-live="polite" aria-atomic="true">
      {b.missing>0 && <p className="unknown">{l('Unpriced visits excluded','زيارات بلا سعر مستبعدة من الحساب')} ({number(b.missing)})</p>}
      <div className="cost-line total">{b.missing?l('Known subtotal','المجموع الجزئي'):l('Estimated total','التكلفة التقديرية')}<strong key={b.total}>{show(b.total)}</strong></div>
      <div className="cost-line">{l('Per traveler','للفرد')}<span>{show(b.each)}</span></div>
    </div>
    <p>{l('Planning allowances only. Actual fees and rates vary.','مبالغ للتخطيط فقط. تختلف الرسوم والأسعار الفعلية.')}</p>
    <small>{trip.stay!=='none' && <>{money(pricing.rooms[trip.stay])} {l('per room per night, up to','للغرفة في الليلة، بحد أقصى')} {number(pricing.occupancy)} {l('guests.','من النزلاء.')} </>}
      {money(pricing.transportPerDay)} {l('per group per day if transport is included. Excludes meals and travel between cities.','للمجموعة يوميًا عند احتساب التنقّل. لا يشمل الطعام والسفر بين المدن.')}</small>
  </section>
}
