import { useEffect, useMemo, useState } from 'react';
import DailySnaps from './DailySnaps';
import GoalsWindow from './GoalsWindow';
import DailyTasksWindow from './DailyTasksWindow';
import FeaturesWindow from './FeaturesWindow';
import SocialWindow from './SocialWindow';
import {
  Bell,
  BellOff,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Leaf,
  Plus,
  Settings2,
  Target,
  Sparkles,
  Sun,
  Trash2,
  X,
  Trophy,
} from 'lucide-react';

type Habit = {
  id: number;
  name: string;
  emoji: string;
  reminder: string;
  reminderOn: boolean;
  done: string[];
};
type Reward = { at: number; title: string; note: string; icon: string };
const todayKey = () => new Date().toLocaleDateString('en-CA');
const initialHabits: Habit[] = [
  {
    id: 1,
    name: 'Drink 8 glasses of water',
    emoji: '💧',
    reminder: '09:00',
    reminderOn: true,
    done: [],
  },
  {
    id: 2,
    name: 'Move my body for 20 minutes',
    emoji: '🌷',
    reminder: '17:30',
    reminderOn: true,
    done: [],
  },
  {
    id: 3,
    name: 'Eat something nourishing',
    emoji: '🍓',
    reminder: '12:00',
    reminderOn: false,
    done: [],
  },
  {
    id: 4,
    name: 'Read for 10 minutes',
    emoji: '📖',
    reminder: '20:00',
    reminderOn: false,
    done: [],
  },
];
const rewards: Reward[] = [
  {
    at: 1,
    title: 'First little win',
    note: 'You showed up for yourself today. That counts!',
    icon: '🌱',
  },
  {
    at: 5,
    title: 'Growing beautifully',
    note: 'Five healthy choices made. Keep blooming!',
    icon: '🌼',
  },
  {
    at: 15,
    title: 'A lovely little streak',
    note: 'Fifteen check-ins — look at you go!',
    icon: '🦋',
  },
  {
    at: 30,
    title: 'Habit garden hero',
    note: 'Thirty wins! You are building something wonderful.',
    icon: '🏆',
  },
];

