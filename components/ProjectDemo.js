'use client';

import {useEffect,useRef,useState} from 'react';

const stages=[
 ['API','CoinGecko','Each run requests the top ten coins and their market snapshots.','GET /coins/markets'],
 ['Bronze','Python · Databricks','A notebook lands the raw JSON in a Delta table on Azure Data Lake Gen2. Unity Catalog governs access.','bronze.crypto_raw'],
 ['Silver','dbt Core','SQL flattens the payload and types price, market cap, volume and 24-hour change. Tests check required fields and unique coin IDs.','dev.silver_crypto_prices'],
 ['Gold','dbt Core','A second model ranks coins and labels their 24-hour direction. GitHub Actions runs dbt build on each push.','dev.gold_crypto_performance'],
 ['Report','Power BI Service','The dashboard refreshes daily from Gold. At launch, Solana gained 4.36% and all ten coins had positive momentum.','Daily refresh from Gold']
];
const logos=['coingecko.ico','databricks.svg','dbt.svg','dbt.svg','powerbi.svg'];
const stationY=[46,66,48,30,46];
function Pipeline(){
 const [step,setStep]=useState(0),[running,setRunning]=useState(false);
 const panel=useRef(null);
 useEffect(()=>{
  if(!running)return;
  const timer=setTimeout(()=>{
   if(step===4 || document.hidden || panel.current.closest('[inert]'))setRunning(false);
   else setStep(step+1);
  },1800);
  return ()=>clearTimeout(timer);
 },[running,step]);
 const [,tool,detail,output]=stages[step];
 return <div className="lab pipelineLab" ref={panel}><div className="labCaption">Market data lineage <button onClick={()=>{if(!running)setStep(0);setRunning(!running)}}>{running?'Stop replay':'Replay pipeline ▸'}</button></div>
  <div className="lineageMap"><svg viewBox="0 0 500 100" preserveAspectRatio="none" aria-hidden="true">
   <path className="lineageWire" d="M50 46 C90 46 110 66 150 66 S210 48 250 48 S310 30 350 30 S410 46 450 46"/>
   <path className="lineagePulse" d="M50 46 C90 46 110 66 150 66 S210 48 250 48 S310 30 350 30 S410 46 450 46"/>
  </svg>{stages.map(([name],i)=><button key={name} aria-label={name} aria-pressed={i===step} style={{left:(10+i*20)+'%',top:stationY[i]+'%'}} onClick={()=>{setStep(i);setRunning(false)}}><img src={'/brands/'+logos[i]} alt=""/><span>{name}</span></button>)}</div>
  <div className="stageReadout" aria-live="polite"><strong>{tool}</strong><p>{detail}</p><code>{output}</code></div>
  <div className="buildStatus"><img src="/brands/githubactions.svg" alt="GitHub Actions"/> dbt build on push <span>✓ 7 tests passed</span></div></div>;
}
const formation=[[5,50],[19,19],[22,39],[22,61],[19,81],[36,24],[33,50],[37,76],[48,18],[49,51],[48,83]];
const players=Array.from({length:22},(_,i)=>({id:(i<11?'A':'B')+String(i%11+1).padStart(2,'0'),i}));
function position(i,t){
 const [x,y]=formation[i%11], side=i<11?1:-1;
 return [8+3.64*((side===1?x:100-x)+3*Math.sin(t*.16+i)),6+1.64*(y+5*Math.cos(t*.12+i*.8))];
}
function Pitch(){
 const [frame,setFrame]=useState(35),[track,setTrack]=useState(6),[play,setPlay]=useState(false);
 const panel=useRef(null);
 useEffect(()=>{
  if(!play)return;
  const timer=setInterval(()=>{
   if(document.hidden||panel.current.closest('[inert]')){setPlay(false);return;}
   setFrame(n=>(n+1)%121);
  },100);
  return ()=>clearInterval(timer);
 },[play]);
 const [camera,setCamera]=useState(false);
 // Project the same pitch-space tracks into either a tactical or sideline view.
 function project([x,y]){
  if(!camera)return [x,y];
  const depth=(y-6)/164;
  return [190+(x-190)*(.64+.36*depth),29+depth*(101+25*depth)];
 }
 const coord=(x,y)=>project([x,y]).join(',');
 function markings(points){return points.map(([x,y])=>coord(x,y)).join(' ');}
 const [x,y]=project(position(track,frame/4));
 const trail=Array.from({length:28},(_,j)=>project(position(track,Math.max(0,frame-27+j)/4)).join(',')).join(' ');
 const ball=position(9,frame/4),receiver=position(8,frame/4),mix=(1-Math.cos(frame*Math.PI/30))/2;
 const [bx,by]=project(ball.map((v,i)=>v*(1-mix)+receiver[i]*mix+3));
 return <div className="lab matchLab" ref={panel}><div className="labCaption">Tracking replay <span>Simulated · F{String(frame).padStart(3,'0')}</span></div>
 <div className="viewSwitch">{['Tactical map','Detection view'].map((name,i)=><button key={name} aria-pressed={camera===Boolean(i)} onClick={()=>setCamera(Boolean(i))}>{name}</button>)}</div>
 <svg className="trackingPitch" viewBox="0 0 380 176" aria-label={camera?'Simulated broadcast detections':'Overhead player tracks'}>
 {Array.from({length:10},(_,i)=>{const l=8+i*36.4,r=l+36.4;return <polygon key={i} points={markings([[l,6],[r,6],[r,170],[l,170]])} fill={i%2?'#174c3c':'#1b5643'}/>})}
 <g fill="none" stroke="#a0caba" strokeWidth=".9">{[[[8,6],[372,6],[372,170],[8,170],[8,6]],[[190,6],[190,170]],[[8,47],[50,47],[50,129],[8,129]],[[372,47],[330,47],[330,129],[372,129]],[[8,68],[24,68],[24,108],[8,108]],[[372,68],[356,68],[356,108],[372,108]]].map((p,i)=><polyline key={i} points={markings(p)}/>)}<polygon points={Array.from({length:60},(_,i)=>coord(190+23*Math.cos(i*Math.PI/30),88+23*Math.sin(i*Math.PI/30))).join(' ')}/></g>
 <polyline points={trail} fill="none" stroke="#ffe69e" strokeWidth="2.6"/>
 {players.map(({i,id})=>{const [px,py]=project(position(i,frame/4)),color=i<11?'#92f6c6':'#99c7ff';return <g key={id} transform={'translate('+px+' '+py+')'} onClick={()=>setTrack(i)} style={{cursor:'pointer'}}><title>{id}</title><circle r="8" fill="transparent"/>{camera?<><rect x="-4" y="-12" width="8" height="13" stroke={color} strokeWidth=".6" fill="none"/><circle cy="-9" r="1.6" fill={color}/><path d="M0 -7v4m0 0L-2 0m2-3 2 3" stroke={color} strokeWidth="2.2"/></>:<circle r="3.7" fill={color} stroke="#153529"/>}</g>})}
 <g pointerEvents="none"><circle cx={x} cy={y} r="8" fill="none" stroke="#ffd580"/><text x={x+8} y={y-9} fill="#ffeca5" fontSize="9">{players[track].id}</text><circle cx={bx} cy={by} r="2.6" fill="#fff" stroke="#273627"/></g></svg>
 <div className="matchControls"><button onClick={()=>setPlay(!play)}>{play?'Pause':'Play'}</button><input aria-label="Match frame" type="range" min="0" max="120" value={frame} onChange={e=>{setPlay(false);setFrame(+e.target.value)}}/><select aria-label="Track player" value={track} onChange={e=>setTrack(+e.target.value)}>{players.map(p=><option key={p.id} value={p.i}>{p.id}</option>)}</select></div></div>;
}

