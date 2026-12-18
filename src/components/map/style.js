export const relief = {
  type:'image', url:'/maps/relief.webp',
  coordinates:[[12,42],[49,42],[49,12],[12,12]]
}
export const shading = {
  id:'relief', source:'relief', type:'raster',
  paint:{'raster-opacity':['interpolate',['linear'],['zoom'],4,.78,6,.67,7,.32,8,.1,9,0],'raster-fade-duration':0}
}
const source = { type: 'geojson', data: '/maps/egypt.geojson', tolerance: 0.15, maxzoom: 9 }
const line = (id, type, color, width, opacity = 1) => ({
  id, type:'line', source:'atlas', filter:['==','kind',type],layout:{'line-join':'round'},
  paint:{ 'line-color':color, 'line-width':width, 'line-opacity':opacity }
})
const fill = (id, color) => ({
  id, type:'fill', source:'atlas', filter:['==','kind',id], paint:{'fill-color':color}
})
export const style = {
  version:8,
  sources:{atlas:source},
  layers:[
    { id:'sea', type:'background', paint:{'background-color':'#205555'} },
    line('shore','land','#92c9bc',6,.22),
    line('outer-coast','egypt','#88bdb3',16,.12),
    line('inner-coast','egypt','#88bdb3',7,.28),
    fill('land','#c9b99e'),
    line('border','land','#977f62',.8),
    fill('egypt','#e5dccb'),
    line('outline','egypt','#f6eede',1.25),
    fill('lake','#427c77'),
    line('bank','river','#93b5a0',4,.45),
    line('nile','river','#367f79',['interpolate',['linear'],['zoom'],4,1,7,2.2,9,3]),
    { ...line('claim','dispute','#686b60',1),
      paint:{'line-color':'#686b60','line-opacity':.72,'line-width':1,'line-dasharray':[3,3]} }
  ]
}
