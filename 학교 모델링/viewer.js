import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const viewer=document.querySelector('#viewer');
const status=document.querySelector('#status');
try {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.02;
  renderer.domElement.tabIndex=0;
  renderer.domElement.setAttribute('aria-label','학교 외부 3D 모델. 방향키로 회전, 더하기와 빼기 키로 확대 및 축소');
  viewer.append(renderer.domElement);
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(34,1,.1,1500);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enablePan=false;
  controls.enableDamping=false;
  controls.minPolarAngle=.08;
  controls.maxPolarAngle=1.52;
  const hemisphere=new T.HemisphereLight(0xfff7e6,0xb0ad9e,1.55);
  const sun=new T.DirectionalLight(0xfff4de,2.65);
  sun.position.set(-60,100,35);
  const fill=new T.DirectionalLight(0xf0ffff,.57);
  fill.position.set(30,45,-45);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,far:220});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00017;
  sun.shadow.normalBias=.12;
  sun.shadow.intensity=.3;
  scene.add(hemisphere,sun,fill);

  let model, initial;
  const draw=()=>renderer.render(scene,camera);
  controls.addEventListener('change',draw);
  function reset(){
    if(!initial)return;
    camera.position.copy(initial.position);
    controls.target.copy(initial.target);
    controls.update();
    draw();
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=viewer;
    if(!w||!h)return;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    if(initial) fit();
    draw();
  }
  function fit(){
    const aspect=Math.min(camera.aspect,1.3);
    const distance=initial.baseDistance*Math.max(1,1.35/aspect);
    initial.position.copy(initial.direction).multiplyScalar(distance).add(initial.target);
    controls.maxDistance=distance*2.4;
  }
  document.querySelector('#reset').addEventListener('click',reset);
  renderer.domElement.addEventListener('keydown',event=>{
    if(!initial || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(event.key))return;
    event.preventDefault();
    const offset=camera.position.clone().sub(controls.target);
    const orbit=new T.Spherical().setFromVector3(offset);
    if(event.key==='ArrowLeft')orbit.theta-=.12;
    if(event.key==='ArrowRight')orbit.theta+=.12;
    if(event.key==='ArrowUp')orbit.phi-=.08;
    if(event.key==='ArrowDown')orbit.phi+=.08;
    if(['+','='].includes(event.key))orbit.radius*=.88;
    if(event.key==='-')orbit.radius/=.88;
    camera.position.setFromSpherical(orbit).add(controls.target);
    controls.update();
  });
  new ResizeObserver(resize).observe(viewer);
  resize();

  new GLTFLoader().load('./school.glb',gltf=>{
    model=gltf.scene;
    model.traverse(mesh=>{
      if(!mesh.isMesh)return;
      mesh.castShadow=!['grass','stripe','pavement','road','chalk','court','courtBlue','courtGreen'].includes(mesh.material.name);
      mesh.receiveShadow=true;
    });
    scene.add(model);
    renderer.shadowMap.needsUpdate=true;
    const bounds=new T.Box3().setFromObject(model);
    const target=bounds.getCenter(new T.Vector3());
    target.y=bounds.min.y-1; target.x-=1; target.z+=8;
    const size=bounds.getSize(new T.Vector3());
    initial={target,position:new T.Vector3(),direction:new T.Vector3(-.82,.69,1).normalize(),baseDistance:Math.max(size.x,size.z)*1.13};
    controls.minDistance=Math.max(size.x,size.z)*.18;
    fit();
    reset();
    status.hidden=true;
    // Browser verification can read the same values used by OrbitControls.
    Object.defineProperty(window,'schoolPreview',{get:()=>({position:camera.position.toArray(),target:controls.target.toArray(),faces:renderer.info.render.triangles})});
  },undefined,error=>{
    status.textContent='학교 모델을 열 수 없습니다. 미리보기 실행 파일로 다시 열어 주세요.';
    console.error(error);
  });
} catch(error){
  status.textContent='이 브라우저에서 3D 미리보기를 시작하지 못했습니다.';
  console.error(error);
}
