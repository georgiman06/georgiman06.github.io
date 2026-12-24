'use client';
import {useEffect,useRef} from 'react';
import * as T from 'three';
import {siteConfig} from '../src/config/siteConfig';

const vertex = `
attribute float seed;
uniform float tm, phase, speed, ratio;
uniform vec2 gaze;
varying float tint;
void main(){
 vec3 p=position;
 p.xy+=vec2(sin(tm*.16+seed*30.),cos(tm*.12+seed*40.))*.15;
 p.z=mod(position.z+tm*.05+smoothstep(1.7,3.6,phase)*1.9+14.,14.)-10.;
 p.xy+=gaze*(p.z+10.)*.012;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(ratio*(2.5+6.*seed)/max(.7,-mv.z),1.,4.)*(1.+speed*.2);
 tint=seed;
}`;
const fragment = `
uniform vec3 silver,sage;
varying float tint;
void main(){
 float radius=length(gl_PointCoord-.5)*2.;
 gl_FragColor=vec4(mix(silver,sage,tint),(.08+.29*tint)*(1.-smoothstep(.1,1.,radius)));
}`;

export default function Cosmos({state: supplied}){
 const background=useRef({phase:3.6,time:3,speed:0});const state=supplied||background;
 const host=useRef(null);
 useEffect(()=>{
  const el=host.current;
  let renderer;
  try{renderer=new T.WebGLRenderer({alpha:true,antialias:false,powerPreference:'high-performance'})}catch{return}
  el.appendChild(renderer.domElement);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,45);camera.position.z=4.5;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const lightDevice=innerWidth<720||navigator.hardwareConcurrency<=4;
  const u={tm:{value:0},phase:{value:0},speed:{value:0},ratio:{value:1},gaze:{value:new T.Vector2()},
   silver:{value:new T.Color(siteConfig.intro.particleColors[0])},sage:{value:new T.Color(siteConfig.intro.particleColors[1])}};
  const amount=lightDevice?1100:2400,positions=new Float32Array(amount*3),seeds=new Float32Array(amount);
  for(let i=0;i<amount;i++){
   positions.set([(Math.random()-.5)*23,(Math.random()-.5)*14,(Math.random()-.5)*14],i*3);
   seeds[i]=Math.random();
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(positions,3));
  geometry.setAttribute('seed',new T.BufferAttribute(seeds,1));
  const material=new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false});
  const stars=new T.Points(geometry,material);stars.frustumCulled=false;scene.add(stars);
  renderer.setClearColor(0,0);
  const pointer=new T.Vector2(),neutral=new T.Vector2();
  function aim(e){pointer.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)}
  function resize(){
   const w=el.clientWidth,h=el.clientHeight;
   renderer.setPixelRatio(Math.min(devicePixelRatio,lightDevice?1.25:1.6));renderer.setSize(w,h,false);
   camera.aspect=w/h;camera.updateProjectionMatrix();u.ratio.value=renderer.getPixelRatio();
  }
  resize();const observer=new ResizeObserver(resize);observer.observe(el);window.addEventListener('pointermove',aim,{passive:true});
  let id=0,last=0,elapsed=0;
  function draw(now){
   id=requestAnimationFrame(draw);if(document.hidden)return;
   const s=state.current,dt=Math.min(.06,(now-last)/1000);last=now;elapsed+=dt;
   u.tm.value=reduced.matches?0:elapsed;u.phase.value=s.phase;u.speed.value=reduced.matches?0:s.speed;
   u.gaze.value.lerp(reduced.matches?neutral:pointer,1-Math.exp(-dt*5));
   renderer.render(scene,camera);
  }
  id=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(id);observer.disconnect();window.removeEventListener('pointermove',aim);geometry.dispose();material.dispose();renderer.dispose();renderer.domElement.remove()};
 },[state]);
 return <div ref={host} className="cosmos" aria-hidden="true"/>;
}

