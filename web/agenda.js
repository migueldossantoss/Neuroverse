'use strict';
const shape=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const text=(v,n,required=false)=>typeof v==='string'&&v.length<=n&&(!required||!!v.trim());
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>='1900-01-01'&&v<='2100-12-31'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const time=v=>typeof v==='string'&&(v===''||/^([01]\d|2[0-3]):[0-5]\d$/.test(v));
const categories=['Pessoal','Graduação','Mestrado','Pesquisa','Docência','Projeto','Descanso'],states=['Planejado','Concluído','Cancelado'];
const emptyAgenda=()=>({events:[]});
function validAgenda(v){if(!shape(v,['events'])||!Array.isArray(v.events)||v.events.length>300)return false;const ids=new Set();for(const e of v.events){if(!shape(e,['id','title','date','start','end','category','notes','status'])||!uuid(e.id)||ids.has(e.id)||!text(e.title,120,true)||!date(e.date)||!time(e.start)||!time(e.end)||e.end&&(!e.start||e.end<=e.start)||!categories.includes(e.category)||!text(e.notes,1000)||!states.includes(e.status))return false;ids.add(e.id);}return JSON.stringify(v).length<=300000;}
module.exports={emptyAgenda,validAgenda};
