/* Characters: toy-like 3D people, churail, crawler rig. Floor y=0, head centre y=5.5 */
const T=THREE,PI=Math.PI;
let _seed=1;const srand=s=>{_seed=(s%2147483646)+1},rnd=()=>(_seed=(_seed*16807)%2147483647)/2147483647;
const _mc=new Map();
function M(c,o={}){const k=c+JSON.stringify(o);if(!_mc.has(k))_mc.set(k,new T.MeshStandardMaterial({color:c,roughness:.62,...o}));return _mc.get(k)}
function add(g,m,par,p=[0,0,0],s,r){const x=new T.Mesh(g,m);x.position.set(...p);if(s)x.scale.set(...s);if(r)x.rotation.set(...r);x.castShadow=x.receiveShadow=true;par.add(x);return x}
const grp=(par,p=[0,0,0])=>{const g=new T.Group();g.position.set(...p);par.add(g);return g};
const sph=(r,a=32,b=20)=>new T.SphereGeometry(r,a,b);
function tubeGeo(pts,r,taper,seg=14,rs=7){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(c,seg,r,rs,false);
 if(taper){const a=g.attributes.position,v=new T.Vector3();for(let i=0;i<=seg;i++){const q=c.getPointAt(i/seg),k=1-.85*Math.pow(i/seg,1.6);for(let j=0;j<=rs;j++){const n=i*(rs+1)+j;v.fromBufferAttribute(a,n).sub(q).multiplyScalar(k).add(q);a.setXYZ(n,v.x,v.y,v.z)}}}return g}
function merge(list){const pos=[],nor=[],idx=[];let off=0;for(const g of list){pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);for(const i of g.index.array)idx.push(i+off);off+=g.attributes.position.count;g.dispose()}
 const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(pos,3));out.setAttribute('normal',new T.Float32BufferAttribute(nor,3));out.setIndex(idx);return out}
const tube=(pts,r,m,par,taper)=>add(tubeGeo(pts,r,taper,24,10),m,par);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
let _glow;function glow(par,p,size,color=0xff9a30,op=.8){_glow=_glow||canvasTex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
 const s=new T.Sprite(new T.SpriteMaterial({map:_glow,color,blending:T.AdditiveBlending,depthWrite:false,opacity:op}));s.position.set(...p);s.scale.set(size,size,1);par.add(s);return s}
