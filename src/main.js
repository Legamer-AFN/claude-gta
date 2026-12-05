import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import "./style.css";

const root = document.querySelector("#game");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd3e8);
scene.fog = new THREE.Fog(0x9bd3e8, 170, 850);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 1800);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc9edff, 0x52616b, 1.7));
const sun = new THREE.DirectionalLight(0xffe0b0, 3.2);
sun.position.set(-180, 260, 100);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -260;
sun.shadow.camera.right = 260;
sun.shadow.camera.top = 260;
sun.shadow.camera.bottom = -260;
scene.add(sun);

const mat = (color, roughness = 0.82, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const asphalt = mat(0x252d34);
const sidewalk = mat(0x9a9b91);
const sand = mat(0xd9bd8e);
const oceanMat = new THREE.MeshStandardMaterial({ color: 0x168eae, roughness: 0.27, metalness: 0.18 });
const roadLine = new THREE.MeshBasicMaterial({ color: 0xe9e3ca });
const buildingMats = [0xe8d8c2,0xd7e0df,0xe7bfa1,0xc5d4d8,0xf0e9d8,0xb6c9c8,0xd7c9b8].map(c=>mat(c));
const glass = new THREE.MeshStandardMaterial({ color: 0x6da2b2, roughness: 0.22, metalness: 0.35 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1500,1500), mat(0x78966c));
ground.rotation.x = -Math.PI/2;
ground.position.y = -0.12;
ground.receiveShadow = true;
scene.add(ground);

const ocean = new THREE.Mesh(new THREE.PlaneGeometry(1500, 480), oceanMat);
ocean.rotation.x = -Math.PI/2;
ocean.position.set(0, -0.18, -590);
scene.add(ocean);
const beach = new THREE.Mesh(new THREE.PlaneGeometry(1500, 75), sand);
beach.rotation.x = -Math.PI/2;
beach.position.set(0, -0.08, -335);
scene.add(beach);

const city = new THREE.Group();
scene.add(city);
function box(parent, size, material, position, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function makeBuilding(x,z,w,d,h,index) {
  const group = new THREE.Group();
  group.position.set(x,0,z);
  city.add(group);
  const body = box(group,[w,h,d],buildingMats[index%buildingMats.length],[0,h/2,0]);
  const floors = Math.max(2,Math.floor(h/4));
  for(let f=1;f<floors;f++){
    const y=f*4;
    for(let side=-1;side<=1;side+=2){
      const windows = Math.max(2,Math.floor(w/4));
      for(let n=0;n<windows;n++){
        const wx=-w/2+2+(w-4)*(n/Math.max(1,windows-1));
        box(group,[1.15,1.65,0.12],glass,[wx,y,side*(d/2+0.07)],false);
      }
    }
  }
  box(group,[w+0.8,0.7,d+0.8],mat(0xece7dc),[0,h+0.3,0],false);
  if(h>35 && index%3===0) box(group,[w*0.55,1.1,d*0.55],mat(0x91b6b5),[0,h+1.1,0],false);
  return body;
}

const roadRects = [];
function road(x,z,w,d) {
  box(city,[w,0.08,d],asphalt,[x,0,z],false);
  roadRects.push({x,z,w,d});
  if(w>d){
    for(let px=x-w/2+8;px<x+w/2-4;px+=15) box(city,[7,0.035,0.22],roadLine,[px,0.06,z],false);
  } else {
    for(let pz=z-d/2+8;pz<z+d/2-4;pz+=15) box(city,[0.22,0.035,7],roadLine,[x,0.06,pz],false);
  }
}
const block = 86;
for(let z=-270;z<=250;z+=block){
  road(0,z,940,15);
  for(let x=-430;x<=430;x+=block){
    if(Math.abs(x)<48 && Math.abs(z)<48) continue;
    const w=30+((Math.abs(x*7+z*3)%24));
    const d=28+((Math.abs(z*5-x)%25));
    const h=12+((Math.abs(x*13+z*9)%10))*4;
    makeBuilding(x+(x>0?-23:23),z+(z>0?-22:22),w,d,h,Math.abs(Math.floor(x+z))%buildingMats.length);
    box(city,[w+7,0.25,d+7],sidewalk,[x+(x>0?-23:23),0.02,z+(z>0?-22:22)],false);
  }
}
for(let x=-430;x<=430;x+=block) road(x,0,15,620);

const boulevard = mat(0x353c42);
box(city,[940,0.1,24],boulevard,[0,0.04,-325],false);
for(let x=-460;x<460;x+=12) box(city,[5,0.04,0.25],roadLine,[x,0.11,-325],false);

// A recognizable, original coastal skyline landmark.
const tower = new THREE.Group();
tower.position.set(-145,0,-170);
city.add(tower);
box(tower,[34,76,30],mat(0xf1dfc5),[0,38,0]);
box(tower,[36,2,32],mat(0xfaf0df),[0,77,0]);
for(let y=8;y<72;y+=8) box(tower,[34.3,1.5,30.3],glass,[0,y,0],false);

const palmTrunk = mat(0x8b6846);
const palmLeaf = mat(0x2d7654);
function palm(x,z,scale=1){
  const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(scale); scene.add(g);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,7,7),palmTrunk); trunk.position.y=3.5; trunk.castShadow=true; g.add(trunk);
  for(let i=0;i<7;i++){
    const leaf=new THREE.Mesh(new THREE.ConeGeometry(.42,5,5),palmLeaf);
    leaf.position.set(Math.cos(i*Math.PI*2/7)*1.5,7.1,Math.sin(i*Math.PI*2/7)*1.5);
    leaf.rotation.z=-Math.PI/2.5; leaf.rotation.y=i*Math.PI*2/7; g.add(leaf);
  }
}
for(let x=-470;x<=470;x+=25){ palm(x,-285,0.9); palm(x,-350,0.75); }

