'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const h=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),i=h.indexOf('const tcCore=(()=>{'),j=h.indexOf('let tcIndex=',i);
const t=vm.runInNewContext(h.slice(i,j)+'\ntcCore');
test('AFD, GLC e MT',()=>{assert.equal(t.dfa('101','parity').accepted,true);assert.equal(t.dfa('0101','suffix').accepted,true);assert.equal(t.dfa('011','suffix').accepted,false);assert.equal(t.dfa('11','div3').accepted,true);assert.equal(t.grammar('aabb').accepted,true);assert.equal(t.grammar('abab').accepted,false);assert.equal(t.tm('111',100).result,'1000');assert.equal(t.tm('111',1).halt,false);});

