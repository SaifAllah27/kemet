import arabic from './ar.json'
export function translate(value){
  if(typeof value!=='string') return value
  const key=value.trim()
  if(/^\d+\.\d+° N/.test(key))return '\u2066'+key+'\u2069'
  return Object.hasOwn(arabic,key) ? value.replace(key,arabic[key]) : value
}
const normalize = text=>text.trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670ـ]/g,'').replace(/ى/g,'ي')
export function matchesName(name,query){
  return [name,translate(name)].some(label=>normalize(label).includes(normalize(query)))
}
