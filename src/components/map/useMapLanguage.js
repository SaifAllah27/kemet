import {useEffect} from 'react'

// Update HTML controls in place. Rebuilding a map would discard the camera.
export function useMapLanguage(root,tr){
  useEffect(()=>{
    const map=root.current
    const arabic=tr('Map')!=='Map'
    for(const [key,label] of [['canvas','Map'],['ctrl-zoom-in','Zoom in'],['ctrl-zoom-out','Zoom out']]){
      const node=map.querySelector('.maplibregl-'+key)
      if(!node)continue
      node.setAttribute('aria-label',tr(label))
      const icon=node.querySelector('span')
      if(icon) icon.title=tr(label)
    }
    for(const [key,label] of [['desktop','اضغط Ctrl أو ⌘ مع التمرير لتكبير الخريطة وتصغيرها'],['mobile','استخدم إصبعين لتحريك الخريطة']]){
      const node=map.querySelector('.maplibregl-'+key+'-message')
      if(node){
        node.dataset.original??=node.textContent
        node.textContent=arabic?label:node.dataset.original
      }
    }
  },[root,tr])
}
