'use strict';
// Pure planner: no persistence, external calls or automatic changes to the agenda.
function planRoutine(tasks, { budget = 120, block = 25, rest = 5 } = {}) {
  for (const [value,min,max] of [[budget,1,1440],[block,1,120],[rest,0,60]]) {
    if (!Number.isInteger(value) || value < min || value > max) throw new RangeError('Configuração inválida');
  }
  if (!Array.isArray(tasks) || tasks.length > 300) throw new TypeError('Tarefas inválidas');
  const ids = new Set();
  const queue = tasks.map(t => {
    if (!t || typeof t.id !== 'string' || !t.id || t.id.length > 128 || ids.has(t.id) ||
        !Number.isInteger(t.minutes) || t.minutes < 1 || t.minutes > 1440 ||
        !Number.isInteger(t.priority) || t.priority < 1 || t.priority > 3) throw new TypeError('Tarefa inválida');
    ids.add(t.id);
    return {id:t.id, minutes:t.minutes, priority:t.priority};
  }).sort((a,b)=>b.priority-a.priority);
  const blocks = [];
  let used = 0;
  for (const task of queue) {
    while (task.minutes > 0 && used < budget) {
      const pause = blocks.length ? rest : 0;
      if (budget-used <= pause) break;
      const minutes = Math.min(block, task.minutes, budget-used-pause);
      if (pause) blocks.push({type:'rest',minutes:pause});
      blocks.push({type:'task',id:task.id,minutes});
      used += pause+minutes;
      task.minutes -= minutes;
    }
  }
  return {blocks,used,remaining:queue.filter(t=>t.minutes>0).map(({id,minutes})=>({id,minutes}))};
}
module.exports = {planRoutine};
