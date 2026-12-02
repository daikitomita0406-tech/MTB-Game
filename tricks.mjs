// Compatibility adapter for the retained art rig. Phase 1 uses modest visual poses only.
export function aerialPose(b){let w=b.whip||0,p=b.pitch||0,r=b.roll||0;return{assemblyPitch:0,assemblyYaw:0,bikeYaw:w,bikePitch:-p,bikeRoll:r,riderYaw:-w*.2,riderPitch:-p*.35,riderRoll:r*.38,table:0,whip:w,bodyOffset:0,fold:0,torsoTwist:0}}
