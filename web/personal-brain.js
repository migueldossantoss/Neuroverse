'use strict';
const areas=['Graduação','Mestrado','Dissertação','Redes 5G e NTN','Engenharia aeroespacial','Produção científica','Projetos de tecnologia','Docência','Biblioteca pessoal','Objetivos de vida','Rotina','Linha do tempo','Currículo acadêmico'];
const statuses=['Ideia','Planejado','Em andamento','Concluído'];
const emptyBrain=()=>({items:[]});
const uuid=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const date=s=>typeof s==='string'&&(s===''||(/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s));
const text=(s,n)=>typeof s==='string'&&s.length<=n;
function validBrain(b){if(!b||typeof b!=='object'||Object.keys(b).length!==1||!Array.isArray(b.items)||b.items.length>200)return false;const ids=new Set();for(const i of b.items){if(!i||typeof i!=='object'||Object.keys(i).length!==8||!uuid(i.id)||ids.has(i.id)||!areas.includes(i.area)||!statuses.includes(i.status)||!text(i.title,160)||!i.title.trim()||!text(i.body,4000)||!date(i.due)||!text(i.tags,240)||!Array.isArray(i.links)||i.links.length>20||i.links.some(x=>!uuid(x)||x===i.id)||new Set(i.links).size!==i.links.length)return false;ids.add(i.id);}return b.items.every(i=>i.links.every(id=>ids.has(id)));}
module.exports={areas,statuses,emptyBrain,validBrain};
