import * as THREE from 'three';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x071116);scene.fog=new THREE.FogExp2(0x09191e,.035);
const camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,.1,150);camera.position.set(0,1.7,7);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.toneMapping=THREE.ACESFilmicToneMapping;document.querySelector('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9bbac2,0x101719,1));let sun=new THREE.DirectionalLight(0x9fc3cc,1.1);sun.position.set(-5,12,4);sun.castShadow=true;scene.add(sun);
let lamp=new THREE.SpotLight(0xd8f4ff,28,22,Math.PI/7,.5);lamp.position.copy(camera.position);lamp.target.position.set(0,1,-1);camera.add(lamp);camera.add(lamp.target);scene.add(camera);
const M=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function box(x,y,z,a,b,c,ma){let o=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),ma);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
box(0,-.35,0,32,.7,42,M(0x354248));box(0,5.4,0,32,.5,42,M(0x101a1e));
for(let x of [-16,16])box(x,2.5,0,.5,5,42,M(0x26353a));for(let z of [-21,21])box(0,2.5,z,32,5,.5,M(0x26353a));
for(let z of [-14,-7,0,7,14]){box(-7,2.4,z,18,4.8,.35,M(0x26353a));box(7,2.4,z+3,18,4.8,.35,M(0x26353a))}
for(let x of [-13,-1,13])for(let z of [-17,-9,-1,7,15])box(x,2.3,z,.45,4.6,.45,M(0x354248));
for(let [x,z] of [[-10,-11],[9,-4],[-10,5],[9,13]]){box(x,.75,z,2.5,1.5,1.2,M(0x101a1e));box(x,1.55,z,2.7,.12,1.3,M(0x52656a))}
let door=box(0,1.8,-18.8,2.6,3.6,.28,M(0x52656a,.4,.7));box(-2.5,1.8,-18.8,.25,3.8,.4,M(0x26353a));box(2.5,1.8,-18.8,.25,3.8,.4,M(0x26353a));
for(let [x,z] of [[0, -17],[-8,-4],[8,9]]){let l=new THREE.PointLight(0x8ab8c4,2,14);l.position.set(x,3.8,z);scene.add(l)}
let waterGeo=new THREE.PlaneGeometry(90,90,70,70),waterMat=new THREE.MeshStandardMaterial({color:0x17434b,roughness:.2,metalness:.2,transparent:true,opacity:.78}),water=new THREE.Mesh(waterGeo,waterMat);water.rotation.x=-Math.PI/2;water.position.y=.55;scene.add(water);let attr=waterGeo.attributes.position;
let monster=new THREE.Group();scene.add(monster);let flesh=M(0x182326);let torso=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.45,5,8),flesh);torso.position.y=1.5;torso.scale.set(.8,1.15,.7);monster.add(torso);let head=new THREE.Mesh(new THREE.SphereGeometry(.48,12,10),flesh);head.position.set(0,2.7,-.05);monster.add(head);
for(let x of [-.19,.19]){let eye=new THREE.Mesh(new THREE.SphereGeometry(.07),new THREE.MeshBasicMaterial({color:0xb5e9ed}));eye.position.set(x,2.72,-.45);monster.add(eye)}
for(let x of [-.65,.65]){let arm=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.95,4,6),flesh);arm.position.set(x,1.5,0);arm.rotation.z=x*.45;monster.add(arm)}monster.position.set(10,0,-9);monster.visible=false;
let player={pos:new THREE.Vector3(0,1.7,7),yaw:0,pitch:0,vy:0,ground:true,stamina:100};let keys={},started=false,paused=false,doorOpen=false,monsterOn=false,running=false,last=0;
const hint=document.querySelector('#hint'),bar=document.querySelector('#bar'),objective=document.querySelector('#objective');
function hintShow(s){hint.textContent=s;hint.style.display='block'}function hintHide(){hint.style.display='none'}
function overlay(title,msg){paused=true;document.querySelector('#overTitle').textContent=title;document.querySelector('#overText').textContent=msg;document.querySelector('#overlay').style.display='flex'}
function finish(win){paused=true;document.querySelector('#overTitle').textContent=win?'KAMU BERHASIL KELUAR':'GAME OVER';document.querySelector('#overText').textContent=win?'Kamu menemukan jalan keluar!':'Makhluk itu menangkapmu. Coba lagi.';document.querySelector('#resume').style.display='none';document.querySelector('#overlay').style.display='flex'}
function start(){document.querySelector('#menu').style.display='none';started=true;paused=false;if(!('ontouchstart'in window))renderer.domElement.requestPointerLock?.();last=performance.now();requestAnimationFrame(loop)}
document.querySelector('#start').onclick=start;document.querySelector('#resume').onclick=()=>{paused=false;document.querySelector('#overlay').style.display='none';last=performance.now();requestAnimationFrame(loop)};document.querySelector('#restart').onclick=()=>location.reload();
document.querySelector('#pause').onclick=()=>{if(started&&!paused)overlay('JEDA','Permainan dijeda.')};
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&started&&!paused)overlay('JEDA','Permainan dijeda.');if(e.code==='KeyE')interact();if(e.code==='Space')jump()});document.addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement&&!paused){player.yaw-=e.movementX*.0022;player.pitch=Math.max(-1.2,Math.min(1.2,player.pitch-e.movementY*.0018))}});
let touchLook=null;renderer.domElement.addEventListener('touchstart',e=>{let t=[...e.touches].find(t=>t.clientX>innerWidth*.38);if(t)touchLook={x:t.clientX,y:t.clientY}},{passive:true});
renderer.domElement.addEventListener('touchmove',e=>{let t=[...e.touches].find(t=>t.clientX>innerWidth*.38);if(t&&touchLook){player.yaw-=(t.clientX-touchLook.x)*.006;player.pitch=Math.max(-1.2,Math.min(1.2,player.pitch-(t.clientY-touchLook.y)*.004));touchLook={x:t.clientX,y:t.clientY}}},{passive:true});renderer.domElement.addEventListener('touchend',()=>touchLook=null);
let stick=document.querySelector('#stick'),nub=document.querySelector('#nub'),sv={x:0,y:0};stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickMove(e)};stick.onpointermove=e=>{if(e.buttons)stickMove(e)};stick.onpointerup=stickReset;stick.onpointercancel=stickReset;
function stickMove(e){let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.hypot(x,y),m=Math.min(42,l);sv={x:l?x/l*m/42:0,y:l?y/l*m/42:0};nub.style.transform=`translate(${sv.x*42}px,${sv.y*42}px)`}function stickReset(){sv={x:0,y:0};nub.style.transform=''}
document.querySelector('#run').onpointerdown=()=>running=true;document.querySelector('#run').onpointerup=()=>running=false;document.querySelector('#jump').onclick=jump;document.querySelector('#interact').onclick=interact;
function jump(){if(player.ground){player.vy=5;player.ground=false}}
function interact(){if(!started||paused)return;let d=player.pos.distanceTo(new THREE.Vector3(0,1.8,-18.8));if(d<4&&!doorOpen){document.querySelector('#toast').style.display='block';document.querySelector('#code').focus()}else if(d<4&&doorOpen)finish(true);else hintShow('Tidak ada objek yang bisa digunakan di dekat sini.')}
document.querySelector('#cancel').onclick=()=>document.querySelector('#toast').style.display='none';document.querySelector('#submit').onclick=()=>{if(document.querySelector('#code').value==='1532'){doorOpen=true;door.scale.y=.02;door.position.y=.05;document.querySelector('#toast').style.display='none';hintShow('PINTU TERBUKA! MASUK UNTUK KELUAR.');objective.innerHTML='TUJUAN: PINTU TERBUKA<br>MASUK KE RUANG KELUAR'}else{document.querySelector('#toastText').textContent='KODE SALAH — COBA LAGI';document.querySelector('#code').value=''}};
function blocked(p){if(p.x<-14.7||p.x>14.7||p.z<-19.8||p.z>19.8)return true;for(let z of [-14,-7,0,7,14]){if(Math.abs(p.z-z)<.45&&p.x<2.2)return true;if(Math.abs(p.z-(z+3))<.45&&p.x>-2.2)return true}for(let x of [-13,-1,13])for(let z of [-17,-9,-1,7,15])if(Math.abs(p.x-x)<.55&&Math.abs(p.z-z)<.55)return true;return false}
function loop(now){if(!started||paused)return;requestAnimationFrame(loop);let dt=Math.min((now-last)/1000,.04);last=now;
let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-sv.y,s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+sv.x,l=Math.hypot(f,s);if(l>1){f/=l;s/=l}
let fast=running||keys.ShiftLeft||keys.ShiftRight,speed=fast&&player.stamina>0?5.3:3; if(fast&&l)player.stamina=Math.max(0,player.stamina-22*dt);else player.stamina=Math.min(100,player.stamina+13*dt);bar.style.width=player.stamina+'%';
let dx=(-Math.sin(player.yaw)*f+Math.cos(player.yaw)*s)*speed*dt,dz=(-Math.cos(player.yaw)*f-Math.sin(player.yaw)*s)*speed*dt,n=player.pos.clone();n.x+=dx;if(!blocked(n))player.pos.x=n.x;n=player.pos.clone();n.z+=dz;if(!blocked(n))player.pos.z=n.z;
player.vy-=12*dt;player.pos.y+=player.vy*dt;if(player.pos.y<1.7){player.pos.y=1.7;player.vy=0;player.ground=true}
camera.position.copy(player.pos);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
for(let i=0;i<attr.count;i++){let x=attr.getX(i),y=attr.getY(i);attr.setZ(i,Math.sin(x*.45+now*.0012)*.035+Math.cos(y*.32+now*.001)*.025)}attr.needsUpdate=true;waterGeo.computeVertexNormals();water.position.y=.55+Math.sin(now*.0007)*.015;
if(player.pos.z<0)monsterOn=true;if(monsterOn){monster.visible=true;let v=player.pos.clone().setY(0).sub(monster.position),d=v.length();if(d>1.6){v.normalize();monster.position.addScaledVector(v,(d<8?2.8:1.6)*dt);monster.rotation.y=Math.atan2(v.x,v.z)}else finish(false);scene.fog.density=d<12?.05:.035}else monster.visible=false;
if(player.pos.distanceTo(new THREE.Vector3(0,1.8,-18.8))<4)hintShow(doorOpen?'PINTU TERBUKA — TEKAN E UNTUK KELUAR':'TEKAN E / INTERAKSI UNTUK MEMASUKKAN KODE');else hintHide();
sun.intensity=1.05+Math.sin(now*.003)*.06;renderer.render(scene,camera)}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
