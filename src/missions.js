export const missions = [
  {id:'fire', label:'화재', url:'https://starturtle2.github.io/fire-escape/'},
  {id:'extinguisher', label:'소화기', url:'https://parksarang0807-coder.github.io/react-web-deploy/'},
  {id:'earthquake', label:'지진', url:'https://hixbox-earthquake.zipgajabb.chatgpt.site'},
  {id:'flood', label:'홍수', url:'https://yugyeong050913.github.io/HIXBOX-flood/'}
]

// Simulation link for the zone the student is standing in, or null.
export function simulationUrl(index){
 return missions[index]?.url ?? null
}
