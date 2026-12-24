'use client';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import Experience from './Experience';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {siteConfig as site} from '../src/config/siteConfig';
import Portrait from './Portrait';
import ProjectDemo from './ProjectDemo';

const Cosmos=dynamic(()=>import('./Cosmos'),{ssr:false});
const Scene=dynamic(()=>import('./Scene'),{ssr:false});
const featured=site.projects.filter(p=>p.slug!=='sage-advisory');
const number=n=>String(n).padStart(2,'0');

function Frame({closing=false}){
 return <section id={closing?'contact':'intro'} className={'frame '+(closing?'closing':'opening')}>
   <div className="nameplate" aria-hidden="true"><span>{site.brand.solid}</span><span>{site.brand.outline}</span></div>
   <Portrait src={site.assets.portrait} alt={site.assets.portraitAlt}/>
   {closing?<><div className="corner left"><h2 className="serif">{site.story.closing}</h2><a href={'mailto:'+site.contact.email}>{site.contact.email}</a><br/><a href={site.contact.profile}>{site.contact.handle}</a></div>
   <div className="corner right mono"><p>{site.contact.location}</p><p>{site.contact.availability}</p><a href={site.contact.linkedIn}>{site.contact.linkedInHandle}</a> / <a href={site.assets.resume}>{site.story.resume}</a></div></>:
   <><h1 className="sr-only">{site.brand.title}</h1><div className="corner left mono">{site.brand.focus}<p className="scrollHint">↓ {site.story.scroll}</p></div><p className="corner right serif">{site.brand.bio}</p></>}
 </section>;
}

