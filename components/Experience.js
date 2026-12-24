import WakelyGalaxy from './WakelyGalaxy';

const duties=[
 {
  "title": "Healthcare Data Analysis",
  "description": "Clean, organize, and analyze medical claims, enrollment, eligibility, and provider data to identify healthcare cost and utilization trends.",
  "points": "0,27 12,25 21,14 30,19 45,5",
  "color": "#8cddff"
 },
 {
  "title": "Data Validation & Quality Assurance",
  "description": "Write and modify SQL or SAS queries to reconcile datasets, troubleshoot discrepancies, and verify data accuracy for client deliverables.",
  "points": "1,18 12,28 25,14 35,16 45,4",
  "color": "#8ce2c3"
 },
 {
  "title": "Modeling & Actuarial Support",
  "description": "Help project teams build and maintain predictive models, pricing models, and financial calculations for Medicare, Medicaid, and commercial health plans.",
  "points": "1,30 11,23 23,18 33,10 45,7",
  "color": "#ffc48c"
 },
 {
  "title": "Research & Special Projects",
  "description": "Contribute to healthcare industry research alongside senior consultants.",
  "points": "3,10 15,4 26,13 20,24 7,22 3,10 20,24 39,35",
  "color": "#c5abff"
 },
 {
  "title": "Client & Team Collaboration",
  "description": "Participate in client interactions, document analytical findings, and present summaries to internal consulting teams under senior staff mentorship.",
  "points": "2,6 22,19 43,7 22,19 39,33 22,19 5,32",
  "color": "#f3a9d1"
 }
];

const sage = [
 {title:'Consulting website',description:'Sage Advisory helps executive teams plan and implement data, AI, and decentralized technology initiatives. I designed and deployed the firm’s production website.',points:'1,25 13,25 13,9 38,9 38,25 13,25',color:'#94e4d1'},
 {title:'Hosting & client intake',description:'I configured hosting, DNS, and intake forms so the team can capture and track client inquiries.',points:'2,20 15,20 24,8 35,8 45,17',color:'#8bd3e7'}
];
const outreach = [
 {title:'Industry partnerships',description:'Coordinate with 50+ industry professionals to organize panel discussions and networking events, managing cross-disciplinary stakeholder communication from planning through delivery.',points:'2,8 22,19 41,5 22,19 41,32',color:'#d6adf4'},
 {title:'Event operations',description:'Build and maintain structured tracking systems for event logistics, scheduling, and attendee data, improving planning accuracy across concurrent initiatives.',points:'2,27 14,27 14,18 31,18 31,8 44,8',color:'#f5c28e'},
 {title:'Partner outreach',description:'Streamline outreach workflows with industry partners to ensure reliable, on-time delivery of knowledge-sharing programming.',points:'2,24 13,17 22,20 33,11 44,6',color:'#eca9cf'}
];

function Role({theme,organization,title,dates,items,children}){
 return <article className={'wakelyChapter role-'+theme}>
  <header className="wakelyHero">
   <div className="wakelyIdentity">
    {theme==='galaxy' ? <img className="wakelyLogo" src="/wakely-logo.svg" width="218" height="80" alt="Wakely, An HMA Company"/> : <p className="mono">{organization}</p>}
    <h3>{title}</h3><p className="roleDates">{dates}</p>
   </div>
   <WakelyGalaxy theme={theme}/>
  </header>
  <div className="wakelyDuties">
   <h4>Core Responsibilities</h4>
   <ul>{items.map(({title,description,color,points})=><li key={title} style={{'--starlight':color}}>
    <svg viewBox="-4 -4 54 46" aria-hidden="true"><polyline points={points}/>{[...new Set(points.split(' '))].map(point=>{const [x,y]=point.split(',');return <circle key={point} cx={x} cy={y} r="1.8"/>})}</svg>
    <div><h5>{title}</h5><p>{description}</p></div>
   </li>)}</ul>
  </div>
  {children}
 </article>;
}
export default function Experience(){
 return <section id="experience" className="experience" aria-labelledby="experience-heading">
  <Role theme="galaxy" title={<>Incoming<br/>Data Intern</>} items={duties}
   dates={<><time dateTime="2027-05-18">May 18, 2027</time> – <time dateTime="2027-08-06">August 6, 2027</time></>}/>
  <Role theme="relay" organization="Sage Advisory LLC" title={<>Web<br/>Developer</>} dates="May 2026 – Present" items={sage}>
   <div className="wakelyDuties sagePreview"><h4>Website preview</h4><div>
    <video controls muted playsInline preload="metadata" poster="/sage-home.jpg" aria-label="Scrolling preview of the Sage Advisory website" src="/sage-tour.webm"/>
    <a href="https://www.futurewithsage.com">Visit Sage Advisory ↗</a>
   </div></div>
  </Role>
  <Role theme="network" organization="Business Masterminds, NJIT" title={<>Outreach/<br/>Marketing Lead</>} dates="Sep 2026 – Present" items={outreach}/>
 </section>;
}
