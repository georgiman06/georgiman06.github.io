'use client';
import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';

const tau=2*Math.PI;
function buildCircuit(){
 let seed=90210;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const wires={xyz:[],data:[]},lights={xyz:[],data:[]};
 function vertex(batch,p,layer,distance,strength){
  batch.xyz.push(...p.toArray());
  batch.data.push(layer,distance,strength);
 }
 function trace(path,layer,strength){
  let distance=random()*12;
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],length=a.distanceTo(b);
   vertex(wires,a,layer,distance,strength);
   vertex(wires,b,layer,distance+length,strength);
   const samples=Math.max(1,Math.ceil(length/.047));
   for(let n=0;n<samples;n++){
    if(random()<.34)continue;
    const f=n/samples;
    vertex(lights,a.clone().lerp(b,f),layer,distance+length*f,strength*(.3+random()));
   }
   distance+=length;
  }
 }
 function sphere(r,lat,lon){
  return new T.Vector3(r*Math.cos(lat)*Math.cos(lon),r*Math.sin(lat),r*Math.cos(lat)*Math.sin(lon));
 }
 // Copper traces turn along meridians, step between latitudes and terminate at signal pads.
 for(let i=0;i<220;i++){
  const layer=i%3,r=[1.53,1.27,.85][layer]+random()*.035;
  let lat=Math.asin(random()*1.90-.95),lon=random()*tau;
  const path=[sphere(r,lat,lon)];
  for(let run=0;run<3;run++){
   const span=(.07+random()*.58)*(random()<.5?-1:1);
   for(let k=0;k<7;k++){if(run===1)lat+=span/18;else lon+=span/7;path.push(sphere(r,lat,lon))}
  }
  trace(path,layer,.25+random()*.63);
  vertex(lights,path[0],layer,lon,1.25);
 }
 // Broken orbital rails and their engraved ticks live on independently rotating planes.
 for(let k=0;k<15;k++){
  const layer=k%3,r=k<6?.23+k*.047:.72+(k-6)*.108;
  const tilt=new T.Euler(Math.sin(k*3)*.95,Math.cos(k*2)*.82,k*.63);
  const point=(a,radius)=>new T.Vector3(radius*Math.cos(a),radius*Math.sin(a),0).applyEuler(tilt);
  const offset=random()*tau;
  for(let arc=0;arc<3;arc++){
   const start=offset+arc*tau/3;
   trace(Array.from({length:52},(_,n)=>point(start+n*.037,r)),layer,k<6?1:.78);
  }
  for(let tick=0;tick<72;tick++){
   const angle=offset+tau*tick/72;
   trace([point(angle,r),point(angle,r+(tick%6===0?.045:.017))],layer,.46);
  }
 }
 // Connect the luminous nucleus to selected junctions across the volume.
 for(let i=0;i<32;i++){
  const lat=Math.asin(random()*2-1),lon=random()*tau;
  trace([sphere(.20,lat,lon),sphere(.55,lat,lon),sphere(.68,lat+.09,lon+.11),sphere(1.48,lat+.09,lon+.11)],1,.32+random()*.25);
 }
 // Each packet carries a tapering wake. Its vertices stay in the same point
 // buffer as the circuit lights through the entire entry sequence.
 for(let stream=0;stream<3;stream++){
  for(let packet=0;packet<2;packet++){
   for(let i=0;i<210;i++){
    const tail=i/209, spread=.004+.038*tail;
    const offset=new T.Vector3((random()-.5)*spread,(random()-.5)*spread,(random()-.5)*spread);
    vertex(lights,offset,3+stream,packet*Math.PI+tail*.95,1.6*(1-tail)**1.4+.09);
   }
  }
 }
 function geometry(batch){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(batch.xyz,3));
  g.setAttribute('signal',new T.Float32BufferAttribute(batch.data,3));
  return g;
 }
 return {wires:geometry(wires),lights:geometry(lights)};
}

