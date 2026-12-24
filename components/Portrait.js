'use client';
import {useEffect,useRef} from 'react';
export default function Portrait({src,alt}){
 const ref=useRef(null);
 useEffect(()=>{
  const canvas=ref.current, ctx=canvas.getContext('2d'), img=new Image(), still=document.createElement('canvas');
  const thumbnails=Array.from({length:4},(_,i)=>{
   const sheet=document.createElement('canvas');sheet.width=54;sheet.height=40;
   const c=sheet.getContext('2d');c.fillStyle=i===1?'#214b3c':'#202823';c.fillRect(0,0,54,40);
   c.strokeStyle='#83d7af';c.fillStyle='#83d7af';c.lineWidth=1.5;
   if(i===1){c.strokeRect(4,4,46,32);c.strokeRect(24,4,1,32);c.beginPath();c.arc(27,20,6,0,7);c.stroke()}
   else if(i===2){for(let k=0;k<6;k++){const h=6+k*3;c.fillRect(5+k*8,34-h,4,h)}}
   else if(i===0){c.beginPath();for(let k=0;k<9;k++)c.lineTo(2+k*6,28-k*2+Math.sin(k*3)*7);c.stroke()}
   else{c.strokeRect(4,5,46,30);c.fillRect(8,9,23,3);c.strokeRect(9,17,35,6);c.fillRect(9,27,11,4)}
   return sheet;
  });
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let alive=true,visible=false,ready=false,frame=0,start=null,trail=[];
  const draw=(now)=>{
   frame=0;if(!ready||!visible)return;
   if(start===null)start=now;
   const assembly=media.matches?0:Math.max(0,1-(now-start)/1150);
   trail=media.matches?[]:trail.filter(p=>now-p.t<440);
   const w=canvas.width,h=canvas.height;
   ctx.clearRect(0,0,w,h);
   ctx.drawImage(still,0,0);
   const unit=Math.max(12,Math.round(w/24));
   for(let y=0;(assembly||trail.length)&&y<h;y+=unit)for(let x=0;x<w;x+=unit){
    const seed=Math.sin(x*13.17+y*9.73);
    let amount=assembly;
    for(const p of trail)amount=Math.max(amount,(1-(now-p.t)/440)*Math.max(0,1-Math.hypot(x-p.x,y-p.y)/(w*.18)));
    if(amount<.025)continue;
    const dx=Math.round(seed*unit*amount*2.8),dy=Math.round(Math.cos(x+y)*unit*amount*3);
    ctx.clearRect(x,y,unit,unit);
    ctx.drawImage(still,x,y,unit,unit,x+dx,y+dy,unit,unit);
    if(seed>.27&&amount>.22){
     ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=amount*.88;
     ctx.fillStyle=seed>.92?'#34d399':seed>.7?'#a855f7':'#211930';ctx.fillRect(x+dx,y+dy,unit,unit);
     if(seed<.86)ctx.drawImage(thumbnails[(x/unit+y/unit)%4],x+dx,y+dy,unit,unit);ctx.strokeStyle='#c8d1ce';ctx.lineWidth=1;ctx.beginPath();
     for(let k=0;k<6;k++){const px=x+dx+k*unit/5,py=y+dy+unit*(.5+.25*Math.sin(k*2+seed*12));if(k)ctx.lineTo(px,py);else ctx.moveTo(px,py)}ctx.stroke();ctx.restore();
    }
   }
   if(assembly||trail.length)schedule();
  };
  function schedule(){if(!frame&&visible&&ready)frame=requestAnimationFrame(draw)}
  function sample(x,y){trail.push({x,y,t:performance.now()});trail=trail.slice(-6);schedule()}
  function pointer(e){const r=canvas.getBoundingClientRect();sample((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height)}
  let lastY=window.scrollY;
  function scroll(){const speed=Math.min(1,Math.abs(window.scrollY-lastY)/55);lastY=window.scrollY;if(speed>.02&&visible&&canvas.parentElement.style.visibility!=="hidden"&&matchMedia('(pointer: coarse)').matches)sample(canvas.width*(.38+.28*speed),canvas.height*(.38+.2*Math.sin(window.scrollY*.012)))}
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()});observer.observe(canvas);
  img.onload=()=>{if(!alive)return;
   const ratio=Math.min(1,800/img.naturalHeight);
   still.width=canvas.width=Math.round(img.naturalWidth*ratio);still.height=canvas.height=Math.round(img.naturalHeight*ratio);
   canvas.style.aspectRatio=canvas.width+'/'+canvas.height;
   still.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);ready=true;schedule()};
  img.src=src;canvas.addEventListener('pointermove',pointer);canvas.addEventListener('pointerdown',pointer);window.addEventListener('scroll',scroll,{passive:true});
  return()=>{alive=false;observer.disconnect();cancelAnimationFrame(frame);canvas.removeEventListener('pointermove',pointer);canvas.removeEventListener('pointerdown',pointer);window.removeEventListener('scroll',scroll)};
 },[src]);
 return <canvas ref={ref} className="portrait" role="img" aria-label={alt}/>;
}


