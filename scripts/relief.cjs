// Source is the Natural Earth SR_50M geographic grid, 30 pixels per degree.
// The output matches the Mercator image corners in style.js.
const sharp = require('../node_modules/.tools/node_modules/sharp')
const width = 1110
const height = 1024
const rad = Math.PI / 180
const mercator = lat => Math.asinh(Math.tan(lat * rad))
async function prepare() {
  const source = await sharp('node_modules/relief/SR_50M.tif')
    .extract({left:5760,top:1440,width,height:900}).greyscale().raw().toBuffer()
  const data = Buffer.alloc(width * height * 4)
  for(let y=0;y<height;y++){
    const m = mercator(42) + (mercator(12)-mercator(42)) * (y+.5)/height
    const row = 30*(42-Math.atan(Math.sinh(m))/rad)-.5
    const j = Math.max(0, Math.min(898,Math.floor(row)))
    const weight = Math.max(0,Math.min(1,row-j))
    for(let x=0;x<width;x++){
      const offset = j*width+x
      const delta = source[offset]*(1-weight)+source[offset+width]*weight-206
      const i = (y*width+x)*4
      data.writeUIntBE(delta<0?0x573d23:0xfffdf1,i,3)
      data[i+3] = Math.min(180,12*Math.round(Math.abs(delta)*(delta<0?3:5)/12))
    }
  }
  await sharp(data,{raw:{width,height,channels:4}}).webp({lossless:true,effort:5}).toFile('public/maps/relief.webp')
}
prepare()
