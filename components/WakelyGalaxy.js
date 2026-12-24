'use client';

import { useEffect, useRef, useState } from 'react';

const TAU = 2 * Math.PI;
const names = { galaxy: 'Spiral galaxy', relay: 'Orbital web relay', network: 'Outreach constellation' };

function buildScene(theme) {
  let seed = 18319;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const noise = () => random() + random() + random() - 1.5;
  const points = [], paths = [];
  const stars = Array.from({ length: 95 }, () => [random(), random(), random()]);
  if (theme === 'galaxy') {
    for (let i = 0; i < 5400; i++) {
      const r = random() ** 1.35, arm = i % 3;
      const a = arm * TAU / 3 + 4.7 * Math.sqrt(r) + noise() * (.34 + .75 * (1 - r));
      points.push([r * Math.cos(a), noise() * (.025 + .06 * (1-r)**4), r * Math.sin(a),
        r < .16 ? '#ffd0a4' : ['#9abffb','#bc9cec','#83d6e8'][arm], .45 + random() ** 4 * 1.3, .23 + random() * .52]);
    }
  } else if (theme === 'relay') {
    // Latitude and longitude traces surround a globe with three inclined signal orbits.
    const ring = (fn, color, signal) => paths.push({ vertices: Array.from({length: 97}, (_, i) => fn(i * TAU / 96)), color, signal });
    for (let i = -4; i <= 4; i++) {
      const lat = i * Math.PI / 10;
      ring(a => [.64*Math.cos(lat)*Math.cos(a), .64*Math.sin(lat), .64*Math.cos(lat)*Math.sin(a)], '#458c83');
    }
    for (let i = 0; i < 8; i++) {
      const lon = i * Math.PI / 8;
      ring(a => [.64*Math.cos(a)*Math.cos(lon), .64*Math.sin(a), .64*Math.cos(a)*Math.sin(lon)], '#397e87');
    }
    for (let i = 0; i < 3; i++) {
      const tilt = i * 1.04 - .85, r = .84 + i * .075;
      ring(a => [r*Math.cos(a), r*Math.sin(a)*Math.sin(tilt), r*Math.sin(a)*Math.cos(tilt)], ['#95f2cf','#80d7ed','#ffc68a'][i], true);
    }
  } else {
    // Evenly spaced hubs with short links between neighboring regions.
    for (let i = 0; i < 64; i++) {
      const y = 1 - 2*(i+.5)/64, a = i * 2.39996, r = Math.sqrt(1-y*y);
      points.push([r*Math.cos(a), y, r*Math.sin(a), i%5 ? '#e5b6ff' : '#ffd398', i%5 ? 2 : 3.5, .95]);
    }
    points.forEach((p,i) => points.slice(i+1).forEach(q => {
      if (Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]) < .51)
        paths.push({vertices:[p,q],color:'#b991dc',signal:random()<.18});
    }));
  }
  return {points, paths, stars};
}

