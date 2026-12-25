/* Shot builder, animation, camera, captions */
let D,W,H,R,out,ox,cur=-1,shot=null,B=[];
window.init=async(d)=>{D=d;W=d.W;H=d.H;R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(Math.round(W*d.scale),Math.round(H*d.scale),false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
 out=document.createElement('canvas');out.width=W;out.height=H;ox=out.getContext('2d');ox.imageSmoothingQuality='high';await Promise.all([document.fonts.load('700 40px O','a'),document.fonts.load('800 40px N','क')]);
 const L=d.times.lines;B=L.map((l,i)=>i?Math.max(L[i-1][1],l[0]-.15):0);B.push(d.times.duration)};
function dispose(sc){sc.traverse(o=>{o.geometry&&o.geometry.dispose();if(o.material){const m=o.material;if(m.map&&m.map!==_glow)m.map.dispose();m.dispose()}if(o.shadow)o.shadow.dispose()});if(sc.background?.isTexture)sc.background.dispose();R.renderLists.dispose()}
function build(i){const sh=D.story.shots[i],scene=new T.Scene();srand(1000+i*77+(sh.seed||0));_mc.forEach(m=>m.dispose());_mc.clear();_pat.clear();
 const setName=sh.set||D.story.set||'haveli',mood=sh.mood||D.story.mood||'diya',cast=sh.cast||[],people=[];
 const setUpdate=makeSet(scene,setName,mood,{...sh,wide:W>H});
 cast.forEach((c,k)=>{const spec=D.story.characters[c.id];if(!spec)throw new Error('unknown character: '+c.id);srand(5000+[...c.id].reduce((a,ch)=>a*31+ch.charCodeAt(0),7)%90000);
  const p=(c.action==='crawl'||c.action==='climb')?makeCrawler(scene,spec,c.action==='climb'):makeChar(scene,spec,{prop:c.prop,pose:c.pose,emotion:c.emotion||(spec.type==='churail'?'evil':'neutral')});
  p.c=c;p.x=c.x??(cast.length>1?(k-(cast.length-1)/2)*3:0);p.z=c.z??0;p.face=c.face??(cast.length>1?-p.x*.08:0);p.phase=k*1.7;p.y=c.y??(p.wall?2.2:setName==='wellinside'?-7:0);
  p.root.position.set(p.x,p.y,p.z);people.push(p);if(c.action==='to_hair'){p.pile=hairPile(scene);p.pile.position.set(p.x,0,p.z)}});
 if(sh.crowd){const cols=['#d47c12','#2f7d4f','#7a2f8a','#b8432a','#1f6f80'],n=sh.crowd.count||12,per=W>H?8:5;for(let k=0;k<n;k++){srand(900+k);const p=makeChar(scene,{type:sh.crowd.type||'girl',cloth:cols[k%5]},{prop:sh.crowd.prop??'diya'});
   p.root.position.set((k%per-(per-1)/2)*2.3+(Math.floor(k/per)%2)*.7,0,-Math.floor(k/per)*1.3+(people.length?-1.5:1));people.push(Object.assign(p,{c:{id:'_c'+k},x:p.root.position.x,y:0,z:p.root.position.z,face:0,phase:k,crowd:true}))}}
 if(sh.camera?.type==='feet'){const q=new T.PointLight(0xffd0a0,9,7,1.5);q.position.set(2.2,1.8,1.5);scene.add(q)}
 const tg=people.find(p=>p.c.id===(sh.camera?.target||sh.speaker))||people.find(p=>!p.crowd)||null;
 const focus=new T.Vector3(tg?tg.x:0,tg?(tg.crawler?2.5:tg.y+tg.headY*tg.sc):4.5,tg?tg.z:0);if(tg&&tg.wall)focus.y=tg.y+2;lights(scene,mood,focus);
 if(shot)dispose(shot.scene);const cam=new T.PerspectiveCamera(32,W/H,.1,200);shot={scene,cam,sh,people,tg,setUpdate,setName,mood};cur=i}
function frameCam(u,t,dur){const{cam,sh,people,tg,setName}=shot,C=sh.camera||{};let type=C.type||(setName==='shadows'||sh.crowd?'wide':'close');
 if(dur>4.5&&u>.55&&type==='medium')type='close';else if(dur>4.5&&u>.55&&type==='close')type='extreme';
 const k=tg?tg.sc:1,x=tg?tg.x:0,z=tg?tg.z:0,y0=tg?tg.y:0;let lx=x,ly,h,w,lz=z,el=0,az=0;
 [ly,h,w]={extreme:[5.55,2.8,2.4],close:[5.05,4.4,3.1],medium:[4.0,6.8,4.4],full:[3.3,8.6,5],wide:[3.6,10,7],feet:[.55,2.4,2.6],low:[4.4,6.4,4.2],high:[3.4,7.5,5]}[type]||[5.05,4.4,3.1];ly=y0+ly*k;h*=k;w*=k;
 if(tg&&tg.crawler){ly=tg.wall?tg.y+2.2:1.9;h=type==='wide'||type==='full'?9:5.4;w=type==='wide'?8:5;lz=z+(tg.wall?1.5:0);el=tg.wall?0:.12}
 if(type==='wide'&&people.length){const xs=people.map(p=>p.x);lx=(Math.min(...xs)+Math.max(...xs))/2;w=Math.max(w,Math.max(...xs)-Math.min(...xs)+3);lz=0}
 if(type==='feet'){el=.36;az=.85}if(type==='low')el=-.22;if(type==='high'||sh.crowd)el=.28;
 if(tg&&tg.c.action==='to_hair'){const m=Math.min(1,u*1.6);ly+=(1.3-ly)*m;h+=(5.5-h)*m;el=.2*m}
 if(setName==='shadows'){lx=0;ly=5.4;h=9.6;w=W>H?14:7.4;lz=-3.7;const o=shot.scene.userData.odd;if(C.type==='close'&&o){lx=o.x;ly=o.y;h=4;w=3}}
 const tv=Math.tan(16*PI/180);let d=Math.max(h/2/tv,w/2/(tv*cam.aspect));const e=u*u*(3-2*u),mv=C.move||'push';
 if(mv==='push')d*=1.1-.14*e;if(mv==='pull')d*=.92+.2*e;if(mv==='left')az+=.16-.32*e;if(mv==='right')az+=-.16+.32*e;if(mv==='orbit')az+=-.35+.7*e;
 let jx=0,jy=0;if(mv==='shake'){jx=Math.sin(t*47)*.07;jy=Math.sin(t*61)*.06}
 cam.position.set(lx+Math.sin(az)*Math.cos(el)*d+jx,ly+Math.sin(el)*d+jy,lz+Math.cos(az)*Math.cos(el)*d);
 if(setName==='wellinside'){cam.position.set(lx,8.5*Math.max(1,.7/cam.aspect),2.2);ly=-4;lz=0}
 cam.lookAt(lx+jx,ly+jy,lz)}
function animate(p,u,t,talk){const a=p.c.action||'idle',h=p.head,r=p.root,emo=p.c.emotion;r.visible=true;r.position.set(p.x,p.y,p.z);r.rotation.set(0,p.face,0);r.scale.setScalar(p.sc);
 p.inner.position.y=.03*Math.sin(t*2.3+p.phase);const base=p.crawler?[h.g.rotation.x,0]:[0,0];if(!p.crawler){h.g.rotation.set(.02*Math.sin(t*1.9+p.phase),.07*Math.sin(t*1.1+p.phase),0)}
 const blink=((t+p.phase*1.3)%3.3)<.13||a==='sleep';h.lids.forEach(l=>l.visible=blink);h.irises.forEach(i=>{i.visible=!blink;i.position.x=a==='look_left'?-.055:a==='look_right'?.055:0});
 const open=Math.max(talk,emo==='scared'?.18:0);h.hole.scale.y=.02+.14*open;h.lower.position.y=-.15*open;
 if(shot.setName==='wellinside'&&!p.crawler)h.g.rotation.x-=.85;
 if(talk>.05&&!p.crawler)h.g.rotation.x+=.05*talk;
 const e=Math.min(1,Math.max(0,(u-.15)/.6)),bob=Math.abs(Math.sin(t*7))*.12;
 if(a==='tremble')r.position.x+=Math.sin(t*55)*.045;if(a==='nod')h.g.rotation.x+=.16*Math.sin(t*9);if(a==='no')h.g.rotation.y+=.3*Math.sin(t*9);
 if(a==='look_left')h.g.rotation.y=-.35;if(a==='look_right')h.g.rotation.y=.35;if(a==='turn_head')h.g.rotation.y=.9*e;
 if(a==='head_spin'){h.g.rotation.z=PI*e;h.g.rotation.y=Math.sin(u*PI*4)*.25*(1-e)}
 if(a==='approach'){r.position.z+=2.4*u;r.position.y+=bob}if(a==='walk_left'){r.position.x+=2-4*u;r.position.y+=bob;r.rotation.y=-.5}if(a==='walk_right'){r.position.x+=-2+4*u;r.position.y+=bob;r.rotation.y=.5}
 if(a==='float')r.position.y+=.6+1.2*e+.12*Math.sin(t*3);if(a==='jump')r.position.y+=2*Math.sin(PI*Math.min(1,u*1.6));if(a==='fall')r.position.y+=9*Math.max(0,1-u*1.8);
 if(a==='laugh'){h.g.rotation.x-=.12+.08*Math.sin(t*18);r.position.y+=.05*Math.sin(t*18)}
 if(a==='vanish'){const k=1-Math.min(1,Math.max(0,(u-.45)/.3));r.scale.set(p.sc*k+.001,p.sc*(2-k),p.sc*k+.001);r.visible=k>.02}
 if(a==='appear'){const k=Math.min(1,Math.max(0,(u-.2)/.2));r.scale.setScalar(p.sc*(.001+k));r.visible=k>.01}
 if(a==='to_hair'){const k=Math.min(1,Math.max(0,(u-.2)/.5));r.scale.set(p.sc*(1-k*.3),p.sc*(1-k)+.001,p.sc*(1-k*.3));r.visible=k<.97;p.pile.scale.setScalar(.05+k*.95);p.pile.visible=k>0}
 if(p.crawler){const q=Math.sin(u*PI*6);p.arms.forEach((g,i)=>{g.position.y=Math.max(0,(i%3?-q:q))*.22});if(p.wall)r.position.y+=1.4*u;else r.position.z+=2*u;h.g.rotation.z=PI+.25*Math.sin(t*5)}
 if(p.prop&&p.prop.userData.flame){const f=1+.14*Math.sin(t*23)+.09*Math.sin(t*37);p.prop.userData.flame[0].scale.y=f;p.prop.userData.flame[1].scale.setScalar(1.5*f)}}
function caption(text,pos){if(!text)return;const wide=W>H,fs=Math.round(wide?H*.058:W*.062);ox.font=`700 ${fs}px O, N`;ox.textAlign='center';ox.textBaseline='middle';
 const max=W*(wide?.72:.86),lines=[''];for(const w of text.split(' ')){const s=lines[lines.length-1],n=s?s+' '+w:w;if(ox.measureText(n).width>max&&s)lines.push(w);else lines[lines.length-1]=n}
 const lh=fs*1.45,y=(pos==='top'?H*.13:H*(wide?.86:.76))-(lines.length-1)*lh/2;ox.lineJoin='round';ox.lineWidth=fs*.2;ox.strokeStyle='#140604';ox.fillStyle='#fff';
 lines.forEach((l,i)=>{ox.strokeText(l,W/2,y+i*lh);ox.fillText(l,W/2,y+i*lh)})}
window.frame=(n)=>{const t=n/D.fps;let i=0;while(i<D.story.shots.length-1&&t>=B[i+1])i++;if(i!==cur)build(i);
 const dur=Math.max(.2,B[i+1]-B[i]),u=Math.min(1,Math.max(0,(t-B[i])/dur)),env=D.times.env[n]||0,sh=shot.sh;
 shot.people.forEach(p=>animate(p,u,t,p.c.id===sh.speaker?env:0));shot.setUpdate(t,u);frameCam(u,t,dur);R.render(shot.scene,shot.cam);
 ox.drawImage(R.domElement,0,0,W,H);const g=ox.createRadialGradient(W/2,H*.46,Math.min(W,H)*.35,W/2,H*.5,Math.max(W,H)*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');ox.fillStyle=g;ox.fillRect(0,0,W,H);
 const L=D.times.lines[i];if(t>=L[0]-.12&&t<=L[1]+.35)caption(sh.caption??sh.text,sh.caption_pos);
 return out.toDataURL('image/jpeg',.93)};
