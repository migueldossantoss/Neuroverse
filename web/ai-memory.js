'use strict';
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const shape=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const text=(v,n)=>typeof v==='string'&&v.length<=n&&v.trim().length>0;
const emptyMemory=()=>({threads:[]});
function validMemory(v){if(!shape(v,['threads'])||!Array.isArray(v.threads)||v.threads.length>30)return false;const ids=new Set();for(const t of v.threads){if(!shape(t,['id','title','updated','limited','messages'])||!uuid(t.id)||ids.has(t.id)||!text(t.title,100)||typeof t.updated!=='string'||!Number.isFinite(Date.parse(t.updated))||new Date(t.updated).toISOString()!==t.updated||typeof t.limited!=='boolean'||!Array.isArray(t.messages)||t.messages.length<2||t.messages.length>60||t.messages.length%2)return false;ids.add(t.id);for(let i=0;i<t.messages.length;i++){const m=t.messages[i];if(!shape(m,['role','content'])||m.role!==(i%2?'assistant':'user')||!text(m.content,i%2?50000:16000))return false;}}return JSON.stringify(v).length<=300000;}
module.exports={emptyMemory,validMemory};
