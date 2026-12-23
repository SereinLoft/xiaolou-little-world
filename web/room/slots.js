// Paths in this scene registry are same-origin only. The wardrobe is optional.
const root=new URL('../',import.meta.url)
export const site=path=>new URL(path.replace(/^\//,''),root).href
let pending
async function read(file){
  // No time limit: on a first visit, preparing the graphics can hold up the page for longer than any sensible one.
  const r=await fetch(file,{cache:'no-store'})
  if(r.status===404)return null
  if(!r.ok)throw Error('Model configuration unavailable')
  return r.json()
}
function registry(){
  return pending??=read(site('model/figures.json'))
}
export async function roomSlot(){
  const slots=await registry()
  return slots?.room
}
const original='/shrine/model/xiaolou-winter.glb'
// The visitor's walking figure is "visitor" in figures.json. Without one it wears her outing model.
export async function outingSlot(visitor=false){
  let slots
  try{slots=await registry()}catch{console.warn('出门模型配置不可用，沿用默认模型')}
  const slot=visitor&&slots?.visitor||slots?.outing
  const file=slot?.file||original
  const ok=typeof file==='string'&&/^(?:\/(?:model|shrine\/model)\/)?[a-zA-Z0-9_-][a-zA-Z0-9_./-]*\.glb$/i.test(file)&&!file.includes('..')&&!file.includes('//')
  return {url:site(!ok?original:file.startsWith('/')?file:'model/'+file),rig:'glb',
    height:Number.isFinite(slot?.height)&&slot.height>0?slot.height:1.1,
    facing:Number.isFinite(slot?.facing)?slot.facing:0,
    ...(slot?.clips?{clips:slot.clips}:{}),
    ...(Number.isFinite(slot?.sitOffset)?{sitOffset:slot.sitOffset}:{})}
}