function App() {
  const [habits, setHabits] = useState<Habit[]>(() => {
    try {
      const saved = localStorage.getItem('little-wins-habits');
      return saved ? JSON.parse(saved) : initialHabits;
    } catch {
      return initialHabits;
    }
  });
  const [theme, setTheme] = useState(
    () => localStorage.getItem('little-wins-theme') || '#e9a7ad'
  );
  const [newName, setNewName] = useState('');
  const [newEmoji, setNewEmoji] = useState('✨');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [notice, setNotice] = useState('');
  const [permission, setPermission] = useState(
    typeof Notification !== 'undefined'
      ? Notification.permission
      : 'unsupported'
  );
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [showSettings, setShowSettings] = useState(false);
  const [showGoals, setShowGoals] = useState(false);
  const [showDailyTasks, setShowDailyTasks] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);
  const [showSocial, setShowSocial] = useState(false);
  const today = todayKey();
  const doneCount = habits.filter(h => h.done.includes(selectedDate)).length;
  const percent = habits.length
    ? Math.round((doneCount / habits.length) * 100)
    : 0;
  const totalWins = habits.reduce((sum, h) => sum + h.done.length, 0);
  const unlocked = rewards.filter(r => totalWins >= r.at);
  const nextReward = rewards.find(r => totalWins < r.at);
  const week = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return {
          key: d.toLocaleDateString('en-CA'),
          label: d.toLocaleDateString('en', { weekday: 'short' }).slice(0, 2),
          day: d.getDate(),
        };
      }),
    []
  );
  useEffect(() => {
    localStorage.setItem('little-wins-habits', JSON.stringify(habits));
  }, [habits]);
  useEffect(() => {
    localStorage.setItem('little-wins-theme', theme);
  }, [theme]);
  useEffect(() => {
    const check = () => {
      const time = new Date().toTimeString().slice(0, 5);
      habits
        .filter(
          h =>
            h.reminderOn && h.reminder === time && !h.done.includes(todayKey())
        )
        .forEach(h => {
          if (Notification.permission === 'granted')
            new Notification('A little nudge for you 💗', { body: h.name });
        });
    };
    const timer = window.setInterval(check, 30000);
    return () => window.clearInterval(timer);
  }, [habits]);
  const toggle = (id: number) =>
    setHabits(old =>
      old.map(h =>
        h.id === id
          ? {
              ...h,
              done: h.done.includes(selectedDate)
                ? h.done.filter(d => d !== selectedDate)
                : [...h.done, selectedDate],
            }
          : h
      )
    );
  const addHabit = () => {
    if (!newName.trim()) return;
    setHabits(old => [
      ...old,
      {
        id: Date.now(),
        name: newName.trim(),
        emoji: newEmoji,
        reminder: '09:00',
        reminderOn: false,
        done: [],
      },
    ]);
    setNewName('');
    setAdding(false);
  };
  const askPermission = async () => {
    if (!('Notification' in window)) {
      setNotice('Notifications are not supported by this browser.');
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    setNotice(
      result === 'granted'
        ? 'Your little reminders are enabled!'
        : 'Notifications are still off. You can enable them in browser settings.'
    );
  };  const changeHabit = (id: number, patch: Partial<Habit>) =>
    setHabits(old => old.map(h => (h.id === id ? { ...h, ...patch } : h)));
  const moveDate = (amount: number) => {
    const d = new Date(selectedDate + 'T12:00:00');
    d.setDate(d.getDate() + amount);
    setSelectedDate(d.toLocaleDateString('en-CA'));
  };
  const isToday = selectedDate === today;

  return (
    <main
      className="app-shell"
      style={{ '--accent': theme } as React.CSSProperties}
    >
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="#" aria-label="Pixie Corner home">
          <span className="brand-mark">
            <Leaf size={19} />
          </span>
          <span>
            pixie corner<span className="brand-dot">.</span>
          </span>
        </a>
        <div className="top-actions">
          <button className="goals-nav-button" onClick={() => setShowSocial(true)} aria-label="Open Pixie Social">
            <Heart size={16} /> Social
          </button>
          <button className="goals-nav-button tasks-nav-button" onClick={() => setShowDailyTasks(true)} aria-label="Open daily tasks">
            <Sparkles size={16} /> Tasks
          </button>
          <button className="goals-nav-button" onClick={() => setShowFeatures(true)} aria-label="Open more features">
            <Heart size={16} /> More
          </button>
          <button className="goals-nav-button" onClick={() => setShowGoals(true)} aria-label="Open goals">
            <Target size={16} /> Goals
          </button>
          <button
            className="icon-button"
            onClick={() => setShowSettings(!showSettings)
            }aria-label="Open settings"
          >
            <Settings2 size={19} />
          </button>
          <div className="avatar">🌸</div>
        </div>
      </header>
      {showGoals && <GoalsWindow onClose={() => setShowGoals(false)} />}
      {showDailyTasks && <DailyTasksWindow onClose={() => setShowDailyTasks(false)} />}
      {showFeatures && <FeaturesWindow onClose={() => setShowFeatures(false)} />}
      {showSocial && <SocialWindow onClose={() => setShowSocial(false)} progress={{ habitsTotal: habits.length, doneCount: habits.filter(h => h.done.includes(today)).length, totalWins, percent: habits.length ? Math.round((habits.filter(h => h.done.includes(today)).length / habits.length) * 100) : 0 }} />}
      {showSettings && (
        <section className="settings-pop">
          <div className="settings-head">
            <strong>Your lPixie Cornerpace</strong>
            <button
              className="plain-icon"
              onClick={() => setShowSettings(false)}
            >
              <X size={17} />
            </button>
          </div>
          <label className="color-label">
            Pick your happy color{' '}
            <span className="color-dot" style={{ background: theme }} />
          </label>
          <input
            className="color-wheel"
            aria-label="Choose theme color"
            type="color"
            value={theme}
            onChange={e => setTheme(e.target.value)}
          />
          <p className="tiny muted">
            Choose any shade — your page will bloom in it.
          </p>
          <button className="permission-button" onClick={askPermission}>
            <Bell size={15} />{' '}
            {permission === 'granted'
              ? 'Reminders are allowed'
              : 'Allow browser reminders'}
          </button>
          <p className="tiny muted">
            Reminders work while this page is open. Your browser may ask
            permission.
          </p>
        </section>
      )}
      <section className="welcome">
        <div className="welcome-copy">
          <span className="eyebrow">
            <Sun size={14} /> A FRESH LITTLE START
          </span>
          <h1>
            Make today
            <br />a <em>good</em> day.
          </h1>
          <p>
            Small steps, soft progress, and a little more care for yourself.
          </p>
        </div>
        <div className="sun-art">
          <div className="sun-core">☀️</div>
          <span className="spark spark-a">✦</span>
          <span className="spark spark-b">·</span>
          <span className="spark spark-c">✧</span>
          <span className="sun-caption">
            you’re doing
            <br />
            lovely
          </span>
        </div>
      </section>
      <section className="date-strip">
        <div>
          <span className="section-kicker">YOUR LITTLE ROUTINE</span>
          <h2>
            {isToday
              ? 'Today’s intentions'
              : new Date(selectedDate + 'T12:00:00').toLocaleDateString('en', {
                  month: 'long',
                  day: 'numeric',
                })}
          </h2>
        </div>
        <div className="date-controls">
          <button
            className="date-arrow"
            onClick={() => moveDate(-1)}
            aria-label="Previous day"
          >
            <ChevronLeft size={17} />
          </button>
          <span>
            {isToday
              ? 'TODAY'
              : new Date(selectedDate + 'T12:00:00')
                  .toLocaleDateString('en', { month: 'short', day: 'numeric' })
                  .toUpperCase()}
          </span>
          <button
            className="date-arrow"
            onClick={() => moveDate(1)}
            disabled={selectedDate >= today}
            aria-label="Next day"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </section>
      <section className="week-row">
        {week.map(day => (
          <button
            key={day.key}
            className={'week-day ' + (day.key === selectedDate ? 'active' : '')}
            onClick={() => setSelectedDate(day.key)}
          >
            <span>{day.label}</span>
            <b>{day.day}</b>
            <i
              className={
                habits.some(h => h.done.includes(day.key)) ? 'has-dot' : ''
              }
            />
          </button>
        ))}
      </section>
      <section className="progress-card">
        <div className="progress-top">
          <div>
            <span className="section-kicker">YOUR DAILY PROGRESS</span>
            <h3>
              {percent === 100
                ? 'You did it, lovely!'
                : percent >= 50
                  ? 'Look at you go!'
                  : 'Every step matters.'}
            </h3>
          </div>
          <div className="progress-number">
            {percent}
            <small>%</small>
          </div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: percent + '%' }} />
        </div>
        <div className="progress-foot">
          <span>
            {doneCount} of {habits.length} habits complete
          </span>
          <span>{percent === 100 ? '✨ All done!' : 'You’ve got this ♡'}</span>
        </div>
      </section>
      <section className="habit-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">ONE DAY AT A TIME</span>
            <h2>
              My healthy habits <span>♡</span>
            </h2>
          </div>
          <button className="add-button" onClick={() => setAdding(true)}>
            <Plus size={16} /> Add habit
          </button>
        </div>
        <div className="habit-list">
          {habits.map((habit, index) => {
            const checked = habit.done.includes(selectedDate);
            return (
              <article
                className={'habit-card ' + (checked ? 'completed' : '')}
                key={habit.id}
                style={{ animationDelay: index * 65 + 'ms' }}
              >                <div className="habit-emoji">{habit.emoji}</div>
                <div className="habit-info">
                  {editing === habit.id ? (
                    <form
                      className="edit-form"
                      onSubmit={e => {
                        e.preventDefault();
                        if (editName.trim())
                          changeHabit(habit.id, { name: editName.trim() });
                        setEditing(null);
                      }}
                    >
                      <input
                        autoFocus
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        aria-label="Edit habit name"
                      />
                      <button type="submit" className="save-small">
                        Save
                      </button>
                    </form>
                  ) : (
                    <strong>{habit.name}</strong>
                  )}
                  <div className="habit-meta">
                    <span>
                      {habit.reminderOn ? (
                        <>
                          <Bell size={12} /> {habit.reminder}
                        </>
                      ) : (
                        <>
                          <BellOff size={12} /> No reminder
                        </>
                      )}
                    </span>
                    <button
                      onClick={() => {
                        setEditing(habit.id);
                        setEditName(habit.name);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() =>
                        setHabits(old => old.filter(h => h.id !== habit.id))
                      }
                      aria-label={'Delete ' + habit.name}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div className="reminder-line">
                    <label>
                      <input
                        type="checkbox"
                        checked={habit.reminderOn}
                        onChange={e =>
                          changeHabit(habit.id, {
                            reminderOn: e.target.checked,
                          })
                        }
                      />{' '}
                      Remind me
                    </label>
                    <input
                      type="time"
                      value={habit.reminder}
                      onChange={e =>
                        changeHabit(habit.id, { reminder: e.target.value })
                      }
                      aria-label={'Reminder time for ' + habit.name}
                    />
                  </div>
                </div>
                <button
                  className={'check-button ' + (checked ? 'checked' : '')}
                  onClick={() => toggle(habit.id)}
                  aria-label={(checked ? 'Uncheck ' : 'Complete ') + habit.name}
                >
                  {checked ? <Check size={20} /> : <span />}
                </button>
              </article>
            );
          })}
          {habits.length === 0 && (
            <div className="empty-state">
              <span>🌱</span>
              <strong>A fresh page!</strong>
              <p>Add a habit you’d like to grow.</p>
            </div>
          )}
        </div>
        {adding && (
          <div className="add-panel">
            <div className="add-panel-top">
              <strong>Plant a new habit</strong>
              <button className="plain-icon" onClick={() => setAdding(false)}>
                <X size={17} />
              </button>
            </div>
            <div className="add-fields">
              <select
                value={newEmoji}
                onChange={e => setNewEmoji(e.target.value)}
                aria-label="Choose habit emoji"
              >
                <option>✨</option>
                <option>💧</option>
                <option>🌷</option>
                <option>🍓</option>
                <option>🧘</option>
                <option>📖</option>
                <option>🌙</option>
                <option>🥗</option>
                <option>🚶</option>
                <option>🫧</option>
              </select>
              <input
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addHabit()}
                placeholder="e.g. Stretch for 5 minutes"
                autoFocus
              />
            </div>
            <button
              className="add-submit"
              onClick={addHabit}
              disabled={!newName.trim()}
            >
              Add to my habits <Heart size={15} />
            </button>
          </div>
        )}
      </section>
      <section className="bottom-grid">
        <div className="reward-card">
          <div className="reward-icon">
            <Trophy size={20} />
          </div>
          <span className="section-kicker">LITTLE REWARDS</span>
          <h3>
            {nextReward
              ? 'Your next treat is waiting'
              : 'You collected every reward!'}
          </h3>
          <p>
            {nextReward
              ? nextReward.at -
                totalWins +
                ' more check-ins until ' +
                nextReward.title.toLowerCase() +
                '.'
              : 'Keep caring for yourself, one day at a time.'}
          </p>
          <div className="reward-track">
            {rewards.map(r => (
              <div
                key={r.at}
                className={'reward-step ' + (totalWins >= r.at ? 'earned' : '')}
              >
                <span>{r.icon}</span>
                <small>{r.at}</small>
              </div>
            ))}
          </div>
          <div className="reward-foot">
            <Sparkles size={14} /> {unlocked.length} of {rewards.length} rewards
            unlocked
          </div>
        </div>
        <div className="wins-card">
          <div className="wins-flower">🌻</div>
          <span className="section-kicker">ALL-TIME CHECK-INS</span>
          <strong>{totalWins}</strong>
          <p>little promises kept</p>
          <div className="wins-note">
            <Flame size={14} /> Every check-in is a reason to be proud.
          </div>
        </div>
      </section>
      <DailySnaps />
      <footer>
        <span>made with a little love</span>
        <span>♡ pixie corner</span>
      </footer>
      {notice && (
        <div className="toast" role="status">
          {notice}
          <button onClick={() => setNotice('')}>
            <X size={14} />
          </button>
        </div>
      )}
    </main>
  );
}
export default App;
