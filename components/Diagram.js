import {projects} from '../app/projects';
export default function Diagram({index}){
 const project=projects[index]; if(project.preview)return <img className="diagram" src={project.preview} alt={project.title+" preview"}/>; return <svg className="diagram" viewBox="0 0 480 146" role="img" aria-label={projects[index].category+' schematic'}>
 <defs><pattern id={'grid'+index} width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#36443e" strokeWidth=".7"/></pattern></defs>
 <rect width="480" height="146" fill="#121714"/><rect width="480" height="146" fill={'url(#grid'+index+')'}/>
 <g fill="none" stroke="#93ecbf" strokeWidth="1.6">{index===1?<><rect x="100" y="15" width="280" height="115"/><path d="M240 15v115 M100 46h38v52h-38 M380 46h-38v52h38"/><circle cx="240" cy="73" r="20"/>{[0,1,2,3,4,5,6].map(i=><circle key={i} cx={145+i*30} cy={65+Math.sin(i*2)*29} r="4"/>)}</>:index===2?<>{Array.from({length:15},(_,i)=><rect key={i} x={67+i*24} y={108-i*3-Math.sin(i)*16} width="12" height={12+i*3+Math.sin(i)*16}/>)}<path d="M54 24v99h374"/></>:<>{[90,240,390].map((x,i)=><g key={x}><path d={`M${x} 38l39 19-39 20-39-20z m-39 29 39 20 39-20 m-78 12 39 20 39-20`}/><text x={x} y="121" textAnchor="middle" fill="#c4dbcd" stroke="none" fontSize="11" fontFamily="monospace">{projects[index].steps[i]}</text></g>)}<path d="M134 67h59m94 0h59" strokeDasharray="3 4"/></>}</g></svg>;
}

