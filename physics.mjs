import {clamp, height, surface, contact, start, bounds} from './terrain.mjs';
// A fixed-step game controller, not a validated bicycle dynamics or stunt model.
export const DT=1/120;
export const SUSPENSION={rest:.82,travel:.24,sag:.10};
const exp=(a,b,dt,k)=>a+(b-a)*(1-Math.exp(-dt*k));
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function makeBike(zone=0){const p=start(zone);return {zone,x:p.x,y:p.y+SUSPENSION.rest-SUSPENSION.sag,z:p.z,heading:p.heading,vx:0,vy:0,vz:0,speed:0,bodyX:0,bodyY:0,bodyVX:0,bodyVY:0,bodyAbsorb:0,front:.10,rear:.10,frontVel:0,rearVel:0,steer:0,pitch:0,roll:0,whip:0,pose:0,spin:0,crankPhase:0,pedalBlend:0,air:false,airTime:0,bestAir:0,land:0,flow:0,score:0,frame:0,route:zone,visualId:-1,visualMix:0,visualYaw:0,visualPitch:0,visualRoll:0,hopLatch:false,charge:0,pumpBlend:0,bail:0,lastLanding:"",energy:1,resetCount:0,checkpoint:{...p},contactF:true,contactR:true,mat:surface(p.x,p.z).mat};}
export function setMarker(b){if(!b.air){b.checkpoint={x:b.x,y:contact(b.x,b.z,b.y-.35).h,z:b.z,heading:b.heading};return true}return false}
export function respawn(b){const p=b.checkpoint,zone=b.zone,n=b.resetCount;Object.assign(b,makeBike(zone),p,{y:p.y+SUSPENSION.rest-SUSPENSION.sag,checkpoint:p,resetCount:n+1});return b}
function suspension(b,k,t,dt){let v=k+'Vel';b[v]+=(t-b[k])*130*dt-b[v]*21*dt;b[k]=clamp(b[k]+b[v]*dt,0,.24);if(b[k]===0||b[k]===.24)b[v]*=.15}
export function step(b,input={},dt=DT){
 if(!Number.isFinite(b.x+b.y+b.z+b.vx+b.vy+b.vz))return respawn(b);
 let pedal=clamp(input.pedal||0,0,1),brake=clamp(input.brake||0,0,1),steer=-clamp(input.steer||0,-1,1),shiftX=-clamp(input.bodyX||0,-1,1),shiftY=clamp(input.bodyY||0,-1,1);
 let fx=Math.sin(b.heading),fz=Math.cos(b.heading),rx=Math.cos(b.heading),rz=-Math.sin(b.heading);
 // Independently animated, damped virtual body state.
 for(const [k,v,target] of [['bodyX','bodyVX',shiftX],['bodyY','bodyVY',shiftY]]){b[v]+=(target-b[k])*44*dt-b[v]*11*dt;b[k]=clamp(b[k]+b[v]*dt,-1,1)}
 b.steer=exp(b.steer,steer,dt,10);b.land=Math.max(0,b.land-dt*3);
 let cf=contact(b.x+fx*.6,b.z+fz*.6,b.y-.35),cr=contact(b.x-fx*.6,b.z-fz*.6,b.y-.35),gf=cf.h,gr=cr.h,ground=(gf+gr)*.5,rest=SUSPENSION.rest,center=ground+rest;
 let slope=clamp((gf-gr)/1.2,-.35,.35),wasAir=b.air,arrivalPitch=b.pitch,arrivalRoll=b.roll,arrivalVY=b.vy;
 let frontDepth=gf+rest-(b.y+Math.sin(b.pitch)*.6),rearDepth=gr+rest-(b.y-Math.sin(b.pitch)*.6);
 b.contactF=frontDepth>-.025;b.contactR=rearDepth>-.025;
 let on=(b.contactF||b.contactR)&&(!wasAir||b.vy<=0);
 let hop=!!input.hop,pump=!!(input.pump??input.pulse),release=!hop&&b.hopLatch;b.hopLatch=hop;
 if(b.bail>0){b.bail-=dt;b.speed=0;b.vx=b.vz=0;b.vy=0;if(b.bail<=0){respawn(b);b.lastLanding='SESSION RECOVERED'}return b;}
 b.charge=on&&hop?clamp(b.charge+dt*3,0,1):release?b.charge:exp(b.charge,0,dt,8);
 b.pumpBlend=exp(b.pumpBlend,on&&pump?1:0,dt,8);
 if(on){
  let speed=Math.hypot(b.vx,b.vz),turn=b.steer*clamp(speed*.14,.08,1.55);b.heading=angle(b.heading+turn*dt);fx=Math.sin(b.heading);fz=Math.cos(b.heading);rx=Math.cos(b.heading);rz=-Math.sin(b.heading);
  let m=contact(b.x,b.z,b.y-.35);b.mat=m.mat;let vf=b.vx*fx+b.vz*fz,side=b.vx*rx+b.vz*rz;
  // Ground motion has inertia, surface-specific drag and progressive steering.
  // Existing downhill gravity supplies the motion. Pump only changes game drag on descents; no speed impulse.
  let drag=m.drag*(slope<-.025?1-.45*b.pumpBlend:1+.15*b.pumpBlend);
  let a=pedal*3.5*(1-clamp(Math.abs(vf)/15,0,.94))-5*slope-drag-.009*vf*vf-brake*6.5;
  vf=Math.max(0,vf+a*dt);side*=Math.exp(-m.grip*dt);b.vx=fx*vf+rx*side;b.vz=fz*vf+rz*side;
  let support=0;if(b.contactF)support+=clamp(frontDepth*49-b.vy*5.5,0,18);if(b.contactR)support+=clamp(rearDepth*49-b.vy*5.5,0,18);
  b.vy+=(support-9.8)*dt;
  b.pitch=exp(b.pitch,Math.atan(slope),dt,8);b.roll=exp(b.roll,clamp(-turn*speed*.04+b.bodyX*.12,-.45,.45),dt,7);
  suspension(b,'front',clamp(frontDepth+brake*.025+b.bodyY*.025+.035*b.charge,0,.24),dt);suspension(b,'rear',clamp(rearDepth-b.bodyY*.025+.035*b.charge,0,.24),dt);
  if(wasAir){const mismatch=Math.abs(angle(arrivalPitch-Math.atan(slope)))+Math.abs(arrivalRoll)*.5;const impact=Math.max(0,-arrivalVY);b.bestAir=Math.max(b.bestAir,b.airTime);b.land=clamp(b.airTime*.65,0,1);if(b.airTime>.18){let penalty=clamp(mismatch*.45+Math.max(0,impact-3)*.055,0,.65);b.vx*=1-penalty;b.vz*=1-penalty;b.lastLanding=penalty>.20?'ROUGH LANDING':'SMOOTH LANDING';if(impact>8&&mismatch>.6){b.bail=.7;b.lastLanding='RESETTING';}else b.flow+=Math.round(b.airTime*100*(1-penalty));}b.airTime=0}
  b.air=false;
  // A charged game action, not a calibrated simulation of a real bunny hop.
  if(!b.bail&&release&&b.charge>.15&&speed>.5){b.vy=Math.max(b.vy,1.5+1.1*b.charge);b.y=Math.max(b.y,center+.05);b.air=true;b.contactF=b.contactR=false;b.charge=0;}
 }else{
  b.air=true;b.contactF=b.contactR=false;b.airTime+=dt;b.vy-=9.8*dt;
  // Aerial visuals are limited, assisted poses, not an actionable trick simulator.
  b.pitch=exp(b.pitch,clamp(-b.vy*.045+shiftY*.16,-.28,.28),dt,4);
  b.roll=exp(b.roll,clamp(shiftX*.28,-.28,.28),dt,4);
  b.whip=exp(b.whip,steer*.22,dt,5);suspension(b,'front',0,dt);suspension(b,'rear',0,dt);
 }
 if(!b.air)b.whip=exp(b.whip,0,dt,9);
 b.energy=b.charge;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;
 // Penetration guard and stable recovery. No graphic crash simulation.
 let minY=height(b.x,b.z)+.42;if(b.y<minY){b.y=minY;b.vy=Math.max(0,b.vy)}
 b.speed=Math.hypot(b.vx,b.vz);b.bodyAbsorb=exp(b.bodyAbsorb,Math.max(0,(b.front+b.rear)/2-.09)+b.land*.05+.14*b.charge+.07*b.pumpBlend,dt,9);
 b.spin=(b.spin+b.speed*dt/.36)%(Math.PI*2);b.pedalBlend=exp(b.pedalBlend,b.air?0:pedal,dt,8);b.crankPhase=(b.crankPhase+dt*b.pedalBlend*Math.min(6.2,1.3+b.speed*.35))%(Math.PI*2);b.frame+=dt;b.score=b.flow;
 if(b.x<bounds.minX||b.x>bounds.maxX||b.z<bounds.minZ||b.z>bounds.maxZ||!Number.isFinite(b.y))respawn(b);return b;
}
