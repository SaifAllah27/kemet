import {useLocale} from '../../i18n/Locale'
import {towns,sites,groups} from './catalog'
import {editions} from './editions'
import {interests} from '../../data/interests'
import guides from '../../data/guides.json'
import {Allowance} from '../../trip/Budget.jsx'
import {useTrip} from '../../trip/Trip'
import {useAttraction} from '../attractions/AttractionPanel'

export function Coverage({items}){
  const {l,number}=useLocale()
  const more=items.filter(s=>s.experience).length
  return <span className="coverage">{l('Mapped visits','زيارات على الخريطة')} {number(items.length-more)} · {l('Other experiences','تجارب إضافية')} {number(more)}</span>
}
export function Browse({rows,choose,map,failed}){
  const {l,t,number}=useLocale()
  const trip=useTrip(),open=useAttraction()
  return <div className="gazetteer">
    {rows.map(item=>{
      const regional=item.kind==='Region', site=!!item.destinationId
      const region=groups.find(g=>g.id===(item.regionId||item.id)), chapter=editions[region.id]
      const places=regional?towns.filter(p=>p.regionId===item.id):[towns.find(p=>p.id===(item.destinationId||item.id))]
      const contents=sites.filter(s=>places.some(p=>s.destinationId===p.id))
      const themes=interests.filter(i=>places.some(p=>i.matches.includes(p.id)))
      const photo=regional?(chapter.image?chapter.image+'-360':chapter.key+'-320'):site?item.specific&&item.photo+'-360':guides[item.id].hero+'-360'
      const parent=item.anchorId&&sites.find(s=>s.id===item.anchorId)
      const saved=trip.ids.includes(item.id)
      return <article key={item.id} style={{'--local':'var(--'+region.accent+')'}} className={photo?'illustrated':'written'}>
        {photo&&<img loading="lazy" src={'/images/'+photo+'.webp'} alt=""/>}
        <div>
          <small>{regional?chapter.number+' / '+t(chapter.category):t(item.kind)+' · '+t(parent?.name||(site?places[0].name:chapter.title))}</small>
          <h3>{t(item.name)}</h3>
          <p>{t(regional?chapter.copy:item.description)}</p>
          {site?<p>{t(item.duration)} · <Allowance site={item}/></p>:<>
            <p>{themes.map(x=>t(x.name)).join(' · ')}</p>
            <div>{regional&&<>{t('Destinations')} {number(places.length)} · </>}<Coverage items={contents}/></div>
          </>}
          <div className="entry-links">
            <button onClick={()=>site?open(item):choose(item)}>{item.experience?l('Experience details ↗','تفاصيل التجربة ↗'):site?t('Attraction details ↗'):regional?l('Explore region','استكشف المنطقة'):l('Explore destination','استكشف الوجهة')}</button>
            {!failed&&!item.experience&&<button onClick={()=>map(item)}>{t('View on map')}</button>}
            {site&&<button aria-pressed={saved} onClick={()=>trip.toggle(item.id)}>{saved?l('Remove from My Trip','حذف من رحلتي'):t('Add to My Trip')}</button>}
          </div>
        </div>
      </article>
    })}
  </div>
}
