'use strict';
const fields=['formation','masters','research','career','projects','life','goals','routine','milestones'];
const emptyProfile=()=>Object.fromEntries(fields.map(k=>[k,'']));
const validProfile=p=>p!==null&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===fields.length&&fields.every(k=>Object.hasOwn(p,k)&&typeof p[k]==='string'&&p[k].length<=8000);
function seedProfile(raw){try{const p=JSON.parse(raw||'{}');const seed={...emptyProfile(),...p};return validProfile(seed)?seed:emptyProfile();}catch{return emptyProfile();}}
function isOwner(account,ownerId){return typeof ownerId==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ownerId)&&account?.id===ownerId;}
module.exports={fields,emptyProfile,validProfile,seedProfile,isOwner};
