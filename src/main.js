import './style.css'
import {createLobby} from './scene.js'
import {missions,simulationUrl} from './missions.js'

const held=new Set()
const inputs={KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
const classroom=document.querySelector('.classroom-stage')
const heroModelStatus=document.querySelector('.hero-model-status')
import('./hero-model.js')
 .then(({createHeroModel})=>createHeroModel(document.querySelector('.hero-model-view')))
 .catch(error=>{
  console.error('Failed to initialize the 3D school model.',error)
  if(heroModelStatus){
   heroModelStatus.dataset.state='error'
   heroModelStatus.textContent='학교 모델 로딩 모듈을 불러오지 못했습니다. 브라우저 콘솔을 확인해 주세요.'
   heroModelStatus.hidden=false
  }
 })
let lobby
let inClassroom=false
new IntersectionObserver(([entry])=>{
 inClassroom=entry.intersectionRatio>=.5
 if(!inClassroom)held.clear()
},{threshold:.5}).observe(classroom)

window.addEventListener('keydown',e=>{
 if(!inClassroom || e.altKey || e.metaKey || e.ctrlKey)return
 if(e.code==='KeyE' || e.code==='Enter' || e.code==='Space'){
  if(e.target.closest('button,a,input,textarea') && e.code!=='KeyE')return
  e.preventDefault()
  if(e.repeat)return
  // E inside a zone that has a simulation opens it; other zones keep plain selection.
  const url=e.code==='KeyE'&&lobby?simulationUrl(lobby.nearbyIndex()):null
  if(url){held.clear();window.location.assign(url);return}
  lobby?.selectNearby()
  return
 }
 if(!inputs[e.code])return
 if(document.activeElement.matches('button,a'))document.activeElement.blur()
 if(!e.repeat)lobby?.cancelWalk()
 e.preventDefault();held.add(e.code)
})
window.addEventListener('keyup',e=>held.delete(e.code))
window.addEventListener('blur',()=>held.clear())
document.addEventListener('visibilitychange',()=>held.clear())
function direction(){
 let x=0,z=0
 for(const code of held){x+=inputs[code][0];z+=inputs[code][1]}
 return [Math.sign(x),Math.sign(z)]
}
const cards=missions.map(({label},index)=>{
 const button=document.createElement('button')
 button.type='button';button.setAttribute('aria-label',label)
 button.addEventListener('click',()=>lobby?.walkTo(index))
 document.querySelector('.classroom-stage nav').append(button)
 return button
})
function startLobby(){
 lobby=createLobby(classroom.querySelector('canvas'),direction,cards,classroom.querySelector('.mission-hint'))
}
document.fonts.load('100px "Classroom Chalk"',missions.map(m=>m.label).join('')).then(startLobby,startLobby)
