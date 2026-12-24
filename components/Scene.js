'use client';
import {Canvas,useFrame} from '@react-three/fiber';
import {Component,useEffect,useMemo,useRef,useState} from 'react';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js';

import Hologram from './Hologram';

// A feathered rim shares the tiles' orbit plane and closes with the innermost lane.
const rimFragment=`
 varying vec2 plane;
 uniform float phase;
 void main(){
  vec2 p=plane;
  p.y=(p.y-.17*p.x)/.60;
  float r=length(p);
  float pull=smoothstep(1.08,2.12,phase);
  float horizon=mix(1.28,.025,pull);
  float d=r-horizon;
  float arc=.58+.42*sin(atan(p.y,p.x)+phase*2.);
  float edge=exp(-abs(d)*37.)*arc;
  float glow=exp(-abs(d)*6.)*arc;
  float inside=1.-smoothstep(-.12,.045,d);
  float envelope=smoothstep(.42,1.,phase)*(1.-smoothstep(1.91,2.22,phase));
  gl_FragColor=vec4(mix(vec3(.018,.024,.022),vec3(1.,.56,.15),edge+.13*glow),
                    envelope*max(.78*inside,edge+.17*glow));
 }`;
// Sample triangles in world space so nested model transforms survive normalization.
function modelShape(root){
 root.updateMatrixWorld(true);const vertices=[];
 root.traverse(node=>{
  if(!node.isMesh)return;
  const geometry=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone();
  geometry.applyMatrix4(node.matrixWorld);const attr=geometry.getAttribute('position');
  for(let i=0;i<attr.count;i++)vertices.push(attr.getX(i),attr.getY(i),attr.getZ(i));
  geometry.dispose();
 });
 if(!vertices.length)return null;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.center();g.computeBoundingSphere();
 const scale=1.75/Math.max(.001,g.boundingSphere.radius);g.scale(scale,scale,scale);
 const sampler=new MeshSurfaceSampler({geometry:g}).build();
 const positions=Array.from({length:1280},()=>{const p=new T.Vector3();sampler.sample(p);return p});
 const lines=new T.EdgesGeometry(g,12);g.dispose();return {positions,lines};
}
function Sculpture({motion,model,count,welcome}){
 const gaze=useRef(new T.Vector2());
 useEffect(()=>{
  if(!welcome)return;
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const reset=()=>gaze.current.set(0,0);
  function aim(event){
   if(preference.matches||event.pointerType==='touch')return;
   gaze.current.set(event.clientX/innerWidth*2-1,event.clientY/innerHeight*2-1);
  }
  window.addEventListener('pointermove',aim);
  document.documentElement.addEventListener('pointerleave',reset);
  window.addEventListener('blur',reset);preference.addEventListener('change',reset);
  return()=>{window.removeEventListener('pointermove',aim);document.documentElement.removeEventListener('pointerleave',reset);window.removeEventListener('blur',reset);preference.removeEventListener('change',reset);reset()};
 },[welcome]);
 const wire=useRef(),rim=useRef(),mesh=useRef(),group=useRef(),previous=useRef(-100),previousCluster=useRef(-2);
 const rimUniforms=useMemo(()=>({phase:{value:0}}),[]);
 const [custom,setCustom]=useState(null);
 useEffect(()=>{
  if(!model)return;
  let live=true,shape;
  new GLTFLoader().load(model,({scene})=>{
   if(live){shape=modelShape(scene);setCustom(shape)}
   scene.traverse(n=>{if(n.isMesh){n.geometry.dispose();for(const m of [].concat(n.material)){Object.values(m).forEach(v=>v?.isTexture&&v.dispose());m.dispose()}}});
  },undefined,()=>{if(live)setCustom(null)});
  return()=>{live=false;shape?.lines.dispose()};
 },[model]);
 const shape=custom;
 const cells=useMemo(()=>(shape?.positions||[]).map((pos,i)=>{
  const a=Math.atan2(pos.x,pos.z),noise=Math.sin(i*73.2)*998,shade=noise-Math.floor(noise);
  const normal=shape.normals?.[i];
  const pitch=normal?-Math.asin(T.MathUtils.clamp(normal.y,-1,1)):0;
  const yaw=normal?Math.atan2(normal.x,normal.z):a;
  return {pos,a,shade,pitch,yaw,angle:Math.atan2(pos.y,pos.x),lane:(i*.61803398875)%1,cluster:Math.min(count-1,Math.floor((a+Math.PI)/(2*Math.PI)*count)),dx:Math.sin(a)*(1.4+shade*2.3),dy:Math.sin(i*1.92)*2.7,dz:Math.cos(a)*2};
 }),[shape,count]);
 useEffect(()=>{previous.current=-100;previousCluster.current=-2},[cells]);
 const dummy=useMemo(()=>new T.Object3D(),[]),color=useMemo(()=>new T.Color(),[]);
 useFrame(({camera,pointer,size,viewport},delta)=>{
  const {time,speed}=motion.current,burst=T.MathUtils.smoothstep(time,1.48,2.55);
  const index=time<1.95?-1:Math.min(count-1,Math.floor(Math.max(0,time-1.95)));
  const phase=welcome?motion.current.phase:0;
  const tracking=welcome?1-T.MathUtils.smoothstep(phase,0,.75):0;
  group.current.rotation.order='YXZ';
  group.current.rotation.y=T.MathUtils.damp(group.current.rotation.y,time*.16+tracking*gaze.current.x*.44,6,delta);
  group.current.rotation.x=T.MathUtils.damp(group.current.rotation.x,tracking*gaze.current.y*.18,6,delta);
  const close=T.MathUtils.smoothstep(time,1.6,2.3),wide=size.width>710;
  group.current.position.x=wide?-.83*close:0;group.current.position.y=wide?0:.62*close;
  group.current.scale.setScalar(wide?1.08:.78);
  camera.position.x=T.MathUtils.damp(camera.position.x,time>0?pointer.x*.16+.21*Math.sin(time*2):0,5,delta);
  camera.position.y=T.MathUtils.damp(camera.position.y,time>0?pointer.y*.12:0,5,delta);
  camera.position.z=T.MathUtils.damp(camera.position.z,5.7+speed*.14,5,delta);camera.lookAt(0,0,0);
  rim.current.visible=phase>.42&&phase<2.22;
  rim.current.material.uniforms.phase.value=phase;
  const framing=size.height<=480?.50:.53;
  if(welcome){
   const originY=viewport.height*(size.height<=480?.25:.185);
   group.current.scale.setScalar(framing*(wide?1.08:.94));
   group.current.position.y=originY*(1-T.MathUtils.smoothstep(phase,.1,1.35));
  }
  if(!shape)return;
  wire.current.material.opacity=.23*(1-T.MathUtils.smoothstep(phase,0,.48));
  const place=phase>0||Math.abs(burst-previous.current)>.0004,paint=index!==previousCluster.current;
  if(!place&&!paint)return;
  cells.forEach(({pos,a,shade,pitch,yaw,angle,lane,cluster,dx,dy,dz},i)=>{
   if(place){
    dummy.position.set(pos.x+burst*dx,pos.y+burst*dy,pos.z+burst*dz);
    dummy.rotation.set(pitch+burst*dy,yaw+burst*dx,burst*dz,'YXZ');
    const s=.077*(1+.18*shade)*(1-burst*.5);dummy.scale.set(s,s*.68,s*.19); 
    if(phase>0){
     // Release the surface in bands, keeping each tile on a continuous path.
     const delay=.22*(1.45-pos.y)+.1*lane;
     const peel=T.MathUtils.smoothstep(phase,delay,delay+.76);
     const pull=T.MathUtils.smoothstep(phase,1.08+lane*.32,2.12+lane*.16);
     const flight=Math.max(0,phase-2.08-lane*.24);
     const spin=angle+peel*(1.65+phase*(1.1+.5*lane))+pull*2.3;
     const radius=(1.35+2.9*lane*lane)*(1-.978*pull);
     const escape=flight*flight*(4+lane*8);
     const direction=angle+4.8+lane*2;
     const x=radius*Math.cos(spin);
     const y=radius*(.6*Math.sin(spin)+.17*Math.cos(spin));
     dummy.position.set(
      T.MathUtils.lerp(pos.x,x,peel)+Math.cos(direction)*escape,
      T.MathUtils.lerp(pos.y,y,peel)+Math.sin(direction)*escape,
      T.MathUtils.lerp(pos.z,.36*Math.sin(spin),peel)+flight*(1.1+shade*2)
     );
     const grain=s*(1-peel*(.48+lane*.27));
     dummy.rotation.set(pitch*(1-peel),yaw*(1-peel),T.MathUtils.lerp(spin+1.57,direction,Math.min(1,flight*3))*peel);
     dummy.scale.set(grain*(1+peel*.65+flight*4),grain*(.68+.20*peel),grain*(.19+.49*peel));
    }
    dummy.updateMatrix();mesh.current.setMatrixAt(i,dummy.matrix);
   }
   if(paint){color.set(cluster===index&&shade>.53?'#34d399':shade>.94?'#ccdcd2':shade>.55?'#94a99f':'#73877e');mesh.current.setColorAt(i,color)}
  });
  if(place){mesh.current.instanceMatrix.needsUpdate=true;previous.current=phase>0?-100:burst}
  if(paint){mesh.current.instanceColor.needsUpdate=true;previousCluster.current=index}
 });
 return <group ref={group}>
  <mesh ref={rim} position-z={-.45} visible={false}>
   <planeGeometry args={[5,5]}/>
   <shaderMaterial uniforms={rimUniforms} transparent depthWrite={false} fragmentShader={rimFragment}
    vertexShader="varying vec2 plane;void main(){plane=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"/>
  </mesh>
  {shape?<>
  <lineSegments ref={wire} geometry={shape.lines}><lineBasicMaterial color="#ffffff" transparent opacity={.86}/></lineSegments>
  <instancedMesh ref={mesh} args={[null,null,cells.length]} frustumCulled={false}><boxGeometry/><meshStandardMaterial roughness={.5} metalness={.32}/></instancedMesh>
  </>:<Hologram motion={motion} welcome={welcome} count={count}/>}
 </group>;
}
// The project index remains readable on devices without WebGL.
class GraphicsBoundary extends Component{
 state={failed:false};static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?null:this.props.children}
}
export default function Scene(props){
 return <GraphicsBoundary><Canvas dpr={[1,1.5]} camera={{position:[0,0,5.7],fov:42}} gl={{alpha:true,antialias:true,powerPreference:'high-performance'}}><ambientLight intensity={.55}/><directionalLight position={[-3,4,3]} intensity={2.2}/><directionalLight position={[3,2,-2]} color="#c6e5d4" intensity={2.7}/><Sculpture {...props}/></Canvas></GraphicsBoundary>
}
