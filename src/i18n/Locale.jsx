import { createContext, useContext, useLayoutEffect, useMemo, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { translate } from './translate'
import './locale.css'

const Locale = createContext(null)
export const useLocale = () => useContext(Locale)
export function LanguageSwitch(){
  const {ar,toggle} = useLocale()
  return <button type="button" className="language" dir="ltr" aria-label={ar?'Switch to English':'التبديل إلى العربية'} onClick={toggle}>
    <span aria-current={!ar}>EN</span><span aria-hidden="true">/</span><span aria-current={ar}>AR</span>
  </button>
}
export function LocaleProvider({children}){
  const [ar,set]=useState(()=>{try{return localStorage.getItem('kemet.language')==='ar'}catch{return false}})
  const value=useMemo(()=>{
    const locale=ar?'ar-EG':'en-EG'
    const number=new Intl.NumberFormat(locale,{maximumFractionDigits:2})
    const currency=new Intl.NumberFormat(locale,{style:'currency',currency:'EGP',minimumFractionDigits:0,maximumFractionDigits:2})
    return {ar,l:(en,arabic)=>ar?arabic:en,t:ar?translate:s=>s,number:number.format,money:currency.format,toggle:()=>set(old=>!old)}
  },[ar])
  useLayoutEffect(()=>{
    const lang=ar?'ar':'en'
    document.documentElement.lang=lang
    document.documentElement.dir=ar?'rtl':'ltr'
    try{localStorage.setItem('kemet.language',lang)}catch{/* session only */}
    let active=true
    document.fonts.ready.then(()=>{if(active)ScrollTrigger.refresh()})
    return ()=>{active=false}
  },[ar])
  return <Locale.Provider value={value}>{children}</Locale.Provider>
}
