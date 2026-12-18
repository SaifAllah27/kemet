import pricing from '../data/pricing.json' with {type:'json'}
import sites from '../data/attractions.json' with {type:'json'}

export const defaults={ids:[],people:1,days:2,stay:'simple',transport:false}
const byId=new Map(sites.map(site=>[site.id,site]))
export const rate=site=>pricing.rules.find(rule=>rule.id===site.priceRuleId)
const valid=(n,max,fallback)=>Number.isInteger(n)&&n>0&&n<=max?n:fallback
export function normalize(raw){
  const ids=Array.isArray(raw?.ids)?raw.ids:[]
  return {
    ids:[...new Set(ids.filter(id=>byId.has(id)))],
    people:valid(raw?.people,30,defaults.people),
    days:valid(raw?.days,60,defaults.days),
    stay:typeof raw?.stay==='string' && (raw.stay==='none'||Object.hasOwn(pricing.rooms,raw.stay))?raw.stay:defaults.stay,
    transport:raw?.transport===true
  }
}
export const visitCost=(rule,people)=>rule==null?null:rule.amount*(rule.unit==='shared'?1:people)
export function budget(input){
  const {ids,people,days,stay,transport}=normalize(input)
  const nights=ids.length?days-1:0
  const rooms=ids.length&&stay!=='none'?Math.ceil(people/pricing.occupancy):0
  const lodging=nights*rooms*(pricing.rooms[stay]??0)
  const travel=ids.length&&transport?days*pricing.transportPerDay:0
  const costs=ids.map(id=>visitCost(rate(byId.get(id)),people))
  const known=costs.filter(n=>n!==null)
  const missing=ids.length-known.length
  const activities=known.reduce((a,b)=>a+b,0)
  const total=missing&&!known.length&&!lodging&&!travel?null:activities+lodging+travel
  return {nights,rooms,lodging,travel,missing,activities:missing&&!known.length?null:activities,total,each:total===null?null:total/people}
}