export default function WakelyGalaxy({theme = 'galaxy'}) {
  const ref = useRef(null), control = useRef(null);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d');
    if (!ctx) return;
    const {points, paths, stars} = buildScene(theme);
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !media.matches, visible = false, frame = 0, last = 0, time = 0;
    let yaw = .22, pitch = theme === 'galaxy' ? -.43 : -.22, drag;
    let w = 0, h = 0;
    setPaused(!playing);
    function draw(now) {
      frame = 0;
      if (!visible || document.hidden || !w || !h) return;
      if (playing && last && !drag) time += Math.min(now-last, 65)*.001;
      last = now;
      const a = yaw + time * .12, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const radius = Math.min(w*.43,h*(theme === 'galaxy' ? .64 : .38));
      const project = ([x,y,z]) => {
        const side = x*ca-z*sa, depth = x*sa+z*ca;
        const k = 3.8/(3.8-depth*cp-y*sp);
        const height = y*cp-depth*sp;
        return [w*.5+(side*.978+height*.208)*radius*k,h*.48+(height*.978-side*.208)*radius*k,k];
      };
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle = '#b7cfe8';
      for (const [x,y,v] of stars) { ctx.globalAlpha=.16+v*.5; ctx.fillRect(x*w,y*h,1,1); }
      ctx.globalAlpha=1;
      const glow = ctx.createRadialGradient(w*.5,h*.48,0,w*.5,h*.48,radius*.72);
      glow.addColorStop(0, theme==='galaxy' ? '#fff1ce' : theme==='relay' ? '#70dfcc45' : '#d190e838');
      glow.addColorStop(.12,theme==='galaxy' ? '#f9b18e90' : '#8cd1ce22');
      glow.addColorStop(1,'transparent'); ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      paths.forEach(({vertices,color,signal},i) => {
        const screen = vertices.map(project);
        ctx.strokeStyle=color;ctx.globalAlpha=signal ? .73 : .29;ctx.beginPath();
        screen.forEach(([x,y],j)=>j ? ctx.lineTo(x,y) : ctx.moveTo(x,y));ctx.stroke();
        if(signal){
          const u=((time*.13+i*.317)%1)*(screen.length-1), j=Math.floor(u), f=u-j;
          const [x,y]=screen[j], [nx,ny]=screen[j+1];
          ctx.globalAlpha=1;ctx.fillStyle='#fff0c8';ctx.beginPath();
          ctx.arc(x+(nx-x)*f,y+(ny-y)*f,2.3,0,TAU);ctx.fill();
        }
      });
      for(const p of points){
        const [x,y,k]=project(p), size=p[4]*k;
        ctx.globalAlpha=Math.min(1,p[5]*k);ctx.fillStyle=p[3];ctx.fillRect(x-size/2,y-size/2,size,size);
      }
      ctx.globalAlpha=1;
      if(playing) schedule();
    }
    function schedule(){if(!frame && visible && !document.hidden) frame=requestAnimationFrame(draw);}
    function rotate(dx,dy){yaw+=dx;pitch=Math.max(-1.48,Math.min(1.48,pitch+dy));schedule();}
    function toggle(){playing=!playing;last=0;setPaused(!playing);schedule();}
    function preference(){playing=media.matches;toggle();}
    function visibility(){last=0;schedule();}
    control.current={toggle,rotate,
      down(e){if(!e.isPrimary || e.button!==0)return;drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);},
      move(e){if(!drag || !e.isPrimary)return;rotate((e.clientX-drag[0])*.009,(e.clientY-drag[1])*.009);drag=[e.clientX,e.clientY];},
      up(){drag=null;}
    };
    const resize=new ResizeObserver(()=>{
      w=canvas.clientWidth;h=canvas.clientHeight;
      const dpr=Math.min(devicePixelRatio,2);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);schedule();
    });
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;schedule();});
    resize.observe(canvas);observer.observe(canvas);
    media.addEventListener('change',preference);document.addEventListener('visibilitychange',visibility);
    return ()=>{control.current=null;resize.disconnect();observer.disconnect();cancelAnimationFrame(frame);media.removeEventListener('change',preference);document.removeEventListener('visibilitychange',visibility);};
  },[theme]);
  return <div className="orbitDemo">
    <canvas ref={ref} tabIndex={0} aria-label={names[theme]+'. Drag or use arrow keys to rotate.'}
      onPointerDown={e=>control.current?.down(e)} onPointerMove={e=>control.current?.move(e)}
      onLostPointerCapture={()=>control.current?.up()} onPointerUp={()=>control.current?.up()} onPointerCancel={()=>control.current?.up()}
      onKeyDown={e=>{const step={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];if(step){e.preventDefault();control.current?.rotate(...step);}}}/>
    <div className="orbitControls"><span>Drag to orbit</span><button type="button" aria-label={(paused?'Play ':'Pause ')+names[theme]} onClick={()=>control.current?.toggle()}>{paused?'Play':'Pause'}</button></div>
  </div>;
}