const vertexShader=`
attribute vec3 signal;
uniform float tick,phase,chapter,pixelRatio,highlight,launch;
uniform vec2 landing;
varying float energy,opacity;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec3 p=position;
 float layer=signal.x;
 // Phase adds angular travel to the running clock without resetting the pose.
 float drive=tick+phase*phase*.74;
 float breath=sin(tick*1.68);
 if(layer<3.){
  p.xz=turn(drive*(layer==1.?-.37:.24+layer*.09)+layer*.72)*p.xz;
  p.yz=turn(.28*sin(drive*.48+layer)+layer*.21)*p.yz;
  p.xy=turn(.13*sin(drive*.61+layer)+.07*p.y*sin(drive*.94))*p.xy;
  p*=1.+.035*sin(tick*1.68-layer*.65);
 }else{
  float stream=layer-3.;
  float a=drive*(1.58+.19*stream)-signal.y+stream*2.09;
  float r=1.54+.09*stream+.07*sin(2.*a+tick*.72);
  p+=vec3(r*cos(a),.11*sin(2.*a+stream),r*sin(a));
  p.yz=turn(.30+stream*.29+.19*sin(drive*.48+stream))*p.yz;
  p.xy=turn(stream*1.03+.20*sin(drive*.37))*p.xy;
 }
 float lane=fract(signal.y*.618+layer*.31);
 float peel=smoothstep(.02+lane*.26,.88+lane*.24,phase);
 float pull=smoothstep(1.02+lane*.18,2.17+lane*.10,phase);
 float flight=max(0.,phase-2.08-lane*.24);
 float a=atan(p.y,p.x+.00001)+peel*(1.85+phase*1.24)+pull*2.45;
 float radius=(1.2+2.65*lane*lane)*(1.-.98*pull);
 vec3 orbit=vec3(radius*cos(a),radius*(.61*sin(a)+.17*cos(a)),.31*sin(a));
 p=mix(p,orbit,peel)+vec3(cos(a),sin(a),.5)*flight*flight*(4.+lane*8.);
 p+=normalize(p+.001)*smoothstep(1.48,2.55,chapter)*(.4+1.7*lane);
 float pulse=pow(.5+.5*cos(signal.y*6.-drive*4.8+layer*1.5),10.);
 energy=signal.z*(.48+pulse*.98)+.22*(1.-smoothstep(.25,1.5,length(position)));
 if(layer>=3.)energy=signal.z*(1.25+.15*breath);
 energy+=highlight*.24*(1.-smoothstep(.05,.65,abs(layer-mod(floor(chapter),3.))));
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp((1.+energy*3.8)*pixelRatio*4./max(1.,-mv.z),1.,12.);
 opacity=1.-smoothstep(2.9,3.6,phase);
 // Detach the first packet of the outer stream, including its original wake.
 if(layer==3. && signal.y<1.){
  float travel=smoothstep(.18*signal.y,1.,launch);
  vec2 origin=gl_Position.xy/gl_Position.w;
  vec2 path=mix(origin,landing,travel);
  path+=vec2(.22,.54)*sin(3.14159*travel);
  gl_Position.xy=path*gl_Position.w;
  gl_PointSize*=1.+.55*sin(3.14159*travel);
  opacity*=1.-smoothstep(.95,1.,travel);
 }else{
  opacity*=1.-smoothstep(.12,.81,launch);
 }
}`;
const fragmentShader=`
varying float energy,opacity;
uniform float phase;
void main(){
 float alpha=opacity;
 #ifdef SPARK
 float radius=length(gl_PointCoord-.5)*2.;
 alpha*=1.-smoothstep(.06,1.,radius);
 #else
 alpha*=.60*(1.-smoothstep(.4,1.1,phase));
 #endif
 vec3 c=mix(vec3(.76,.24,.033),vec3(1.,.77,.35),smoothstep(.34,1.32,energy));
 gl_FragColor=vec4(c,clamp(energy*alpha,0.,1.));
}`;
const glowVertex='varying vec2 coord;void main(){coord=uv-.5;vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);mv.xy+=position.xy;gl_Position=projectionMatrix*mv;}';
const glowFragment=`
varying vec2 coord;
uniform float tick,phase,chapter,launch;
void main(){
 float r=length(coord);
 float beat=.5+.5*sin(tick*1.68);
 float glow=.32*exp(-(15.-4.*beat)*r)+.75*exp(-54.*r);
 float lens=.22*exp(-abs(coord.y)*230.-abs(coord.x)*23.);
 float alpha=(glow+lens)*(.72+.36*beat+.45*smoothstep(0.,.35,phase))*(1.-smoothstep(.35,.94,phase))*(1.-smoothstep(1.5,2.5,chapter));
 alpha*=1.-smoothstep(.12,.81,launch);
 gl_FragColor=vec4(1.,.46+.48*exp(-r*40.),.12+.50*exp(-r*45.),alpha);
}`;
const sparkDefines={SPARK:1};
export default function Hologram({motion,welcome,count}){
 const geometry=useMemo(buildCircuit,[]);
 const body=useRef();
 const wires=useRef(),sparks=useRef(),glow=useRef(),clock=useRef(0);
 const reduced=useRef(false);
 const uniforms=useMemo(()=>({tick:{value:0},launch:{value:0},landing:{value:new T.Vector2()},phase:{value:0},chapter:{value:0},pixelRatio:{value:1},highlight:{value:0}}),[]);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  function update(){reduced.current=media.matches}
  update();media.addEventListener('change',update);
  return()=>media.removeEventListener('change',update);
 },[]);
 useFrame(({gl},dt)=>{
  if(!reduced.current)clock.current+=Math.min(dt,.08);
  const phase=welcome?motion.current.phase:0;
  const drift=welcome&&!reduced.current?1-T.MathUtils.smoothstep(phase,0,.92):0;
  const t=clock.current;
  body.current.position.set(drift*.095*Math.sin(t*.69),drift*.082*Math.sin(t*1.03),0);
  for(const ref of [wires,sparks,glow]){
   const live=ref.current.uniforms;
   live.tick.value=t;
   live.launch.value=welcome||reduced.current?0:(motion.current.launch||0);
   if(motion.current.rocketTarget)live.landing.value.fromArray(motion.current.rocketTarget);
   live.phase.value=phase;
   live.chapter.value=motion.current.time;
   live.highlight.value=motion.current.time>=2&&motion.current.time<2+count?1:0;
   live.pixelRatio.value=gl.getPixelRatio();
  }
 });
 const material={uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending};
 return <group ref={body}>
  <lineSegments geometry={geometry.wires} frustumCulled={false}><shaderMaterial ref={wires} {...material}/></lineSegments>
  <points geometry={geometry.lights} frustumCulled={false}><shaderMaterial ref={sparks} {...material} defines={sparkDefines}/></points>
  <mesh><planeGeometry args={[4.4,4.4]}/><shaderMaterial ref={glow} uniforms={uniforms} vertexShader={glowVertex} fragmentShader={glowFragment} transparent depthWrite={false} blending={T.AdditiveBlending}/></mesh>
 </group>;
}
