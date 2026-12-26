import test from 'node:test';import assert from 'node:assert/strict';
import{formatTime,nextMode,sortTasks,stats,makeICS}from'../app/js/core.js';
test('formatTime',()=>{assert.equal(formatTime(1500),'25:00');assert.equal(formatTime(61),'01:01');assert.equal(formatTime(0),'00:00')});
test('pomodoro cycle',()=>{assert.equal(nextMode('focus',1),'short');assert.equal(nextMode('focus',4),'long');assert.equal(nextMode('short',4),'focus');assert.equal(nextMode('long',4),'focus')});
test('task sort keeps manual order, done last',()=>{const t=sortTasks([{title:'b',priority:'low',order:1,done:false},{title:'a',priority:'high',order:0,done:false},{title:'c',priority:'high',order:2,done:true}]);assert.deepEqual(t.map(x=>x.title),['a','b','c'])});
test('stats',()=>{const now=Date.now();const s=stats([{mode:'focus',minutes:25,endedAt:now},{mode:'focus',minutes:25,endedAt:now-864e5},{mode:'short',minutes:5,endedAt:now}],now);assert.equal(s.todayMinutes,25);assert.equal(s.weekMinutes,50);assert.equal(s.streak,2);assert.equal(s.last7.length,7)});
test('ics history + planned, escaped',()=>{const now=Date.now();const ics=makeICS([{id:'x',mode:'focus',minutes:25,startedAt:now-1500000,endedAt:now,taskTitle:'Write, test'}],[{id:'t1',title:'Plan; A',priority:'high',estimate:2,completed:1,done:false,order:0}],{planStart:now});
assert.match(ics,/BEGIN:VCALENDAR/);assert.match(ics,/Write\\, test/);assert.match(ics,/Planned focus — Plan\\; A/);assert.equal((ics.match(/BEGIN:VEVENT/g)||[]).length,2)});
