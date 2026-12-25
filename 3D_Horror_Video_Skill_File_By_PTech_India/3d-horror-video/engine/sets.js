/* Sets and lights */
const L=c=>new T.MeshLambertMaterial({color:c});
function bricks(g,{z=-4,w=34,h=24,hue=.028,sat=.55,lum=.18}){const nx=Math.ceil(w/1.08),ny=Math.ceil(h/.54),im=new T.InstancedMesh(new T.BoxGeometry(1.02,.5,.3),new T.MeshLambertMaterial(),nx*ny),o=new T.Object3D(),c=new T.Color();
 let k=0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){o.position.set(-w/2+i*1.08+(j%2)*.54,j*.54-.5,z+rnd()*.1);o.updateMatrix();im.setMatrixAt(k,o.matrix);im.setColorAt(k,c.setHSL(hue+rnd()*.012,sat,lum+rnd()*.07));k++}
 im.receiveShadow=true;g.add(im);add(new T.PlaneGeometry(w+4,h+4),L('#120604'),g,[0,h/2,z-.2])}
function ground(g,color,tiles){const t=canvasTex(512,512,(x)=>{x.fillStyle=color;x.fillRect(0,0,512,512);for(let i=0;i<2600;i++){x.fillStyle=`rgba(${rnd()<.5?0:255},${rnd()<.5?0:200},100,${rnd()*.08})`;x.beginPath();x.arc(rnd()*512,rnd()*512,rnd()*5,0,7);x.fill()}
  if(tiles){x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=5;x.strokeRect(0,0,512,512);x.strokeRect(0,0,256,256);x.strokeRect(256,256,256,256)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(tiles?14:6,tiles?14:6);
 add(new T.PlaneGeometry(90,90),new T.MeshLambertMaterial({map:t}),g,[0,0,0],null,[-PI/2,0,0])}
function tree(g,x,z,k=1,col='#1d4a26'){const t=grp(g,[x,0,z]);t.scale.setScalar(k);add(new T.CylinderGeometry(.28,.5,5,10),M('#4a2c16'),t,[0,2.5,0]);for(let i=0;i<7;i++)add(new T.IcosahedronGeometry(1.2+rnd()*.7,1),M(col,{flatShading:true,roughness:.9}),t,[(rnd()-.5)*3,5+rnd()*2.4,(rnd()-.5)*2])}
function hut(g,x,z){const h=grp(g,[x,0,z]);add(new T.BoxGeometry(4,3.6,3),M('#a9683a',{roughness:.95}),h,[0,1.8,0]);add(new T.ConeGeometry(3.6,2.6,4),M('#b08a3c',{roughness:1}),h,[0,4.9,0],null,[0,PI/4,0]);add(new T.BoxGeometry(1,2.2,.1),M('#3a1f0e'),h,[0,1.1,1.52]);add(new T.BoxGeometry(.6,.6,.1),M('#ffb050',{emissive:'#ff9020',emissiveIntensity:1.2}),h,[1.3,2.2,1.52])}
function sky(scene,top,bot){scene.background=canvasTex(8,512,(x)=>{const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,8,512)})}
const MOODS={diya:['#b090b0','#3a140a',1.1,'#ffdcc0',2.0,'#7090ff',1.5],day:['#cfe6ff','#8a6a40',1.4,'#fff0d8',2.4,'#ffffff',.4],evening:['#ffc0a0','#402030',1.1,'#ff9a60',2.2,'#8070ff',1],
 night:['#8090d0','#181828',1.5,'#c0d0ff',2.1,'#5070ff',1.5],blue:['#8090d0','#100818',1.1,'#a0b8ff',1.7,'#ff4050',.8],red:['#ff8070','#200000',.9,'#ff9a80',1.9,'#6040ff',1.2]};
function lights(scene,mood,f){const m=MOODS[mood]||MOODS.diya;scene.add(new T.HemisphereLight(m[0],m[1],m[2]));
 const k=new T.DirectionalLight(m[3],m[4]);k.position.set(f.x+4,f.y+4,f.z+8);k.target.position.copy(f);scene.add(k,k.target);k.castShadow=true;k.shadow.mapSize.set(768,768);const c=k.shadow.camera;c.left=c.bottom=-9;c.right=c.top=9;c.far=40;k.shadow.bias=-.0005;k.shadow.normalBias=.03;
 const r=new T.DirectionalLight(m[5],m[6]);r.position.set(-6,7,-1);scene.add(r);
 if(mood==='diya'){const p=new T.PointLight(0xff8a30,6,9,1.6);p.position.set(f.x,f.y-2,f.z+2.4);scene.add(p)}}

function makeSet(scene,name,mood,sh){const g=grp(scene),anim=[];const night=mood!=='day'&&mood!=='evening';
 const lamp=(p)=>{add(new T.CylinderGeometry(.09,.14,.3,10),M('#ffb050',{emissive:'#ff9020',emissiveIntensity:2}),g,p);const s=glow(g,p,1.6,0xff8a20,.7);anim.push(t=>s.scale.setScalar(1.6+.15*Math.sin(t*9+p[0])))};
 const floorDiya=(x,z)=>{const d=diya(g,[x,.22,z],.8);anim.push(t=>d.userData.flame[0].scale.y=1+.18*Math.sin(t*23+x)+.1*Math.sin(t*37+z))};
 if(name==='village'||name==='jungle'){mood==='day'?sky(scene,'#4a9ae0','#ffe9c0'):mood==='evening'?sky(scene,'#2a2a6a','#ff8a50'):sky(scene,'#050818','#24345e');
  ground(g,name==='jungle'?'#2c3a1c':'#9a6a3c');scene.fog=new T.Fog(mood==='day'?'#e8d8b0':mood==='evening'?'#8a4a50':'#101a34',26,75);
  if(night){glow(g,[7,15,-25],7,0xcfe0ff,.9);add(sph(1.3),new T.MeshBasicMaterial({color:0xeef4ff,fog:false}),g,[7,15,-25])}
  if(name==='village'){for(const[x,z]of[[-7,-9],[6.5,-11],[-1,-17],[13,-7],[-14,-6]])hut(g,x,z);for(const[x,z]of[[-11,-13],[11,-16],[3,-22],[-6,-20]])tree(g,x,z,1.1);
   add(new T.CylinderGeometry(1.3,1.45,1.5,24,1,true),M('#8a7060',{side:T.DoubleSide,roughness:.95}),g,[4.6,.75,-4]);add(new T.TorusGeometry(1.32,.2,8,32),M('#8a7060'),g,[4.6,1.5,-4],null,[PI/2,0,0])}
  else{for(let i=0;i<46;i++){const x=(rnd()-.5)*44,z=-4-rnd()*26;tree(g,x,z,.8+rnd()*.7,rnd()<.5?'#14361f':'#1f4a2a')}}}
 else if(name==='room'){scene.background=new T.Color('#140b08');ground(g,'#7a4a2c');add(new T.PlaneGeometry(50,30),L('#9a6a48'),g,[0,13,-4]);
  add(new T.PlaneGeometry(2.4,2.4),new T.MeshBasicMaterial({color:night?0x1a2a58:0x9ad0ff}),g,[-3.3,5.6,-3.96]);if(night)add(new T.CircleGeometry(.4,24),new T.MeshBasicMaterial({color:0xeef4ff}),g,[-3.7,6.1,-3.93]);
  for(const x of[-4.5,-3.3,-2.1])add(new T.BoxGeometry(.14,2.6,.14),M('#3a1f0e'),g,[x,5.6,-3.9]);for(const y of[4.35,6.85])add(new T.BoxGeometry(2.6,.16,.18),M('#3a1f0e'),g,[-3.3,y,-3.9]);
  add(new T.BoxGeometry(4,.3,2),M('#c8a46a'),g,[4,1.3,-2.6]);for(const x of[2.2,5.8])for(const z of[-3.4,-1.8])add(new T.CylinderGeometry(.13,.13,1.3,8),M('#4a2a14'),g,[x,.65,z]);lamp([2.8,6,-3.6])}
 else if(name==='wellinside'){scene.background=new T.Color('#02030a');for(let j=0;j<22;j++)for(let i=0;i<26;i++){const a=(i+(j%2)*.5)/26*2*PI;add(new T.BoxGeometry(.9,.55,.35),M(j%3?'#33406a':'#27325a',{roughness:.9}),g,[Math.sin(a)*3.6,1-j*.62,Math.cos(a)*3.6],null,[0,a,0])}
  const wl=new T.PointLight(0x8fa8ff,30,14,1.4);wl.position.set(0,1.5,1);g.add(wl);const top=tube([[1.2,7,0],[1,4,0],[.8,1,0]],.14,M('#c8a060'),g),low=tube([[.8,1,0],[.4,-4,0],[0,-11,0]],.14,M('#c8a060'),g);
  if(sh.cut)anim.push((t,u)=>{const k=Math.max(0,u-.45);low.position.y=-40*k*k})}
 else if(name==='shadows'){scene.background=new T.Color('#1a0805');bricks(g,{z:-4,hue:.035,lum:.3});ground(g,'#3a1a10',true);
  const n=sh.shadows||12,cols=Math.min(n,Math.max(2,Math.round(Math.sqrt(n*(sh.wide?2:.6))))),rows=Math.ceil(n/cols),sw=sh.wide?13:6.6,cw=sw/cols,ch=Math.min(cw*1.5,8/rows);
  const tex=(odd)=>canvasTex(128,160,(x)=>{const E=(a,b,c,d,r=0)=>{x.beginPath();x.ellipse(a,b,c,d,r,0,7);x.fill()};x.fillStyle=x.strokeStyle='#000';E(64,44,odd?29:23,odd?32:26);x.fillRect(55,62,18,14);
   x.beginPath();x.moveTo(22,160);x.bezierCurveTo(28,95,34,72,64,72);x.bezierCurveTo(94,72,100,95,106,160);x.fill();
   if(odd){x.lineWidth=17;x.lineCap='round';x.beginPath();x.moveTo(44,30);x.bezierCurveTo(4,52,26,96,8,140);x.stroke();x.lineWidth=5;for(let i=0;i<5;i++){x.beginPath();x.moveTo(42+i*4,24);x.quadraticCurveTo(12+i*6,80,18+i*7,128);x.stroke()}E(100,96,27,15,-.5);E(116,82,12,12)}
   else for(const d of[-1,1])for(let i=0;i<5;i++)E(64+d*(24+i),48+i*11,6,7)});
  const a=tex(false),b=tex(sh.odd!==false);for(let i=0;i<n;i++){const odd=i===n-1,q=add(new T.PlaneGeometry(ch*.8,ch),new T.MeshBasicMaterial({map:odd?b:a,transparent:true,opacity:.93}),g,[-sw/2+cw*(i%cols+.5),9.3-ch*(Math.floor(i/cols)+.5),-3.7]);
   q.castShadow=false;if(odd){q.scale.setScalar(1.25);scene.userData.odd=q.position.clone()}anim.push(t=>q.rotation.z=(odd?.14:.025)*Math.sin(t*(odd?3.5:2)+i))}}
 else{scene.background=new T.Color('#1a0a08');bricks(g,{lum:mood==='blue'?.14:.17,hue:mood==='blue'?.63:.028,sat:mood==='blue'?.3:.55});ground(g,mood==='blue'?'#2a2238':'#5a2c1c',true);
  for(const x of[-7,-2.6,2.6,7]){add(new T.PlaneGeometry(1.8,3.6),L('#0d0503'),g,[x,2.6,-3.75]);add(new T.CircleGeometry(.9,32,0,PI),L('#0d0503'),g,[x,4.4,-3.75]);add(new T.TorusGeometry(.98,.14,10,32,PI),M('#8a3f22'),g,[x,4.4,-3.7])}
  for(const[x,y]of[[-3.2,7.4],[3.4,8.2],[-6,6],[6.2,6.4],[.8,10.5]])lamp([x,y,-3.3]);for(const[x,z]of[[-3.4,-2.6],[3.5,-2.4],[-5.5,-1],[5.6,-.8]])floorDiya(x,z)}
 return(t,u)=>anim.forEach(f=>f(t,u))}
