'use strict';
const courses=['Graduação','Mestrado'],subjectStates=['Planejada','Em andamento','Concluída','Cancelada'],assessmentStates=['Pendente','Entregue','Avaliada','Cancelada'],types=['Prova','Trabalho','Seminário','Projeto','Outro'];
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const shape=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const str=(v,n,required=false)=>typeof v==='string'&&v.length<=n&&(!required||!!v.trim());
const hours=v=>Number.isInteger(v)&&v>=0&&v<=10000;
const date=v=>typeof v==='string'&&(v===''||(/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v));
const emptyAcademic=()=>({subjects:[],assessments:[]});
function validAcademic(v){if(!shape(v,['subjects','assessments'])||!Array.isArray(v.subjects)||!Array.isArray(v.assessments)||v.subjects.length>80||v.assessments.length>300)return false;const ids=new Set(),tasks=new Set();for(const s of v.subjects){if(!shape(s,['id','course','name','term','hours','done','status','grade'])||!uuid(s.id)||ids.has(s.id)||!courses.includes(s.course)||!str(s.name,120,true)||!str(s.term,40)||!hours(s.hours)||!hours(s.done)||s.done>s.hours||!subjectStates.includes(s.status)||!str(s.grade,40))return false;ids.add(s.id);}for(const a of v.assessments){if(!shape(a,['id','subjectId','name','type','due','status','grade'])||!uuid(a.id)||tasks.has(a.id)||!ids.has(a.subjectId)||!str(a.name,120,true)||!types.includes(a.type)||!date(a.due)||!assessmentStates.includes(a.status)||!str(a.grade,40))return false;tasks.add(a.id);}return JSON.stringify(v).length<=180000;}
module.exports={emptyAcademic,validAcademic};
