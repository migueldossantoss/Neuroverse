'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {planRoutine}=require('./routine.cjs');
test('prioridade, pausas e orçamento',()=>{
 const tasks=[{id:'a',minutes:40,priority:1},{id:'b',minutes:40,priority:3}];
 const before=JSON.stringify(tasks);
 assert.deepEqual(planRoutine(tasks,{budget:50,block:25,rest:5}),{blocks:[{type:'task',id:'b',minutes:25},{type:'rest',minutes:5},{type:'task',id:'b',minutes:15}],used:45,remaining:[{id:'a',minutes:40}]});
 assert.equal(JSON.stringify(tasks),before);
});
test('sem pausas e orçamento parcial',()=>assert.deepEqual(planRoutine([{id:'a',minutes:60,priority:2}],{budget:10,rest:0}),{blocks:[{type:'task',id:'a',minutes:10}],used:10,remaining:[{id:'a',minutes:50}]}));
test('entrada vazia',()=>assert.deepEqual(planRoutine([]),{blocks:[],used:0,remaining:[]}));
test('rejeita entradas inválidas',()=>{
 assert.throws(()=>planRoutine([],{block:0}));
 assert.throws(()=>planRoutine([{id:'a',minutes:-1,priority:2}]));
 assert.throws(()=>planRoutine([{id:'a',minutes:1,priority:2},{id:'a',minutes:1,priority:2}]));
});
