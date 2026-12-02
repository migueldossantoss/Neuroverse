'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const marker=html.indexOf('const nv10=(()=>{'),end=html.indexOf('/* Neuroverse 6–10:',marker);
const nv=vm.runInNewContext(html.slice(marker,end)+'\nnv10');
test('análise de dias distintos sem imputar ausências',()=>{const now=Date.parse('2026-12-02T12:00:00Z');const rows=Array.from({length:5},(_,i)=>({at:new Date(now-i*86400000).toISOString(),mental:60,social:60,focus:60,sensory:40,change:60}));const x=nv.aggregate(rows,30,now);assert.equal(x.days_observed,5);assert.equal(x.mean_energy,60);assert.throws(()=>nv.aggregate(rows.slice(0,4),30,now));assert.ok(!('values'in x));assert.equal(nv.summary([],30,now).energy,null);});
test('valida importação e coordenadas',()=>{assert.equal(nv.wearable('[{"date":"2026-12-01","metric":"steps","value":100}]').length,1);assert.throws(()=>nv.wearable('[{"date":"2026-02-30","metric":"steps","value":100}]'));assert.throws(()=>nv.wearable('[{"date":"2026-12-01","metric":"steps","value":-1}]'));assert.throws(()=>nv.point('','1'));assert.throws(()=>nv.point('91','0'));assert.equal(nv.point('-16.6512','-49.38').lat,-16.651);});
test('agenda não permite injeção de linhas',()=>{const x=nv.ics('Teste\nATTENDEE:externo','2026-12-01','abc','20261201T000000Z');assert.ok(x.includes('DTSTART;VALUE=DATE:20261201'));assert.ok(!x.includes('\r\nATTENDEE:'));assert.throws(()=>nv.ics('x','2026-13-01','abc','20261201T000000Z'));});
