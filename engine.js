// Prefer a same-origin copy, then try the pinned public mirrors.
let engine;
const sources=['../vendor/three.module.js','https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js','https://unpkg.com/three@0.160.1/build/three.module.js','https://esm.sh/three@0.160.1?bundle'];
for(const url of sources){try{const candidate=await import(url);if(typeof candidate.WebGLRenderer!=='function')throw new Error('Missing WebGLRenderer export');engine=candidate;break}catch(e){console.warn('Three.js load failed:',url,e)}}
if(!engine)throw new Error('ENGINE_LOAD: Three.js could not be imported from the local folder or any public mirror.');
export default engine;
