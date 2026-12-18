// Position controls in screen space. A fine line connects displaced controls to the source point.
export function placeControls(map,markers){
  const {clientWidth:w,clientHeight:h}=map.getContainer()
  const controls=markers.filter(m=>m.getElement().matches('button'))
  const boxes=[[-1,-1,105,84],[w-70,-1,w,146],[0,h-38,w,h]]
  const points=controls.map(m=>map.project(m.getLngLat()))
  const sizes=controls.map(m=>m.getElement().firstChild.offsetWidth)
  const intersects=([x,y,u,v])=>boxes.some(([a,b,c,d])=>x<c&&u>a&&y<d&&v>b)
  function slot(p,wide,high){
    for(let r=0;r<Math.max(w,h);r+=8){
      const count=Math.max(1,Math.ceil(r*.65))
      for(let k=0;k<count;k++){
        const angle=2*Math.PI*k/count
        const x=Math.round(p.x+r*Math.sin(angle)),y=Math.round(p.y-r*Math.cos(angle))
        const rect=[x-wide/2,y-high/2,x+wide/2,y+high/2]
        if(rect[0]<3||rect[1]<3||rect[2]>w-3||rect[3]>h-3||intersects(rect))continue
        boxes.push(rect)
        return [x-p.x,y-p.y]
      }
      if(r>(controls.length>12?72:180))break
    }
  }
  controls.forEach((marker,i)=>{
    const node=marker.getElement(),p=points[i]
    const national=node.classList.contains('region')
    const detailed=node.classList.contains('site')
    const labelled=national||detailed||controls.length<=8
    const inFrame=p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h
    const preferred=labelled&&inFrame&&slot(p,sizes[i]+(national?26:12),national?36:48)
    const offset=preferred||(inFrame&&slot(p,34,34))||[0,0]
    const [x,y]=offset
    node.classList.toggle('named',!!preferred)
    node.classList.toggle('condensed',!preferred)
    const prior=marker.getOffset()
    if(Math.abs(prior.x-x)>.5||Math.abs(prior.y-y)>.5)marker.setOffset(offset)
    const line=node.querySelector('b')
    line.style.width=Math.hypot(x,y)+'px'
    line.style.transform='rotate('+Math.atan2(-y,-x)+'rad)'
  })
}