export default function Portfolio(){
 const root=useRef(null),worldRef=useRef(null),motion=useRef({time:0,speed:0,phase:0});
 const [entered,setEntered]=useState(false),[landing,setLanding]=useState(false),intro=useRef(),sequence=useRef();
 useLayoutEffect(()=>{
  if(entered)return;
  const old=document.documentElement.style.overflow;
  document.documentElement.style.overflow='hidden';
  return()=>{document.documentElement.style.overflow=old};
 },[entered]);
 useEffect(()=>()=>sequence.current?.kill(),[]);
 function begin(){
  if(sequence.current)return;
  const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timeline=gsap.timeline({onComplete:()=>{setEntered(true);root.current?.focus({preventScroll:true})}});
  sequence.current=timeline;
  timeline.to(motion.current,{phase:3.6,duration:fast ? .15 : 3.6,ease:'none'},0)
   .to(intro.current.querySelector('.welcomeCopy'),{opacity:0,y:fast?0:12,duration:fast ? .1 : .52},0)
   .to(worldRef.current,{opacity:0,duration:fast ? .1 : .85},fast?0:2.75)
   .call(()=>setLanding(true),[],fast?0:2.68)
   .fromTo(root.current,{opacity:0},{opacity:1,duration:fast?0:.6,ease:'power1.out'},fast?0:2.68);
 }
 useLayoutEffect(()=>{
  if(!entered)return;
  gsap.registerPlugin(ScrollTrigger);
  const el=root.current, find=selector=>el.querySelector(selector);
  const opening=find('.opening'),experience=find('.experience'),lead=find('.experienceLead'),closing=find('.closing');
  const projectTitle=find('.projectList>.chapterTitle'),world=worldRef.current,cards=[...el.querySelectorAll('.projectCard')];
  const markers=[...el.querySelectorAll('.rail li')],fill=find('.railFill'),hint=find('.scrollHint');
  const canvas=find('.wipe'),ctx=canvas.getContext('2d');
  canvas.width=72;canvas.height=52;
  const pixels=ctx.createImageData(72,52);
  const thresholds=Array.from({length:72*52},(_,i)=>{
   const noise=Math.sin(i*127.1+41.7)*43758.5453;
   return .66*(i%72)/72+.12*Math.floor(i/72)/52+.22*(noise-Math.floor(noise));
  });
  const media=gsap.matchMedia(),clamp=n=>Math.max(0,Math.min(1,n));
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   el.classList.add('enhanced');
   const clock={progress:0},lenis=new Lenis({duration:1.05});
   const tick=t=>lenis.raf(t*1000);
   gsap.ticker.add(tick);
   lenis.on('scroll',({velocity})=>{motion.current.speed=Math.min(1,Math.abs(velocity)/65);ScrollTrigger.update()});
   let travel,workStart,wipeStart,finish;
   function measure(){
    travel=Math.max(0,experience.offsetHeight-innerHeight);
    workStart=3.4+travel/innerHeight;
    const heading=experience.querySelector('h3').getBoundingClientRect();
    const top=experience.getBoundingClientRect().top;
    motion.current.rocketTarget=[2*heading.left/innerWidth-1,1-2*(heading.bottom-top+12)/innerHeight];
    wipeStart=workStart+.8+cards.length;finish=wipeStart+1.6;
   }
   function layer(node,alpha,y=0){
    node.style.opacity=alpha;node.style.visibility=alpha<=0?'hidden':'visible';
    node.style.transform='translate3d(0,'+y+'px,0)';node.inert=alpha<.05;
   }
   function paint(){
    const t=clock.progress*finish,sweep=clamp((t-wipeStart)/1.05);
    const chapter=t<.65?0:t<workStart-.12?1:t<wipeStart?2:3;
    motion.current.time=t<workStart?Math.min(1.48,t):2+t-workStart;
    layer(opening,1-clamp((t-.28)/.72),-20*clamp(t-.28));hint.style.opacity=1-clamp(t/.12);
    const launch=clamp((t-1.54)/.82);
    motion.current.launch=t<workStart-.4?launch:0;
    const introArt=clamp((t-.58)/.42)*(1-clamp((t-2.32)/.22));
    layer(lead,clamp((t-.64)/.34)*(1-clamp((t-1.64)/.42)),20*(1-clamp(t)));
    layer(experience,clamp((t-1.95)/.42)*(1-clamp((t-workStart+.32)/.32)),
     28*(1-clamp((t-1.95)/.42)) - Math.min(travel,Math.max(0,t-2.4)*innerHeight));
    layer(world,Math.max(introArt,clamp((t-workStart+.36)/.36)*(1-sweep)));
    layer(projectTitle,clamp((t-workStart+.15)/.25)*(1-clamp((t-workStart-.48)/.28)));
    cards.forEach((card,i)=>{
     const local=t-workStart-.8-i;
     layer(card,clamp((local+.12)/.23)*(1-clamp((local-.76)/.23)),(1-clamp((local+.12)/.23))*26);
    });
    canvas.style.visibility=sweep>0&&sweep<1?'visible':'hidden';
    if(sweep>0&&sweep<1){
     thresholds.forEach((v,i)=>{
      const d=sweep*1.18-v,k=i*4;
      pixels.data[k]=i%9?130:52;pixels.data[k+1]=i%9?94:211;pixels.data[k+2]=i%9?229:170;
      pixels.data[k+3]=d>=0&&d<.16?160*(1-d/.16):0;
     });ctx.putImageData(pixels,0,0);
    }
    layer(closing,clamp((t-wipeStart-1.04)/.33));
    markers.forEach((m,i)=>{if(i===chapter)m.setAttribute('aria-current','step');else m.removeAttribute('aria-current')});
    fill.style.transform='scaleY('+clock.progress+')';
   }
   measure();
   const animation=gsap.to(clock,{progress:1,ease:'none',onUpdate:paint,scrollTrigger:{
    trigger:el,start:'top top',end:()=>'+='+Math.round(innerHeight*finish),pin:true,scrub:1,
    onRefreshInit:measure,onRefresh:paint,invalidateOnRefresh:true
   }});
   paint();
   const target={'#experience':1,'#work':workStart+.3,'#contact':finish,'#about':finish}[location.hash];
   if(target)lenis.scrollTo(animation.scrollTrigger.end*target/finish,{immediate:true});
   return()=>{
    gsap.ticker.remove(tick);lenis.destroy();el.classList.remove('enhanced');
    for(const node of [opening,lead,experience,closing,world,projectTitle,...cards,hint,canvas,fill]){
     node.removeAttribute('style');node.inert=false;
    }
   };
  });
  media.add('(prefers-reduced-motion: reduce)',()=>{
   const target=location.hash==='#about'?'contact':location.hash.slice(1);
   if(['experience','work','contact'].includes(target))document.getElementById(target)?.scrollIntoView();
  });
  return()=>media.revert();
 },[entered]);
 return <><Cosmos state={motion}/><div ref={worldRef} className={'sculptureCanvas '+(entered?'inStory':'inWelcome')} aria-hidden="true"><Scene welcome={!entered} motion={motion} model={site.assets.model} count={featured.length}/></div>{!entered&&<section className="welcome" ref={intro} aria-label="Portfolio welcome"><div className="mast mono"><i className="mark"/>{site.brand.label}</div><div className="welcomeCopy"><h1><strong>{site.intro.heading}</strong><em className="serif">{site.brand.solid}.</em></h1><p>{site.intro.welcome}</p><button type="button" className="begin" onClick={begin}>{site.intro.begin}<span aria-hidden="true"> &#8599;</span></button></div></section>}
 <main tabIndex={-1} inert={!entered} className={'story '+(landing?'arrived':'waiting')} ref={root}>
  <div className="mast mono"><i className="mark" aria-hidden="true"/>{site.brand.label}</div>
  {landing&&<Frame/>}

  <div className="lead experienceLead"><h2 id="experience-heading">Experience</h2></div>
  <Experience/>
  <section id="work" className="collection projectList" aria-label={site.story.chapters[2]}><h2 className="chapterTitle">{site.story.chapters[2]}</h2>{featured.map((p,i)=><article className="projectCard" key={p.slug}>
   <div className="cardMeta mono"><span>{site.story.project} {number(i+1)} / {number(featured.length)}</span><span>{p.year}</span></div>
   <ProjectDemo slug={p.slug}/><p className="mono category">{p.category}</p><h2>{p.title}</h2><p className="summary">{p.intro}</p><p className="mono tech">{p.tags.join(' / ')}</p>
  </article>)}</section>
  <canvas className="wipe" aria-hidden="true"/>
  <Frame closing/>
  <aside className="rail mono" aria-label="Chapters"><div className="railTrack"><i className="railFill"/></div><ol>{site.story.chapters.map((name,i)=><li key={name} aria-label={name}>{number(i+1)}</li>)}</ol></aside>

 </main></>;
}





