import * as T from 'three';
const profile=[[-1.65,1.36,.54],[-1.35,1.12,.53],[-1.07,.40,.38],[-.73,.34,.36],[-.59,.40,.52],[-.32,.60,.62],[.05,.70,.70],[.46,.73,.69],[.87,.69,.64],[1.17,.54,.50],[1.38,.25,.24],[1.43,.025,.025]];
export function surface(y,a){
 const i=profile.findIndex(row=>row[0]>=y),hi=profile[Math.max(1,i)],lo=profile[Math.max(0,i-1)],f=(y-lo[0])/(hi[0]-lo[0]);
 const x=T.MathUtils.lerp(lo[1],hi[1],f)*Math.sin(a),front=Math.max(0,Math.cos(a));
 const mound=(cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2+((y-cy)/wy)**2));
 const side=Math.abs(x);
 const paired=(cx,cy,wx,wy)=>mound(cx,cy,wx,wy)+mound(-cx,cy,wx,wy);
 const lid=.35-.50*(side-.27)**2;
 const mouth=-.30+.035*(side/.25)**2;
 const face=.34*mound(0,.21,.105,.34)+.29*mound(0,.005,.135,.10)
   +.12*paired(.13,-.035,.065,.055)-.075*paired(.10,-.062,.035,.026)
   +.18*paired(.26,.48,.20,.09)-.19*paired(.27,.34,.21,.13)
   +.11*paired(.27,lid+.025,.145,.045)-.065*paired(.27,lid-.008,.14,.022)
   +.16*paired(.41,.10,.18,.19)-.08*paired(.39,-.18,.14,.15)
   +.09*mound(0,-.25,.28,.18)+.085*paired(.065,mouth+.029,.10,.033)
   +.12*mound(0,mouth-.045,.19,.043)-.063*mound(0,mouth,.23,.021)
   +.19*mound(0,-.53,.23,.11);
 const ear=.083*Math.exp(-((y-.15)**2/.043))*Math.abs(Math.sin(a))**24;
 return new T.Vector3(x+Math.sign(x)*ear,y,T.MathUtils.lerp(lo[2],hi[2],f)*Math.cos(a)+front**2*face);
}