const _pat=new Map();function cloth(c){if(!_pat.has(c)){const t=canvasTex(128,128,(x)=>{x.fillStyle=c;x.fillRect(0,0,128,128);x.strokeStyle='rgba(255,215,150,.45)';x.lineWidth=4;for(let i=0;i<3;i++)for(let j=0;j<3;j++){const a=i*44+20+(j%2)*22,b=j*44+20;x.beginPath();x.moveTo(a,b-11);x.lineTo(a+11,b);x.lineTo(a,b+11);x.lineTo(a-11,b);x.closePath();x.stroke()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(5,3);_pat.set(c,new T.MeshStandardMaterial({map:t,roughness:.8,side:T.DoubleSide}))}return _pat.get(c)}
const DEF={
 old_man:{skin:'#c98560',cloth:'#1f5a47',headwear:'pagdi',headColor:'#d99a16',hair:'short',hairColor:'#d4cec6',beard:true,moustache:true,old:true},
 old_woman:{skin:'#bd8266',cloth:'#5b5360',headwear:'none',hair:'long',hairColor:'#dcd8d4',old:true},
 man:{skin:'#c4815a',cloth:'#2b4a7a',headwear:'none',hair:'short',hairColor:'#1a0f0c',moustache:true},
 woman:{skin:'#d2936c',cloth:'#9a1626',headwear:'dupatta',headColor:'#9a1626',hair:'long',hairColor:'#170d0a',nosepin:true},
 girl:{skin:'#d69a72',cloth:'#d47c12',headwear:'none',hair:'braids',hairColor:'#2a140e',scale:.74},
 boy:{skin:'#c98a62',cloth:'#1f6f80',headwear:'none',hair:'short',hairColor:'#1a0f0c',scale:.74},
 churail:{skin:'#8d8796',cloth:'#3a1232',headwear:'none',hair:'wild',hairColor:'#0e090c',ghost:true,fangs:true,nosepin:true,backward_feet:true}};
const PROF=new T.SplineCurve([[0,-1.22],[.55,-1.18],[.83,-.98],[.93,-.6],[.95,0],[.95,.55],[.87,.95],[.6,1.2],[0,1.3]].map(p=>new T.Vector2(...p))).getPoints(64);
const rad=y=>{let b=PROF[0];for(const p of PROF)if(Math.abs(p.y-y)<Math.abs(b.y-y))b=p;return b.x};
const sz=(x,y,o=0)=>Math.sqrt(Math.max(rad(y)**2-x*x,0))+o;

function makeHead(par,s,emo){const H=grp(par),skinM=M(s.skin,{roughness:.55}),hairM=M(s.hairColor,{roughness:.45}),out={g:H,lids:[],irises:[],brows:[]};
 const hg=new T.LatheGeometry(PROF,72,-PI),a=hg.attributes.position,col=[],base=new T.Color(s.skin),pink=base.clone().lerp(new T.Color(s.ghost?0x7a3048:0xc4483a),.6);
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);let k=0;if(z>0)for(const q of[-.55,.55])k=Math.max(k,1-Math.hypot(x-q,y+.27)/.34);const c=base.clone().lerp(pink,Math.max(0,k)*.8);col.push(c.r,c.g,c.b)}
 hg.setAttribute('color',new T.Float32BufferAttribute(col,3));add(hg,new T.MeshStandardMaterial({vertexColors:true,roughness:.55}),H);
 for(const d of[-1,1]){const x=d*.37,y=.12,e=grp(H,[x,y,sz(x,y,-.05)]);e.rotation.y=d*.3;
  add(sph(.215),M(s.ghost?'#0b0407':'#f6efe6',{roughness:.25}),e,[0,0,0],[1.12,.82,.45]);const ir=grp(e);
  add(sph(.115),s.ghost?M('#ffd24a',{emissive:'#ffb000',emissiveIntensity:1.3}):M('#6b2f12',{roughness:.15}),ir,[0,0,.07],[1,1,.35]);
  add(sph(s.ghost?.04:.062),M('#0c0503',{roughness:.1}),ir,[0,0,.104],[1,1,.3]);add(sph(.028,12,8),new T.MeshBasicMaterial({color:0xffffff}),ir,[.04,.045,.125]);
  tube([[-.26,.02,.04],[-.12,.165,.11],[.1,.17,.11],[.26,.02,.04]],.028,M('#2a120c'),e);
  const lid=add(sph(.228),skinM,e,[0,0,.004],[1.13,.86,.52]);lid.visible=false;out.lids.push(lid);out.irises.push(ir);
  const by=.46,b=grp(H,[x,by,sz(x,by,.05)]);b.rotation.y=d*.35;tube([[-.25,-.04,-.03],[0,.05,.035],[.25,-.04,-.03]],.052,M(s.old?s.hairColor:'#2a100a'),b);
  b.rotation.z=-d*({scared:.3,angry:-.38,evil:-.3,sad:.22}[emo]||0);out.brows.push(b)}
 add(sph(1),skinM,H,[0,-.08,sz(0,-.08,-.02)],[.105,.29,.12]);add(sph(.14),skinM,H,[0,-.31,sz(0,-.31,.04)],[1.1,.9,.95]);
 const m=grp(H,[0,-.7,sz(0,-.7,0)]),c={happy:.08,evil:.1,sad:-.07,angry:-.05}[emo]||0,lipM=M(s.ghost?'#6e0f1c':'#9c3f36',{roughness:.4});
 out.hole=add(sph(1),M('#2b0606'),m,[0,0,0],[.2,.02,.06]);
 out.upper=tube([[-.22,c,.01],[-.08,.055,.08],[0,.035,.08],[.08,.055,.08],[.22,c,.01]],.034,lipM,m);
 out.lower=tube([[-.21,c,.01],[-.08,-.05+c*.3,.08],[.08,-.05+c*.3,.08],[.21,c,.01]],.04,lipM,m);
 if(s.fangs)for(const d of[-1,1])add(new T.ConeGeometry(.045,.24,12),M('#f4ead0',{roughness:.3}),m,[d*.15,-.1,.13],null,[PI,0,0]);
 if(s.nosepin)add(sph(.035,10,8),M('#e8b230',{metalness:.6,roughness:.25}),H,[.13,-.33,sz(.13,-.33,.12)]);
 if(s.old){const w=M(new T.Color(s.skin).multiplyScalar(.72).getStyle());for(const y of[.68,.79])tube([[-.4,y,sz(-.4,y,.0)],[0,y+.03,sz(0,y,.005)],[.4,y,sz(.4,y,0)]],.012,w,H);for(const d of[-1,1])tube([[d*.2,-.36,sz(.2,-.36,.01)],[d*.34,-.62,sz(.34,-.62,.005)]],.014,w,H)}
 if(emo==='sad'||emo==='scared'){add(sph(.04,10,8),M('#cfe8ff',{roughness:.05}),H,[.55,-.2,sz(.55,-.2,.03)],[1,1.5,1])}
 const st=[],S=(p,r=.028,tp=true)=>st.push(tubeGeo(p,r,tp));
 for(const d of[-1,1])add(sph(.2),skinM,H,[d*.95,-.02,0],[.55,1.1,.7]);
 if(s.hair!=='none'){add(new T.SphereGeometry(1.06,40,20,0,2*PI,0,PI*.42),hairM,H,[0,.45,0],[1,1.03,1]);add(new T.SphereGeometry(1.02,40,20,0,2*PI,0,PI*.55),hairM,H,[0,.34,-.14],[1,1,1],[-.55,0,0])}
 if(s.hair==='long'||s.hair==='wild'){const n=s.hair==='wild'?150:90;for(let i=0;i<n;i++){const an=PI*.36+rnd()*PI*1.28,x=Math.sin(an)*1.0,z=Math.cos(an)*1.0,l=1.6+rnd()*(s.hair==='wild'?1.6:.7),w=s.hair==='wild'?.3:.08;
   S([[x*.55,1.3,z*.55],[x*1.06,.45,z*1.06],[x*(1.05+rnd()*w),-.5,z*1.05],[x*(1+rnd()*w*2),-l,z+rnd()*w]],.032)}
  if(s.hair==='wild')for(let i=0;i<8;i++){const x=(i%2?1:-1)*(.45+rnd()*.35);S([[x*.6,1.25,.4],[x,.8,sz(Math.min(Math.abs(x),.8),.8,.15)],[x*1.25,-.2-rnd(),.9]],.018)}}
 if(s.hair==='short')for(let i=0;i<50;i++){const an=PI*.4+rnd()*PI*1.2,x=Math.sin(an),z=Math.cos(an);S([[x*.6,1.28,z*.6],[x*.99,.65,z*.99],[x*.99,.2+rnd()*.2,z*.99]],.045)}
 if(s.hair==='braids')for(const d of[-1,1]){for(let i=0;i<12;i++)add(sph(.19-i*.006,14,10),hairM,H,[d*(.98+Math.sin(i*.5)*.06)+((i%2)*.07-.035),-.15-i*.2,.12+i*.045],[1,1.25,1]);add(sph(.13,12,8),M('#c11830'),H,[d*.99,-2.55,.66])}
 if(s.hair==='bun')add(sph(.5),hairM,H,[0,.9,-.9]);
 if(s.moustache)for(const d of[-1,1])for(let i=0;i<12;i++){const o=i*.006;S([[d*.02,-.47-o*2,sz(0,-.47,.13)],[d*(.25+o),-.55-o*3,sz(.25,-.55,.12-o*.4)],[d*(.55+rnd()*.1),-.62-o*5,sz(.55,-.62,.06)]],.024)}
 if(s.beard)for(let i=0;i<60;i++){const x=(i/59-.5)*1.35,y=-.9-rnd()*.1,l=.5+.4*(1-Math.abs(x))+rnd()*.15;S([[x,y,sz(x,y,-.02)],[x*1.02,y-l*.5,sz(x,y,.14)],[x*.7,y-l,sz(x,y,.02)]],.04)}
 if(st.length)add(merge(st),hairM,H);
 if(s.headwear==='pagdi'){[[.83,.93,0,.19],[1.01,.9,.14,.19],[1.18,.82,-.13,.19],[1.34,.68,.09,.18],[1.48,.48,-.05,.18]].forEach(([y,r,z,t])=>add(new T.TorusGeometry(r,t,14,56),M(s.headColor,{roughness:.75}),H,[0,y,0],null,[PI/2+.04,z,0]));
  add(sph(.6),M(s.headColor),H,[0,1.44,0],[1,.6,1]);add(sph(.11,14,10),M('#b01820',{roughness:.2,metalness:.3}),H,[0,1.02,1.13])}
 if(s.headwear==='dupatta'){const cm=cloth(s.headColor),gold=M('#d9a520',{metalness:.5,roughness:.3});
  add(new T.SphereGeometry(1.22,48,28,PI/2+.75,2*PI-1.5,0,PI*.72),cm,H,[0,.25,-.02],[1,1.12,1]);add(new T.SphereGeometry(1.23,48,12,0,2*PI,0,PI*.3),cm,H,[0,.3,-.02],[1,1.12,1]);
  for(const d of[-1,1]){add(new T.CylinderGeometry(1.2,1.5,3.7,20,1,true,d>0?.78:-2.15,1.37),cm,H,[0,-1.25,-.05]);tube([[d*.48,1.45,.9],[d*1,.8,.8],[d*1.1,-.6,.78],[d*1.25,-3,.9]],.05,gold,H)}}
 if(s.headwear==='cap')add(new T.SphereGeometry(1.03,32,16,0,2*PI,0,PI*.36),M(s.headColor),H,[0,.5,0]);
 return out}

function hand(par,p,d,s){const h=grp(par,p),m=M(s.skin,{roughness:.55});add(sph(.23,20,14),m,h,[0,0,0],[1.05,.8,.9]);
 for(let i=0;i<4;i++){add(new T.CapsuleGeometry(.058,.24,4,10),m,h,[-d*.13,.11-i*.095,.15],null,[0,0,PI/2+d*.12]);if(s.ghost)add(new T.ConeGeometry(.035,.2,8),M('#160a10'),h,[-d*.35,.11-i*.095,.17],null,[0,0,d*PI/2])}return h}
const ARMS={rest:d=>[[0,0,0],[d*.55,-.9,.1],[d*.45,-1.9,.35]],hold:d=>[[0,0,0],[d*.45,-.9,.3],[d*.05,-1.15,1],[-d*.55,-.85,1.4]],
 raise:d=>d>0?[[0,0,0],[.7,-.2,.4],[.75,.95,.8]]:ARMS.rest(d),chest:d=>d<0?[[0,0,0],[-.45,-.8,.6],[.7,-.45,1.3]]:ARMS.rest(d),
 reach:d=>[[0,0,0],[d*.25,-.3,1],[-d*.25,-.1,2.1]],up:d=>[[0,0,0],[d*.8,.4,.3],[d*.85,1.7,.6]]};
function diya(par,p,k=1){const g=grp(par,p);g.scale.setScalar(k);add(new T.LatheGeometry([[0,-.2],[.25,-.17],[.45,0],[.5,.09],[.4,.07],[0,0]].map(q=>new T.Vector2(...q)),32),M('#9a4a22',{side:T.DoubleSide}),g);
 const f=add(new T.LatheGeometry([[0,0],[.11,.1],[.09,.22],[0,.48]].map(q=>new T.Vector2(...q)),20),new T.MeshBasicMaterial({color:0xffd060}),g,[0,.08,0]);f.castShadow=false;const gl=glow(g,[0,.3,.1],1.5,0xff9020,.7);g.userData.flame=[f,gl];return g}
function baby(par,p){const g=grp(par,p),w=M('#f1e2c8',{roughness:.85}),k=M('#e3a882');g.rotation.z=.5;add(sph(.55),w,g,[.1,-.15,0],[1.25,.85,.8]);add(sph(.42),w,g,[-.55,.2,0]);add(sph(.33),k,g,[-.55,.2,.18]);
 for(const d of[-1,1])tube([[-.55+d*.19,.25,.49],[-.55+d*.11,.2,.51],[-.55+d*.04,.25,.5]],.014,M('#2a120c'),g);add(sph(.05,8,8),k,g,[-.55,.13,.52]);return g}
function knife(par,p){const g=grp(par,p);add(new T.CylinderGeometry(.09,.09,.45,10),M('#5a3416'),g);add(new T.BoxGeometry(.24,1.1,.04),M('#dfe6ee',{metalness:.75,roughness:.2}),g,[0,.78,0]);add(new T.ConeGeometry(.12,.3,4),M('#dfe6ee',{metalness:.75,roughness:.2}),g,[0,1.47,0],[1,1,.2]);g.rotation.z=-.7;return g}

function makeChar(scene,spec,o={}){const s={...(DEF[spec.type]||DEF.man),...spec},root=grp(scene),inner=grp(root),sc=s.scale||1;root.scale.setScalar(sc);
 const cm=M(s.cloth,{roughness:.85}),lg=new T.LatheGeometry(new T.SplineCurve([[1.22,1.05],[1.2,2],[1.05,3.4],[.75,4.2],[.4,4.45]].map(p=>new T.Vector2(...p))).getPoints(24),144),a=lg.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),k=1+.035*Math.abs(Math.sin(Math.atan2(x,z)*30));a.setX(i,x*k);a.setZ(i,z*k)}lg.computeVertexNormals();add(lg,cm,inner);
 add(new T.CircleGeometry(1.22,32),cm,inner,[0,1.06,0],null,[PI/2,0,0]);const c2=M(new T.Color(s.cloth).multiplyScalar(1.18).getStyle(),{roughness:.85});
 [[4.28,.6],[4.0,.74],[3.72,.84]].forEach(([y,r])=>add(new T.TorusGeometry(r,.19,12,48),c2,inner,[0,y,0],null,[PI/2,0,0]));
 add(new T.TorusGeometry(1.24,.07,8,48),M('#d9a520',{metalness:.4,roughness:.4}),inner,[0,1.1,0],null,[PI/2,0,0]);
 const back=s.backward_feet?-1:1,sk=M(s.skin);
 for(const d of[-1,1]){add(new T.CylinderGeometry(.19,.17,1,14),sk,inner,[d*.45,.7,0]);add(sph(.28,20,14),sk,inner,[d*.47,.2,back*.2],[.9,.65,1.6]);
  for(let i=0;i<4;i++){const tx=d*.47+(i-1.5)*.13;add(new T.CapsuleGeometry(.065,back<0?.22:.1,4,8),sk,inner,[tx,.13,back*.72],null,[PI/2,0,0]);add(sph(.04,8,6),M('#7a2a22'),inner,[tx,.17,back*(back<0?.9:.83)])}
  if(['woman','girl','old_woman','churail'].includes(s.type)){const gm=M('#e8b230',{metalness:.6,roughness:.3});add(new T.TorusGeometry(.21,.04,8,28),gm,inner,[d*.45,.45,0],null,[PI/2,0,0]);for(let i=0;i<10;i++)add(sph(.05,8,6),gm,inner,[d*.45+Math.cos(i*.628)*.23,.38,Math.sin(i*.628)*.23])}}
 const head=makeHead(inner,s,o.emotion);head.g.position.y=5.5;
 let pose=o.pose||(o.prop==='diya'||o.prop==='baby'?'hold':o.prop?'raise':'rest');const arms=[];
 for(const d of[-1,1]){const ag=grp(inner,[d*.98,3.75,0]),pts=(ARMS[pose]||ARMS.rest)(d),e=pts[pts.length-1];tube(pts,.25,cm,ag);hand(ag,e,d,s);
  if(['woman','girl','churail'].includes(s.type))add(new T.TorusGeometry(.24,.035,8,24),M('#d9a520',{metalness:.5,roughness:.3}),ag,[e[0]*.93,e[1]+.14,e[2]*.93],null,[PI/2,0,0]);arms.push(ag)}
 let prop=null;if(o.prop==='diya')prop=diya(inner,[0,2.95,1.62]);if(o.prop==='baby')prop=baby(inner,[0,3.0,1.45]);if(o.prop==='knife')prop=knife(inner,[1.73,4.75,.85]);
 if(o.prop==='stick')add(new T.CylinderGeometry(.09,.09,6,10),M('#6b431f'),inner,[1.75,3,.8]);
 return{root,inner,head,arms,sc,s,prop,headY:5.5}}

