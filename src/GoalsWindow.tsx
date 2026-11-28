import { useEffect, useState } from 'react';
import { CalendarDays, Check, Circle, Plus, Target, Trash2, X } from 'lucide-react';
import './goals.css';

type GoalPeriod = 'weekly' | 'monthly' | 'yearly';
type Goal = { id: number; text: string; done: boolean; period: GoalPeriod };

const labels: Record<GoalPeriod, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  yearly: 'Yearly',
};

export default function GoalsWindow({ onClose }: { onClose: () => void }) {
  const [period, setPeriod] = useState<GoalPeriod>('weekly');
  const [goals, setGoals] = useState<Goal[]>(() => {
    try { return JSON.parse(localStorage.getItem('little-wins-goals') || '[]'); }
    catch { return []; }
  });
  const [draft, setDraft] = useState('');

  useEffect(() => {
    localStorage.setItem('little-wins-goals', JSON.stringify(goals));
  }, [goals]);

  const addGoal = () => {
    const text = draft.trim();
    if (!text) return;
    setGoals(prev => [...prev, { id: Date.now(), text, done: false, period }]);
    setDraft('');
  };
  const list = goals.filter(g => g.period === period);
  const completed = list.filter(g => g.done).length;

  return (
    <div className="goals-backdrop" onClick={onClose}>
      <section className="goals-window" role="dialog" aria-modal="true" aria-label="Goals" onClick={e => e.stopPropagation()}>
        <header className="goals-head">
          <div className="goals-heading-icon"><Target size={20} /></div>
          <div className="goals-title"><span>YOUR BIGGER DREAMS</span><h2>Goals & intentions</h2></div>
          <button className="goals-close" onClick={onClose} aria-label="Close goals"><X size={19}/></button>
        </header>
        <p className="goals-intro">Little steps can lead to lovely big things. Choose a time frame and make a plan.</p>
        <nav className="goals-tabs" aria-label="Goal time frame">
          {(['weekly','monthly','yearly'] as GoalPeriod[]).map(p => (
            <button key={p} className={period === p ? 'selected' : ''} onClick={() => setPeriod(p)}>
              <CalendarDays size={15}/>{labels[p]}
            </button>
          ))}
        </nav>
        <div className="goals-progress">
          <div className="goals-progress-text"><strong>{completed} of {list.length} completed</strong><span>{list.length ? Math.round(completed/list.length*100) : 0}%</span></div>
          <div className="goals-progress-bar"><span style={{width: (list.length ? completed/list.length*100 : 0) + '%'}}/></div>
        </div>
        <div className="goals-list">
          {list.map(goal => (
            <article className={'goal-item '+(goal.done?'done':'')} key={goal.id}>
              <button className="goal-check" aria-label={goal.done?'Mark incomplete':'Mark complete'} onClick={() => setGoals(prev=>prev.map(g=>g.id===goal.id?{...g,done:!g.done}:g))}>{goal.done?<Check size={16}/>:<Circle size={16}/>}</button>
              <span>{goal.text}</span>
              <button className="goal-delete" aria-label={'Delete goal '+goal.text} onClick={() => setGoals(prev=>prev.filter(g=>g.id!==goal.id))}><Trash2 size={15}/></button>
            </article>
          ))}
          {list.length===0 && <div className="goals-empty"><span>🌷</span><strong>Nothing planted here yet</strong><p>Start with one small goal. You can do this!</p></div>}
        </div>
        <div className="goals-add">
          <input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addGoal()} placeholder={'Add a '+period+' goal…'} aria-label={'Add '+period+' goal'}/>
          <button onClick={addGoal} disabled={!draft.trim()}><Plus size={16}/> Add goal</button>
        </div>
        <p className="goals-footnote">Your goals are saved on this device, just like your habits. ✨</p>
      </section>
    </div>
  );
}
