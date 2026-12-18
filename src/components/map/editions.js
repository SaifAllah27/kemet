import chapters from '../../data/chapters.json' with {type:'json'}
const symbols={
  'red-sea':'M2 6Q6 2 11 6T20 6 M2 11Q6 7 11 11T20 11 M2 16Q6 12 11 16T20 16',
  mediterranean:'M2 17H20 M5 14L11 3V14Z M14 7L18 14H14Z',
  cairo:'M1 18L10 3L19 18Z M10 3L13 18',
  fayoum:'M2 17Q11 1 20 17 M2 13Q11 22 20 13',
  delta:'M11 20V13L3 3 M11 13L19 3 M11 13V3',
  suez:'M6 2V20 M16 2V20 M2 6H20 M2 16H20'
}
export const editions = {
  sinai: {
    key:'dahab', number:'01', title:'Sinai', category:'Coast',
    copy:'Rocky peaks meet the clear blue shallows of the Gulf of Aqaba.',
    alt:'The mountains and turquoise shoreline at Dahab',
    author:'Middle East Minorities', version:'4.0', source:'Turquoise_sea_and_coastal_mountains,_Dahab,_South_Sinai,_Egypt,_2025.jpg',
    path:'M2 10Q5 7 8 10T14 10T20 10 M2 15Q5 12 8 15T14 15T20 15 M6 6a5 5 0 0 1 10 0'
  },
  'western-desert': {
    key:'siwa', number:'02', title:'Western Desert', category:'Oasis',
    copy:'Beyond the dunes, palm groves trace the edge of the Siwa Oasis.',
    alt:'Rock formations and distant palm groves at Siwa',
    author:'Vyacheslav Argenberg', version:'4.0', source:'Siwa_Oasis,_Sahara_Desert,_Libyan_Desert,_Egypt.jpg',
    path:'M1 16L7 9L12 14L16 10L21 16Z M15 5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M2 19H20'
  },
  nile: {
    key:'luxor', number:'03', title:'Nile Valley', category:'Heritage',
    copy:'The Nile winds past temple courtyards and the carved columns of Karnak.',
    alt:'Carved sandstone columns at Karnak in Luxor',
    author:'Tim Adams', version:'3.0', source:'Columns_at_Hypostyle_hall_of_Karnak_Temple_in_Luxor_Egypt.jpg',
    path:'M3 3H19L17 7H5Z M6 7V17M11 7V17M16 7V17 M3 18H19'
  },
  ...Object.fromEntries(Object.entries(chapters).map(([id,chapter])=>[id,{
    ...chapter,path:symbols[id]
  }]))
}
export function coordinates([lon,lat]) {
  return lat.toFixed(3) + '° N  ·  ' + lon.toFixed(3) + '° E'
}
