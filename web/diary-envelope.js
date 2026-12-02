'use strict';
const b64=(x,min,max)=>typeof x==='string'&&x.length<=Math.ceil(max/3)*4&&/^[A-Za-z0-9_-]+$/.test(x)&&(()=>{const b=Buffer.from(x,'base64url');return b.length>=min&&b.length<=max&&b.toString('base64url')===x;})();
function validEnvelope(e){return !!e&&typeof e==='object'&&!Array.isArray(e)&&Object.keys(e).sort().join(',')==='ciphertext,iv,salt,v'&&e.v===1&&b64(e.salt,16,16)&&b64(e.iv,12,12)&&b64(e.ciphertext,16,700000);}
module.exports={validEnvelope};
