import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Clock, Heart, Medal, Pause, Play, Plus, RotateCcw, Sparkles, Star, Trash2, X } from 'lucide-react';
import './features.css';

type Tab = 'priority' | 'mood' | 'focus' | 'journal';
const todayKey = () => new Date().toLocaleDateString('en-CA');
const dateLabel = (key: string) => new Date(key + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const moods = [
  { emoji: '😊', name: 'Happy' }, { emoji: '🥰', name: 'Loved' }, { emoji: '😌', name: 'Calm' },
  { emoji: '😐', name: 'Okay' }, { emoji: '😔', name: 'Sad' }, { emoji: '😣', name: 'Stressed' },
  { emoji: '😴', name: 'Tired' }, { emoji: '🤩', name: 'Excited' },
];
const premiumMoods = [
  { image: '/resources/premium-mood-sad.jpg', name: 'Lugmok', description: 'soft, sad mood', cost: 2 },
  { image: '/resources/premium-mood-refreshed.jpg', name: 'Chill now, iyak later', description: 'recharged and refreshed', cost: 2 },
  { image: '/resources/premium-mood-tambak.jpg', name: 'Tambak', description: 'overwhelmed / lots to do', cost: 2 },
  { image: '/resources/premium-mood-hehe.jpg', name: 'Hehe', description: 'smitten / saw my crush', cost: 2 },
  { image: '/resources/premium-mood-heart-ka-sakin.jpg', name: 'Heart ka sakin', description: 'affectionate / heart-eyes', cost: 2 },
  { image: '/resources/premium-mood-nyeta.jpg', name: 'Nyeta', description: 'annoyed / exasperated', cost: 2 },
  { image: '/resources/premium-mood-speechless.jpg', name: 'Lutang', description: 'speechless / no words', cost: 2 },
];
const rewardChoices = ['Sweet treat 🍰', 'Me time 🎀', 'Little shopping treat 🛍️'];
function read<T>(key: string, fallback: T): T {
  try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) as T : fallback; }
  catch { return fallback; }
}
function useSaved<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => read(key, initial));
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue] as const;
}
type Priority = { task: string; complete: boolean; rewards: string[]; claimed?: number };
type Purchase = { id: number; item: string; cost: number; date: string; expiresAt?: string };
type PriorityRewardRecord = { id: number; date: string; task: string; reward: string };

