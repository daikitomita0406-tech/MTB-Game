// Original fictional game landscape. All distances and slopes are game-space values.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export const lerp=(a,b,t)=>a+(b-a)*t;
export const bounds={minX:-205,maxX:205,minZ:-465,maxZ:435};
export const MATERIALS={concrete:{color:0xa9b0ae,grip:7,drag:.14},clay:{color:0xa36642,grip:5.8,drag:.23},loose:{color:0x887a65,grip:3,drag:.58},wood:{color:0xa1815b,grip:4.5,drag:.20},grass:{color:0x597449,grip:2.5,drag:.80},rock:{color:0x777b77,grip:3.4,drag:.62}};
export const routeX=z=>36*Math.sin(z*.011)+13*Math.sin(z*.021+.4);
const base=z=>85+z*.15;
const bell=(z,c,w)=>smooth(1-Math.abs(z-c)/w);
const clayFeatures=[{z:345,w:22,h:2.2,name:'Clay rollers'},{z:280,w:28,h:3.8,name:'Summit tabletop'},{z:218,w:19,h:2.5,name:'Amber ridge'},{z:150,w:24,h:3.5,name:'Crescent'},{z:81,w:21,h:2.2,name:'Forest entrance'},{z:-210,w:27,h:3.1,name:'Canyon overlook'},{z:-330,w:21,h:1.8,name:'Lower park'}];
export const features=clayFeatures;
export function surface(x,z){let u=x-routeX(z),d=Math.abs(u),edge=smooth((d-5)/15),natural=7*Math.sin(u*.045)+5*Math.cos(z*.023+u*.033)+2*Math.sin(u*.13-z*.041),h=base(z)+edge*natural,mat='grass';
 // broad mountain shoulder, sculpted fictional dirt surfaces, not real-world feature specifications
 h+= (1-edge)*clayFeatures.reduce((a,f)=>a+f.h*bell(z,f.z,f.w),0);
 h+=edge*3*Math.sin(z*.012+u*.02);
 if(d<7)mat=z>10?'clay':z>-185?'loose':z>-300?'rock':'clay';else if(d<13)mat='loose';else if(z<-170&&z>-290&&d<45)mat='rock';
 // Lower paved practice plaza; smoothly blended with surrounding hill.
 let plaza=(1-smooth((Math.abs(x-routeX(-390))-16)/12))*(1-smooth((Math.abs(z+390)-18)/10));
 h=lerp(h,base(-390),plaza);if(plaza>.7)mat='concrete';
 return{h,mat,grip:MATERIALS[mat].grip,drag:MATERIALS[mat].drag};}
export const height=(x,z)=>surface(x,z).h;
export const decks=[{id:'cedar-crossing',z0:-28,z1:-92,width:5,offset:0},{id:'forest-overpass',z0:-118,z1:-164,width:4.2,offset:0}];
// Deck geometry is sampled from this same function by both the scene and contact checks.
export function deckHeight(deck,x,z){const t=clamp((deck.z0-z)/(deck.z0-deck.z1),0,1),a=height(routeX(deck.z0),deck.z0),b=height(routeX(deck.z1),deck.z1);return lerp(a,b,t)+4*Math.sin(Math.PI*t)**2;}
export function contact(x,z,probeY=Infinity){const ground=surface(x,z);let best={...ground,layer:'ground'};for(const d of decks){if(z>d.z0||z<d.z1||Math.abs(x-routeX(z)-d.offset)>d.width/2)continue;let h=deckHeight(d,x,z);if(h>=best.h&&h<=probeY+.3)best={h,mat:'wood',grip:MATERIALS.wood.grip,drag:MATERIALS.wood.drag,layer:d.id};}return best;}
export function normal(x,z,probeY=Infinity){const e=.18,a=(contact(x+e,z,probeY).h-contact(x-e,z,probeY).h)/(2*e),b=(contact(x,z+e,probeY).h-contact(x,z-e,probeY).h)/(2*e),n=Math.hypot(a,1,b);return[-a/n,1/n,-b/n]}
export const zones=[{name:'Amber Ridge · Clay flow',z:400},{name:'Cedar Crossing · Woodland',z:-10},{name:'Canyon Vista · Rock & clay',z:-190},{name:'Base Studio · Concrete',z:-385}].map(p=>({...p,x:routeX(p.z),heading:Math.atan2(routeX(p.z-.5)-routeX(p.z+.5),-1)}));
export function start(zone=0){let p=zones[zone]||zones[0];return{x:p.x,z:p.z,y:height(p.x,p.z),heading:p.heading}}
