import Cosmos from '../../../components/Cosmos';
import {siteConfig as site} from '../../../src/config/siteConfig';
import {notFound} from 'next/navigation';
import {projects} from '../../projects';
import Diagram from '../../../components/Diagram';
export function generateStaticParams(){return projects.map(({slug})=>({slug}))}
export default async function Study({params}){
 const {slug}=await params,index=projects.findIndex(p=>p.slug===slug);if(index<0)notFound();const p=projects[index];
 return <><Cosmos/><main className="study"><a className="mono" href="/#work">← {site.story.chapters[2]}</a><article><p className="mono">{p.category} / {site.story.caseStudy}</p><h1>{p.title}</h1><p className="serif">{p.intro}</p><Diagram index={index}/><h2>{site.story.approach}</h2><p>{p.method}</p><h2>{site.story.outcome}</h2><p>{p.result}</p><p className="mono">{p.tags.join(' / ')}</p></article></main></>
}