export default function FeaturesWindow({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('priority');
  const today = todayKey();
  const [priorities, setPriorities] = useSaved<Record<string, Priority>>('little-wins-priority', {});
  const [priorityDraft, setPriorityDraft] = useState('');
  const [priorityRewardHistory, setPriorityRewardHistory] = useSaved<PriorityRewardRecord[]>('little-wins-priority-reward-history', []);
  const currentPriority: Priority = priorities[today] || { task: '', complete: false, rewards: rewardChoices };
  const [moodRecords, setMoodRecords] = useSaved<Record<string, { mood: string; note: string; image?: string }>>('little-wins-moods', {});
  const [moodNote, setMoodNote] = useState(moodRecords[today]?.note || '');
  const [journal, setJournal] = useSaved<Record<string, string>>('little-wins-journal', {});
  const [focusMode, setFocusMode] = useState<'focus' | 'break'>('focus');
  const [focusTitle, setFocusTitle] = useSaved<string>('little-wins-focus-title', 'Time to focus 🌱');
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionCount, setSessionCount] = useSaved<number>('little-wins-focus-sessions', 0);
  const [purchases, setPurchases] = useSaved<Purchase[]>('little-wins-shop-purchases', []);
  const chimesEarned = useMemo(() => {
    const tasks = read<Array<{ doneDates: string[] }>>('little-wins-daily-tasks', []);
    return tasks.reduce((sum, task) => sum + task.doneDates.length, 0);
  }, [purchases]);
  const chimesSpent = purchases.reduce((sum, purchase) => sum + purchase.cost, 0);
  const chimeBalance = chimesEarned - chimesSpent;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft(value => {
        if (value <= 1) {
          window.clearInterval(timer);
          setRunning(false);
          if (focusMode === 'focus') setSessionCount(prev => prev + 1);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, focusMode, setSessionCount]);

  const savePriority = () => {
    const task = priorityDraft.trim();
    if (!task) return;
    setPriorities(prev => ({ ...prev, [today]: { task, complete: false, rewards: rewardChoices } }));
    setPriorityDraft('');
  };
  const completePriority = () => setPriorities(prev => ({ ...prev, [today]: { ...currentPriority, complete: true } }));
  const claimReward = (index: number) => {
    const reward = currentPriority.rewards[index];
    setPriorities(prev => ({ ...prev, [today]: { ...currentPriority, claimed: index } }));
    setPriorityRewardHistory(prev => [...prev, { id: Date.now(), date: today, task: currentPriority.task, reward }]);
  };
  const removePriority = () => setPriorities(prev => { const next = { ...prev }; delete next[today]; return next; });
  const saveMood = (mood: string) => { const premium = premiumMoods.find(m => m.name === mood); setMoodRecords(prev => ({ ...prev, [today]: { mood, note: moodNote, ...(premium ? { image: premium.image } : {}) } })); };
  const unlockPremiumMood = (mood: typeof premiumMoods[number]) => {
    if (chimeBalance < mood.cost) return;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    setPurchases(prev => [...prev, { id: Date.now(), item: `Premium mood: ${mood.name}`, cost: mood.cost, date: today, expiresAt }]);
    saveMood(mood.name);
  };
  const moodCoolingDown = (name: string) => purchases.some(p => p.item === `Premium mood: ${name}` && p.expiresAt && Date.now() < new Date(p.expiresAt).getTime());
  const updateMoodNote = (note: string) => {
    setMoodNote(note);
    if (moodRecords[today]) setMoodRecords(prev => ({ ...prev, [today]: { ...prev[today], note } }));
  };
  const resetTimer = () => { setRunning(false); setSecondsLeft((focusMode === 'focus' ? minutes : 5) * 60); };
  const switchTimer = (mode: 'focus' | 'break') => { setRunning(false); setFocusMode(mode); setSecondsLeft((mode === 'focus' ? minutes : 5) * 60); };
  const timerText = `${Math.floor(secondsLeft / 60).toString().padStart(2, '0')}:${(secondsLeft % 60).toString().padStart(2, '0')}`;
  const tabs: { key: Tab; title: string; icon: typeof Star }[] = [
    { key: 'priority', title: 'Priority', icon: Star }, { key: 'mood', title: 'Mood', icon: Heart },
    { key: 'focus', title: 'Focus', icon: Clock }, { key: 'journal', title: 'Journal', icon: BookOpen },
  ];

  return (
    <div className="features-backdrop" onClick={onClose}>
      <section className="features-window" role="dialog" aria-modal="true" aria-label="Little Wins extra features" onClick={e => e.stopPropagation()}>
        <header className="features-header">
          <div className="features-brand"><span>🌷</span><div><small>YOUR LITTLE CORNER</small><h2>More little wins</h2></div></div>
          <button className="features-close" onClick={onClose} aria-label="Close"><X size={20}/></button>
        </header>
        <nav className="features-tabs">
          {tabs.map(({ key, title, icon: Icon }) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}><Icon size={15}/><span>{title}</span></button>)}
        </nav>
        <main className="features-content">
          {tab === 'priority' && <section className="feature-panel">
            <div className="feature-eyebrow">{dateLabel(today)} · ONE THING THAT MATTERS</div>
            <h2>Today's priority ⭐</h2>
            <p className="feature-sub">Choose one important thing. When you finish, pick one of your three little rewards.</p>
            {!currentPriority.task ? <div className="priority-create"><input value={priorityDraft} onChange={e => setPriorityDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && savePriority()} placeholder="What is your most important task today?"/><button onClick={savePriority} disabled={!priorityDraft.trim()}><Plus size={16}/> Set priority</button></div> : <div className="priority-task-card">
              <div className="priority-card-top"><div className="priority-task-title">{currentPriority.complete ? <Check size={20}/> : <Star size={20}/>}<strong>{currentPriority.task}</strong></div><button className="priority-remove" onClick={removePriority} title="Remove priority task (reward history stays)"><Trash2 size={16}/> Remove</button></div>
              {!currentPriority.complete ? <button className="feature-primary" onClick={completePriority}>I completed this! ✨</button> : <div className="priority-unlocked"><strong>Priority completed! Pick one reward 🎁</strong>{currentPriority.claimed !== undefined ? <div className="claimed-reward">Reward claimed: {currentPriority.rewards[currentPriority.claimed]} 🎉</div> : <div className="reward-choice-grid">{currentPriority.rewards.map((reward, index) => <button key={index} onClick={() => claimReward(index)}>{index + 1}. {reward}</button>)}</div>}</div>}
            </div>}
            <div className="priority-reward-history"><strong>🎁 Priority reward history</strong>{priorityRewardHistory.length ? priorityRewardHistory.slice().reverse().slice(0,8).map(record => <div key={record.id}><span>{record.reward}</span><small>{record.task} · {dateLabel(record.date)}</small></div>) : <small>Your claimed priority rewards will be saved here, even if you remove the task.</small>}</div>
            <div className="feature-note"><Sparkles size={16}/> A fresh priority task and reward choices are available each day. You can remove a task anytime without losing claimed rewards.</div>
          </section>}
          {tab === 'mood' && <section className="feature-panel">
            <div className="feature-eyebrow">CHECK IN WITH YOURSELF</div><h2>How are you feeling? ☁️</h2><p className="feature-sub">No judgment, just a little check-in with your heart.</p>
            <div className="mood-grid">{moods.map(m => <button key={m.name} className={moodRecords[today]?.mood === m.name ? 'selected' : ''} onClick={() => saveMood(m.name)}><span>{m.emoji}</span><small>{m.name}</small></button>)}</div>
            <div className="premium-mood-section"><div className="premium-mood-heading"><strong>✨ Premium moods</strong><small>Unlock special moods for 2 🎐 each</small></div><div className="premium-mood-grid">{premiumMoods.filter(m => !moodCoolingDown(m.name)).map(m => {const selected = moodRecords[today]?.mood === m.name; return <article key={m.name} className={selected ? 'premium-selected' : ''}><img className="premium-mood-image" src={m.image} alt={m.name + ' mood illustration'} /><strong>{m.name}</strong><small>{m.description}</small><button disabled={chimeBalance < m.cost} onClick={() => unlockPremiumMood(m)}>Unlock mood · {m.cost} 🎐</button></article>})}</div></div>
            <label className="feature-label">A little note about today (optional)</label><textarea value={moodNote} onChange={e => updateMoodNote(e.target.value)} placeholder="What's behind this mood?" rows={3}/>
            <div className="mood-history"><strong>Recent mood notes</strong>{Object.entries(moodRecords).sort(([a], [b]) => b.localeCompare(a)).slice(0, 7).map(([date, record]) => <div key={date}><span>{dateLabel(date)}</span><b>{moods.find(m => m.name === record.mood)?.emoji} {record.mood}</b>{record.note && <small>{record.note}</small>}</div>)}</div>
          </section>}
          {tab === 'focus' && <section className="feature-panel focus-panel">
            <div className="feature-eyebrow">A QUIET LITTLE FOCUS SESSION</div>{focusMode === 'focus' ? <input className="focus-title-input" aria-label="Edit focus title" value={focusTitle} onChange={e => setFocusTitle(e.target.value)} placeholder="Type your focus title…" /> : <h2>A little break 🌸</h2>}
            <div className="timer-mode"><button className={focusMode === 'focus' ? 'selected' : ''} onClick={() => switchTimer('focus')}>Focus</button><button className={focusMode === 'break' ? 'selected' : ''} onClick={() => switchTimer('break')}>Break</button></div>
            <div className="timer-ring"><div><strong>{timerText}</strong><span>{focusMode === 'focus' ? 'FOCUS TIME' : 'BREAK TIME'}</span></div></div>
            {focusMode === 'focus' && <div className="timer-length"><span>Session length</span><button onClick={() => { const next = Math.max(5, minutes - 5); setMinutes(next); if (!running) setSecondsLeft(next * 60); }}>−</button><b>{minutes} min</b><button onClick={() => { const next = Math.min(90, minutes + 5); setMinutes(next); if (!running) setSecondsLeft(next * 60); }}>+</button></div>}
            <div className="timer-controls"><button className="feature-primary" onClick={() => secondsLeft === 0 ? resetTimer() : setRunning(v => !v)}>{secondsLeft === 0 ? <RotateCcw size={17}/> : running ? <Pause size={17}/> : <Play size={17}/>} {secondsLeft === 0 ? 'Restart' : running ? 'Pause' : 'Start'}</button><button className="timer-reset" onClick={resetTimer}><RotateCcw size={16}/> Reset</button></div>
            <div className="focus-count"><Medal size={17}/> Completed focus sessions: <strong>{sessionCount}</strong></div>
          </section>}
          {tab === 'journal' && <section className="feature-panel journal-panel">
            <div className="feature-eyebrow">A PAGE JUST FOR YOU</div><h2>Daily Journal 📔</h2><p className="feature-sub">Write it out, let it go, or keep a memory of today.</p><div className="journal-date">{dateLabel(today)}</div>
            <textarea value={journal[today] || ''} onChange={e => setJournal(prev => ({ ...prev, [today]: e.target.value }))} placeholder="Dear journal…\n\nWhat happened today? What are you grateful for? What do you want to remember?" rows={12}/>
            <div className="journal-saved">{journal[today]?.trim() ? '♡ Your entry saves automatically on this device.' : 'Your thoughts are yours. Start whenever you feel ready.'}</div>
            <div className="journal-history"><strong>Past entries</strong>{Object.entries(journal).filter(([date, entry]) => date !== today && entry.trim()).sort(([a], [b]) => b.localeCompare(a)).slice(0, 10).map(([date, entry]) => <details key={date}><summary>{dateLabel(date)}</summary><p>{entry}</p></details>)}</div>
          </section>}
        </main>
      </section>
    </div>
  );
}
