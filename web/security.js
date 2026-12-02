'use strict';
const crypto=require('node:crypto');
const random=()=>crypto.randomBytes(32).toString('base64url');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const challenge=s=>crypto.createHash('sha256').update(s).digest('base64url');
const safeEqual=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
function encrypt(data,key,account){const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key,iv);c.setAAD(Buffer.from(account));const out=Buffer.concat([c.update(JSON.stringify(data),'utf8'),c.final()]);return [iv,c.getAuthTag(),out].map(b=>b.toString('base64url')).join('.');}
function decrypt(data,key,account){const [iv,tag,out]=data.split('.').map(x=>Buffer.from(x,'base64url'));const d=crypto.createDecipheriv('aes-256-gcm',key,iv);d.setAAD(Buffer.from(account));d.setAuthTag(tag);return JSON.parse(Buffer.concat([d.update(out),d.final()]).toString('utf8'));}
const empty=()=>({checkins:[],tasks:[],notes:[],places:[],requests:[],sequences:[],transitions:[],energyPlan:null,comfort:'',passport:{},theme:'dark',quiet:false});
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const str=v=>typeof v==='string'&&v.length<=16000;
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=100;
function validate(s){if(!obj(s)||Object.keys(s).some(k=>!Object.hasOwn(empty(),k)))return false;
for(const k of ['checkins','tasks','notes','places','requests','sequences','transitions']){if(!Array.isArray(s[k])||s[k].length>10000)return false;for(const x of s[k]){if(!obj(x)||!str(x.id)||!str(x.at)||!Number.isFinite(Date.parse(x.at)))return false;for(const [field,value] of Object.entries(x)){if(field==='steps'){if(k!=='sequences'||!Array.isArray(value)||value.length>500||value.some(y=>!obj(y)||!str(y.text)||typeof y.done!=='boolean'))return false;}else if(!(str(value)||typeof value==='boolean'||num(value)))return false;}if(k==='checkins'&&!['mental','social','focus','sensory','change'].every(a=>num(x[a])))return false;if(k==='sequences'&&!Array.isArray(x.steps))return false;}}
return (s.energyPlan===null||(obj(s.energyPlan)&&num(s.energyPlan.capacity)&&num(s.energyPlan.reserve)))&&str(s.comfort)&&obj(s.passport)&&Object.values(s.passport).every(str)&&['dark','light'].includes(s.theme)&&typeof s.quiet==='boolean';}
module.exports={random,hash,challenge,safeEqual,encrypt,decrypt,empty,validate};