const car = new THREE.Group();
scene.add(car);
const carPaint = new THREE.MeshStandardMaterial({color:0xc64e38,roughness:0.28,metalness:0.48});
const dark = mat(0x17232b,0.35,0.25);
box(car,[2.25,0.62,4.35],carPaint,[0,0.8,0]);
box(car,[1.72,0.72,2.1],glass,[0,1.42,-0.18]);
box(car,[2.18,0.16,1.1],dark,[0,1.03,1.55]);
for(const x of [-0.86,0.86]) for(const z of [-1.42,1.42]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(0.43,0.43,0.28,18),dark);
  wheel.rotation.z=Math.PI/2; wheel.position.set(x,0.48,z); wheel.castShadow=true; car.add(wheel);
}
for(const x of [-0.72,0.72]){
  box(car,[0.42,0.2,0.08],mat(0xffe4a4),[x,0.9,-2.2],false);
  box(car,[0.42,0.2,0.08],mat(0xb72d25),[x,0.9,2.2],false);
}
car.position.set(0,0,28);

const key = new Set();
addEventListener("keydown",e=>{key.add(e.code); if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();});
addEventListener("keyup",e=>key.delete(e.code));
const speedEl=document.querySelector("#speed");
const gearEl=document.querySelector("#gear");
const toast=document.querySelector("#toast");
const minimap=document.querySelector("#minimap");
const mapCtx=minimap.getContext("2d");
let velocity=0, steering=0, heading=0, kmh=0, paused=false, elapsed=0;
let physicsWorld;
await RAPIER.init();
physicsWorld=new RAPIER.World({x:0,y:-9.81,z:0});
const floorBody=physicsWorld.createRigidBody(RAPIER.RigidBodyDesc.fixed());
physicsWorld.createCollider(RAPIER.ColliderDesc.cuboid(750,0.1,750),floorBody);
const chassis=physicsWorld.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0,0.8,28));
physicsWorld.createCollider(RAPIER.ColliderDesc.cuboid(1.12,0.55,2.17),chassis);
document.querySelector("#loading").classList.add("hidden");
toast.textContent="BIENVENUE À COASTLINE";
setTimeout(()=>toast.classList.add("fade"),2600);

