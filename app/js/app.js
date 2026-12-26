import{formatTime,nextMode,sortTasks,stats,makeICS,uid}from'./core.js';
const $=id=>document.getElementById(id);
const KEY='focusdeck-v1';
let S=load()||{tasks:[],sessions:[],settings:{focus:25,short:5,long:15,custom:50,autoNext:true,sound:true},activeId:null,completedFocus:0};
let mode='focus',remaining=dur()*60,total=remaining,timer=null,startedAt=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}}
function save(){localStorage.setItem(KEY,JSON.stringify(S))}
function dur(m=mode){return S.settings[m]||25}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3200)}
function beep(){if(!S.settings.sound)return;try{const ctx=new(window.AudioContext||window.webkitAudioContext)();[880,1174].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(.15,ctx.currentTime+i*.18);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+i*.18+.35);o.start(ctx.currentTime+i*.18);o.stop(ctx.currentTime+i*.18+.4)})}catch{}}
function notify(title,body){if('Notification'in window&&Notification.permission==='granted')new Notification(title,{body,icon:'icon.svg'})}
function activeTask(){return S.tasks.find(t=>t.id===S.activeId&&!t.done)}
function renderTimer(){$('time').textContent=formatTime(remaining);document.title=formatTime(remaining)+' · FocusDeck';
$('prog').style.strokeDashoffset=String(653*(1-remaining/total));
$('modeLabel').textContent=timer?(mode==='focus'?'Focusing…':mode==='custom'?'Custom timer…':'On a break'):'Ready — '+({focus:'Focus',short:'Short break',long:'Long break',custom:'Custom'})[mode];
const a=activeTask();$('activeTaskLabel').textContent=a?'🎯 '+a.title:'No task selected';
$('startBtn').innerHTML=timer?'⏸ Pause <kbd>Space</kbd>':'▶ Start <kbd>Space</kbd>';
$('cycleHint').textContent='Cycle '+S.completedFocus+' · long break after every 4 focus sessions';
document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode))}
function setMode(m,autostart=false){stop();mode=m;remaining=total=dur()*60;renderTimer();if(autostart)start()}
function start(){if(timer)return;startedAt=Date.now()-(total-remaining)*1000;const end=Date.now()+remaining*1000;
timer=setInterval(()=>{remaining=Math.max(0,(end-Date.now())/1000);renderTimer();if(remaining<=0)complete()},200);renderTimer()}
function stop(){clearInterval(timer);timer=null}
function toggle(){timer?(stop(),renderTimer()):start()}
function complete(){stop();const a=activeTask();const mins=dur();
S.sessions.push({id:uid(),mode,minutes:mins,startedAt:startedAt||Date.now()-mins*60000,endedAt:Date.now(),taskId:a?a.id:null,taskTitle:a?a.title:''});
if(mode==='focus'){S.completedFocus++;if(a){a.completed=(a.completed||0)+1;if(a.completed>=(a.estimate||1)){a.done=true;toast('✅ Task complete: '+a.title);const nxt=sortTasks(S.tasks).find(t=>!t.done);S.activeId=nxt?nxt.id:null}}}
save();beep();const nm=mode==='custom'?'focus':nextMode(mode,S.completedFocus);
notify(mode==='focus'?'Focus session complete 🎉':'Break over',nm==='focus'?'Time to focus again.':'Take a '+nm+' break.');
toast(mode==='focus'?'🎉 Focus complete — '+(nm==='long'?'long':'short')+' break time':'Break over — back to focus');
renderAll();setMode(nm,S.settings.autoNext)}
function renderTasks(){const list=$('taskList');list.innerHTML='';const tasks=sortTasks(S.tasks);
$('queueSummary').textContent=tasks.filter(t=>!t.done).length+' open · '+tasks.filter(t=>t.done).length+' done';
if(!tasks.length)list.innerHTML='<li class="hint">Queue is empty — add your first task above.</li>';
tasks.forEach((t,i)=>{const li=document.createElement('li');li.className='task'+(t.done?' done':'')+(t.id===S.activeId?' active':'');
li.innerHTML=`<input type="checkbox" ${t.done?'checked':''} title="Done"><span class="prio-${t.priority}">●</span><span class="t"></span><span class="meta">${t.completed||0}/${t.estimate||1} 🍅</span><button data-a="up" title="Move up">↑</button><button data-a="down" title="Move down">↓</button><button data-a="del" title="Delete">✕</button>`;
li.querySelector('.t').textContent=t.title;
li.onclick=e=>{const a=e.target.dataset?.a;if(e.target.type==='checkbox'){t.done=e.target.checked;if(t.done&&S.activeId===t.id)S.activeId=null}
else if(a==='del'){S.tasks=S.tasks.filter(x=>x.id!==t.id);if(S.activeId===t.id)S.activeId=null}
else if(a==='up'||a==='down'){const sorted=sortTasks(S.tasks);const j=sorted.findIndex(x=>x.id===t.id),k=a==='up'?j-1:j+1;if(k<0||k>=sorted.length)return;[sorted[j],sorted[k]]=[sorted[k],sorted[j]];sorted.forEach((x,n)=>x.order=n)}
else if(!t.done)S.activeId=t.id;save();renderAll()};
list.appendChild(li)})}
function fmtMins(m){return m>=60?Math.floor(m/60)+'h '+(m%60)+'m':m+'m'}
function renderStats(){const st=stats(S.sessions);$('stToday').textContent=fmtMins(st.todayMinutes);$('stWeek').textContent=fmtMins(st.weekMinutes);
$('stTotal').textContent=fmtMins(st.totalMinutes);$('stStreak').textContent=st.streak+' 🔥';
const max=Math.max(1,...st.last7.map(d=>d.minutes));
$('chart').innerHTML=st.last7.map(d=>`<div class="bar"><span>${d.minutes||''}</span><i style="height:${Math.max(3,d.minutes/max*78)}px"></i><span>${d.label}</span></div>`).join('');
const h=$('history');h.innerHTML=S.sessions.slice(-12).reverse().map(s=>`<li><span>${s.mode==='focus'?'🍅':'☕'} ${s.taskTitle?escapeHtml(s.taskTitle):s.mode}</span><span>${s.minutes}m · ${new Date(s.endedAt).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</span></li>`).join('')||'<li>No sessions yet — start the timer.</li>'}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderAll(){renderTimer();renderTasks();renderStats()}
function download(name,text,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
// wire up
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$('startBtn').onclick=toggle;$('resetBtn').onclick=()=>setMode(mode);
$('skipBtn').onclick=()=>{stop();setMode(mode==='custom'?'focus':nextMode(mode,mode==='focus'?S.completedFocus+1:S.completedFocus))};
$('taskForm').onsubmit=e=>{e.preventDefault();const title=$('taskTitle').value.trim();if(!title)return;
const t={id:uid(),title,priority:$('taskPriority').value,estimate:+$('taskEstimate').value||1,completed:0,done:false,order:S.tasks.length};
S.tasks.push(t);if(!S.activeId)S.activeId=t.id;$('taskTitle').value='';save();renderAll();toast('Added: '+title)};
for(const[k,id]of[['focus','setFocus'],['short','setShort'],['long','setLong'],['custom','setCustom']]){$(id).value=S.settings[k];
$(id).onchange=()=>{S.settings[k]=Math.max(1,+$(id).value||1);save();if(!timer&&mode===k)setMode(k)}}
$('autoNext').checked=S.settings.autoNext;$('soundOn').checked=S.settings.sound;
$('autoNext').onchange=e=>{S.settings.autoNext=e.target.checked;save()};
$('soundOn').onchange=e=>{S.settings.sound=e.target.checked;save()};
$('notifyBtn').onclick=async()=>{if(!('Notification'in window))return toast('Notifications not supported here');
const p=await Notification.requestPermission();toast(p==='granted'?'🔔 Notifications on':'Notifications '+p)};
$('exportIcs').onclick=()=>{download('focusdeck.ics',makeICS(S.sessions,S.tasks,{focusMinutes:S.settings.focus,breakMinutes:S.settings.short}),'text/calendar');toast('📅 Calendar exported (history + planned queue)')};
$('exportJson').onclick=()=>download('focusdeck-backup.json',JSON.stringify(S,null,2),'application/json');
$('importJson').onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(!Array.isArray(data.tasks))throw 0;S=data;save();setMode('focus');renderAll();toast('Backup imported')}catch{toast('⚠ Invalid backup file')}};
$('clearHistory').onclick=()=>{if(confirm('Clear session history?')){S.sessions=[];save();renderAll()}};
$('helpBtn').onclick=()=>$('help').showModal();
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea'))return;
if(e.code==='Space'){e.preventDefault();toggle()}else if(e.key==='r'||e.key==='R')setMode(mode);
else if(e.key==='s'||e.key==='S')$('skipBtn').click();else if(e.key==='1')setMode('focus');
else if(e.key==='2')setMode('short');else if(e.key==='3')setMode('long');
else if(e.key==='n'||e.key==='N'){e.preventDefault();$('taskTitle').focus()}else if(e.key==='?')$('help').showModal()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
renderAll();
