export const MODES={focus:{label:'Focus',minutes:25},short:{label:'Short break',minutes:5},long:{label:'Long break',minutes:15}};
export function formatTime(sec){sec=Math.max(0,Math.ceil(sec));const m=Math.floor(sec/60),s=sec%60;return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
export function nextMode(mode,completedFocus,cyclesBeforeLong=4){if(mode!=='focus')return'focus';return completedFocus>0&&completedFocus%cyclesBeforeLong===0?'long':'short'}
export function sortTasks(tasks){const rank={high:0,medium:1,low:2};return[...tasks].sort((a,b)=>(a.done-b.done)||((a.order??0)-(b.order??0))||(rank[a.priority]-rank[b.priority]))}
export function dayKey(ts){const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
export function stats(sessions,now=Date.now()){const focus=sessions.filter(s=>s.mode==='focus');const today=dayKey(now);const weekAgo=now-6*864e5;const mins=a=>Math.round(a.reduce((x,s)=>x+(s.minutes||0),0));const last7=[];for(let i=6;i>=0;i--){const t=now-i*864e5,k=dayKey(t);last7.push({day:k,label:new Date(t).toLocaleDateString(undefined,{weekday:'short'}),minutes:mins(focus.filter(s=>dayKey(s.endedAt)===k))})}
let streak=0;for(let i=0;;i++){const k=dayKey(now-i*864e5);if(focus.some(s=>dayKey(s.endedAt)===k))streak++;else if(i===0)continue;else break}
return{todayMinutes:mins(focus.filter(s=>dayKey(s.endedAt)===today)),weekMinutes:mins(focus.filter(s=>s.endedAt>=weekAgo)),totalMinutes:mins(focus),totalSessions:focus.length,streak,last7}}
function icsDate(ts){return new Date(ts).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}
function esc(s){return String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n')}
export function makeICS(sessions,tasks,opts={}){const focusMin=opts.focusMinutes||25,breakMin=opts.breakMinutes||5;const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//FocusDeck//EN','CALSCALE:GREGORIAN'];
for(const s of sessions){lines.push('BEGIN:VEVENT','UID:'+s.id+'@focusdeck','DTSTAMP:'+icsDate(s.endedAt),'DTSTART:'+icsDate(s.startedAt),'DTEND:'+icsDate(s.endedAt),'SUMMARY:'+esc((s.mode==='focus'?'Focus':'Break')+(s.taskTitle?' — '+s.taskTitle:'')),'END:VEVENT')}
let cursor=opts.planStart||Date.now();for(const t of sortTasks(tasks).filter(t=>!t.done)){const blocks=Math.max(1,(t.estimate||1)-(t.completed||0));for(let i=0;i<blocks;i++){const start=cursor,end=start+focusMin*60000;lines.push('BEGIN:VEVENT','UID:plan-'+t.id+'-'+i+'@focusdeck','DTSTAMP:'+icsDate(Date.now()),'DTSTART:'+icsDate(start),'DTEND:'+icsDate(end),'SUMMARY:'+esc('Planned focus — '+t.title),'DESCRIPTION:'+esc('Priority: '+t.priority),'END:VEVENT');cursor=end+breakMin*60000}}
lines.push('END:VCALENDAR');return lines.join('\r\n')+'\r\n'}
export function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
