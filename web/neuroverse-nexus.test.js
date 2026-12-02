'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const h=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),i=h.indexOf('const nxCore=(()=>{'),j=h.indexOf('const nxDirectory=',i);
const x=vm.runInNewContext(h.slice(i,j)+'\nnxCore');
test('planejamento limitado ao tempo total',()=>{let a=x.plan(50,20,5);assert.equal(a.at(-1).end,50);assert.equal(a[1].kind,'Pausa opcional');assert.throws(()=>x.plan(0,20,5));});
test('estatística amostral e tendência',()=>{const a=x.stats([1,2,3]);assert.equal(a.mean,2);assert.equal(a.sample_sd,1);assert.equal(a.slope_per_observation,1);assert.throws(()=>x.stats([NaN,2]));});
test('busca local e orçamento',()=>{assert.equal(x.search([{title:'Pausa',body:'silêncio'},{title:'Outro',body:'ruído'}],'pausa silêncio').length,1);assert.equal(x.budget(80,20,[10,30]),20);assert.throws(()=>x.budget(20,50,[]));});
test('diretório sem promessas, números ou integração indisponível',()=>{const m=h.match(/const nxDirectory=(\[[^\n]+\]);/);assert.ok(m);const r=JSON.parse(m[1]);assert.ok(r.length>0);const keys=r.flatMap(x=>x[1]);assert.equal(keys.length,new Set(keys).size);for(const k of ['ai','wearimport','watch','vault','haptic'])assert.ok(!keys.includes(k));assert.ok(!h.includes('const nxRegistry='));assert.ok(!h.includes('views.ai='));assert.ok(!h.includes('Catálogo 11.0'));});