const sampleLoans=[[12,0],[18,0],[24,0],[34,1],[39,0],[45,0],[52,1],[58,0],[64,1],[75,1],[82,0],[91,1]];
function Risk(){
 const [threshold,setThreshold]=useState(50);
 const flagged=sampleLoans.filter(([score])=>score>=threshold),caught=flagged.filter(([,defaulted])=>defaulted).length;
 const px=t=>28+t*3.35,py=n=>107-n*11;
 function curve(outcome){
  return Array.from({length:101},(_,t)=>{
   const n=sampleLoans.filter(([score,d])=>d===outcome && score>=t).length;
   return (t?'H'+px(t)+'V':'M'+px(t)+' ')+py(n);
  }).join(' ');
 }
 return <div className="lab riskLab"><div className="labCaption">Decision threshold <span>12 illustrative loans</span></div>
 <svg viewBox="0 0 390 138" className="tradeoffPlot" aria-label="Defaults caught and repaid loans flagged at every possible threshold">
 <rect x={px(threshold)} y="17" width={px(100)-px(threshold)} height="90" fill="#a2a4ff0c"/>
 {[0,2,4,6,8].map(n=><g key={n}><line x1="28" x2="363" y1={py(n)} y2={py(n)} stroke="#343945" strokeDasharray="2 4"/><text x="11" y={py(n)+3}>{n}</text></g>)}
 {[0,25,50,75,100].map(t=><text x={px(t)} y="124" textAnchor="middle" key={t}>{t}</text>)}
 {[0,1].map(d=><path key={d} d={curve(d)} fill="none" stroke={d?'#f4c282':'#b5acff'} strokeWidth="2.5"/>)}
 <line x1={px(threshold)} x2={px(threshold)} y1="14" y2="108" stroke="#ecedef" strokeDasharray="3 2"/>
 {[flagged.length-caught,caught].map((n,i)=><circle key={i} cx={px(threshold)} cy={py(n)} r={i?3:5} fill={i?'#f4c282':'#b5acff'} stroke="#171920"/>)}</svg>
 <div className="chartKey"><span>Defaults caught</span><span>Repaid but flagged</span></div>
 <label className="thresholdControl">Flag scores ≥ {threshold}<input type="range" min="0" max="100" value={threshold} onChange={e=>setThreshold(+e.target.value)}/></label>
 <div className="riskStats" aria-live="polite"><span><strong>{flagged.length}</strong> flagged</span><span><strong>{caught}/5</strong> defaults caught</span><span><strong>{flagged.length-caught}</strong> repaid but flagged</span></div></div>;
}
export default function ProjectDemo({slug}){
 if(slug==='cryptopulse')return <Pipeline/>;
 if(slug==='soccer-vision')return <Pitch/>;
 return <Risk/>;
}