/* churail on all fours (floor or wall) */
function makeCrawler(scene,spec,wall){const s={...DEF.churail,...spec},root=grp(scene),inner=grp(root),cm=M(s.cloth,{roughness:.85}),sk=M(s.skin);
 add(new T.CapsuleGeometry(.8,1.9,8,28),cm,inner,[0,1.55,-1.2],null,[PI/2,0,0]);for(let i=0;i<6;i++)add(new T.TorusGeometry(.82,.09,8,32),cm,inner,[0,1.55,-2.1+i*.34]);
 const arms=[];for(const d of[-1,1])for(const[pts,front]of[[[[d*.65,1.7,-.3],[d*2,2.7,.1],[d*1.9,.2,1.1]],1],[[[d*.6,1.6,-2.2],[d*2.1,2.6,-2.3],[d*1.8,.2,-3]],0]]){const g=grp(inner);tube(pts,.22,front?sk:cm,g);const h=hand(g,pts[2],d,s);h.rotation.set(-PI/2,0,0);arms.push(g)}
 const head=makeHead(inner,s,'evil');head.g.position.set(0,wall?2.5:2,.75);head.g.rotation.set(wall?-PI/2:0,0,PI);
 if(wall){inner.rotation.x=PI/2}return{root,inner,head,arms,sc:1,s,headY:2,crawler:true,wall}}

function hairPile(scene){const g=grp(scene),l=[];for(let i=0;i<420;i++){const a=rnd()*2*PI,r=rnd()*2.1,x=Math.cos(a)*r,z=Math.sin(a)*r,h=(2.2-r)*.55*rnd();
  l.push(tubeGeo([[x*.3,h+.3,z*.3],[x*.8+rnd()-.5,h+rnd()*.3,z*.8+rnd()-.5],[x*1.3,.05,z*1.3]],.025,true,8,4))}add(merge(l),M('#0e090c',{roughness:.35}),g);return g}
