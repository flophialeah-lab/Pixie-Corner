import { useEffect, useState } from 'react';
import { Check, Circle, Plus, Trash2, X, Wind } from 'lucide-react';
import './tasks.css';

type Task = { id: number; title: string; doneDates: string[] };
const dayKey = () => {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
};

export default function DailyTasksWindow({ onClose }: { onClose: () => void }) {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try { return JSON.parse(localStorage.getItem('little-wins-daily-tasks') || '[]'); }
    catch { return []; }
  });
  const [draft, setDraft] = useState('');
  const [celebrate, setCelebrate] = useState<number | null>(null);
  const [today, setToday] = useState(dayKey());

  const done = tasks.filter(t => t.doneDates.includes(today));
  const visibleTasks = tasks.filter(t => !t.doneDates.includes(today));
  const totalChimes = tasks.reduce((sum,t)=>sum+t.doneDates.length,0);
  const todayChimes = done.length;
  const todayTaskTotal = tasks.length;
  const remaining = visibleTasks.length;

  useEffect(()=>{localStorage.setItem('little-wins-daily-tasks',JSON.stringify(tasks));},[tasks]);
  useEffect(() => {
    const refreshDate = () => setToday(dayKey());
    const timer = window.setInterval(refreshDate, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const add = () => {
    const title=draft.trim();
    if(!title) return;
    setTasks(prev=>[...prev,{id:Date.now(),title,doneDates:[]}]);
    setDraft('');
  };
  const toggle = (id:number) => {
    const already=tasks.find(t=>t.id===id)?.doneDates.includes(today);
    setTasks(prev=>prev.map(t=>t.id===id?t.doneDates.includes(today)?{...t,doneDates:t.doneDates.filter(d=>d!==today)}:{...t,doneDates:[...t.doneDates,today]}:t));
    if(!already){setCelebrate(id);window.setTimeout(()=>setCelebrate(null),900);}
  };
  return <div className="tasks-backdrop" onClick={onClose}>
    <section className="tasks-window" role="dialog" aria-modal="true" aria-label="Daily tasks" onClick={e=>e.stopPropagation()}>
      <header className="tasks-head">
        <div className="tasks-icon"><Wind size={20}/></div>
        <div className="tasks-title"><span>YOUR DAILY TO-DO</span><h2>Little tasks, lovely rewards</h2></div>
        <button className="tasks-close" onClick={onClose} aria-label="Close tasks"><X size={19}/></button>
      </header>
      <div className="tasks-date">{new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</div>
      <p className="tasks-intro">Finish a task and earn a little wind chime 🎐. Every small accomplishment deserves a reward!</p>
      <div className="chime-reward-card">
        <div className="chime-emoji">🎐</div>
        <div className="chime-info"><span>CHIMES EARNED TODAY</span><strong>{todayChimes}</strong><small>{todayChimes===1?'1 task accomplished':'tasks accomplished'} today</small></div>
        <div className="chime-total"><span>ALL-TIME</span><b>🎐 {totalChimes}</b></div>
      </div>
      <div className="tasks-progress"><div className="tasks-progress-label"><strong>{todayChimes} of {todayTaskTotal} tasks completed</strong><span>{todayTaskTotal?Math.round(todayChimes/todayTaskTotal*100):0}%</span></div><div className="tasks-bar"><i style={{width:(todayTaskTotal?todayChimes/todayTaskTotal*100:0)+'%'}}/></div></div>
      <div className="daily-task-list">
        {visibleTasks.map(task=><article className="daily-task" key={task.id}>
            <button className="task-check" onClick={()=>toggle(task.id)} aria-label="Complete task"><Circle size={17}/></button>
            <span>{task.title}</span>
            <button className="task-delete" onClick={()=>setTasks(prev=>prev.filter(t=>t.id!==task.id))} aria-label={'Delete '+task.title}><Trash2 size={15}/></button>
          </article>)}
        {visibleTasks.length===0&&<div className="tasks-empty"><span>📝</span><strong>{tasks.length>0?'All caught up for today!':'Your day is a blank canvas'}</strong><p>{tasks.length>0?'Completed tasks disappear for today and automatically return tomorrow. Your chimes remain saved.':'Add tasks you want to get done today.'}</p></div>}
      </div>
      <div className="tasks-add"><input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()} placeholder="Add a task for today…" aria-label="New daily task"/><button onClick={add} disabled={!draft.trim()}><Plus size={16}/> Add task</button></div>
      {tasks.length>0&&remaining===0&&<div className="tasks-complete-banner">✨ All tasks done! You earned {todayChimes} wind chime{todayChimes===1?'':'s'} today. Be proud of yourself! ✨</div>}
      <p className="tasks-foot">Your tasks repeat every day. Completed tasks hide until the next day, and your chime collection is saved. ♡</p>
    </section>
  </div>;
}