const clock=new THREE.Clock();
const cameraTarget=new THREE.Vector3();
const desiredCamera=new THREE.Vector3();
function drawMap(){
  const w=minimap.width,h=minimap.height;
  mapCtx.clearRect(0,0,w,h);
  mapCtx.fillStyle="#101e29";mapCtx.fillRect(0,0,w,h);
  mapCtx.strokeStyle="#657782";mapCtx.lineWidth=3;
  for(let p=-500;p<=500;p+=86){
    mapCtx.beginPath();mapCtx.moveTo(w/2+p*0.23,0);mapCtx.lineTo(w/2+p*0.23,h);mapCtx.stroke();
    mapCtx.beginPath();mapCtx.moveTo(0,h/2+p*0.23);mapCtx.lineTo(w,h/2+p*0.23);mapCtx.stroke();
  }
  mapCtx.fillStyle="#167d9d";mapCtx.fillRect(0,0,w,18);
  mapCtx.save();mapCtx.translate(w/2,h/2);mapCtx.rotate(-heading);
  mapCtx.fillStyle="#f1b58b";mapCtx.beginPath();mapCtx.moveTo(0,-7);mapCtx.lineTo(5,6);mapCtx.lineTo(0,3);mapCtx.lineTo(-5,6);mapCtx.closePath();mapCtx.fill();
  mapCtx.restore();
}
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),0.04);
  if(!paused){
    elapsed+=dt;
    const forward=(key.has("KeyW")||key.has("ArrowUp"))?1:0;
    const reverse=(key.has("KeyS")||key.has("ArrowDown"))?1:0;
    const steer=(key.has("KeyA")||key.has("ArrowLeft")?-1:0)+(key.has("KeyD")||key.has("ArrowRight")?1:0);
    const handbrake=key.has("Space");
    const boost=key.has("ShiftLeft")||key.has("ShiftRight");
    const acceleration=boost?29:19;
    if(forward) velocity+=acceleration*dt;
    else if(reverse) velocity-=22*dt;
    else velocity*=Math.pow(handbrake?0.86:0.975,dt*60);
    velocity=Math.max(-17,Math.min(boost?48:37,velocity));
    if(handbrake) velocity*=Math.pow(0.985,dt*60);
    const steerTarget=steer*(0.68+Math.min(Math.abs(velocity)/35,0.35));
    steering=THREE.MathUtils.damp(steering,steerTarget,4.8,dt);
    heading+=steering*(velocity/16)*dt;
    const forwardVec=new THREE.Vector3(Math.sin(heading),0,-Math.cos(heading));
    car.position.addScaledVector(forwardVec,velocity*dt);
    car.position.x=THREE.MathUtils.clamp(car.position.x,-480,480);
    car.position.z=THREE.MathUtils.clamp(car.position.z,-410,410);
    car.rotation.y=heading;
    chassis.setNextKinematicTranslation({x:car.position.x,y:0.8,z:car.position.z});
    chassis.setNextKinematicRotation({x:0,y:Math.sin(heading/2),z:0,w:Math.cos(heading/2)});
    physicsWorld.step();
    kmh=Math.abs(velocity)*3.6;
    speedEl.textContent=Math.round(kmh).toString().padStart(3,"0");
    gearEl.textContent=velocity < -0.5 ? "R" : velocity < 0.5 ? "N" : boost ? "S" : "D";
    const day=(Math.sin(elapsed*0.025)+1)/2;
    sun.intensity=1.1+day*2.2;
    scene.background.setHSL(0.55,0.42,0.28+day*0.35);
    scene.fog.color.copy(scene.background);
    sun.position.set(Math.cos(elapsed*0.025)*220,100+day*200,100);
  }
  const behind=new THREE.Vector3(Math.sin(heading)*10,6.2,Math.cos(heading)*10);
  desiredCamera.copy(car.position).add(behind);
  desiredCamera.y+=1.2;
  camera.position.lerp(desiredCamera,1-Math.pow(0.001,dt));
  cameraTarget.copy(car.position).add(new THREE.Vector3(0,1.2,0));
  camera.lookAt(cameraTarget);
  drawMap();
  renderer.render(scene,camera);
}
animate();

document.querySelector("#pause").addEventListener("click",()=>{
  paused=!paused;
  document.querySelector("#pause").textContent=paused?"REPRENDRE":"PAUSE";
  document.querySelector("#pause-screen").classList.toggle("visible",paused);
});
document.querySelector("#resume").addEventListener("click",()=>{
  paused=false;
  document.querySelector("#pause").textContent="PAUSE";
  document.querySelector("#pause-screen").classList.remove("visible");
});
document.querySelector("#reset").addEventListener("click",()=>{
  car.position.set(0,0,28);heading=0;velocity=0;steering=0;
});
addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
