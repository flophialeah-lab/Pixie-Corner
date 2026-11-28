import { useEffect, useState } from 'react';
import './snaps.css';
import { Camera, ImagePlus, Trash2, CalendarDays, Pencil, Check, X } from 'lucide-react';

type Snap = { id: number; date: string; image: string; caption: string };
const dateKey = () => new Date().toLocaleDateString('en-CA');

export default function DailySnaps() {
  const [snaps, setSnaps] = useState<Snap[]>(() => {
    try { return JSON.parse(localStorage.getItem('little-wins-snaps') || '[]'); }
    catch { return []; }
  });
  const [date, setDate] = useState(dateKey());
  const [caption, setCaption] = useState('');
  const [filterDate, setFilterDate] = useState(dateKey());
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editCaption, setEditCaption] = useState('');
  useEffect(() => { try { localStorage.setItem('little-wins-snaps', JSON.stringify(snaps)); } catch { /* storage full */ } }, [snaps]);

  const addPhotos = async (files: FileList | File[]) => {
    const selected = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 5);
    if (!selected.length) return;
    const alreadyToday = snaps.filter(s => s.date === date).length;
    const slots = Math.max(0, 5 - alreadyToday);
    const batch = selected.slice(0, slots);
    if (!batch.length) { alert('You already have 5 snaps saved for this date.'); return; }
    if (batch.length < selected.length) alert('Only ' + batch.length + ' photo(s) can be added. Daily limit is 5 snaps.');
    setBusy(true);
    try {
      const newSnaps: Snap[] = [];
      for (const file of batch) {
        const source = await new Promise<HTMLImageElement>((resolve, reject) => {
          const url = URL.createObjectURL(file);
          const img = new Image();
          img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
          img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image load failed')); }; img.src = url;
        });
        const scale = Math.min(1, 1200 / Math.max(source.width, source.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(source.width * scale));
        canvas.height = Math.max(1, Math.round(source.height * scale));
        canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height);
        newSnaps.push({ id: Date.now() + newSnaps.length, date, image: canvas.toDataURL('image/jpeg', 0.78), caption: caption.trim() });
      }
      setSnaps(old => [...newSnaps, ...old]);
      setCaption('');
      setFilterDate(date);
    } catch {
      alert('Sorry, that photo could not be added. Try another image.');
    } finally { setBusy(false); }
  };
  const shown = snaps.filter(s => s.date === filterDate);
  const days = Array.from(new Set(snaps.map(s => s.date))).sort((a,b) => b.localeCompare(a));
  return <section className="snaps-section">
    <div className="snaps-heading">
      <div><span className="section-kicker">MEMORIES & MOMENTS</span><h2><Camera size={20}/> Daily Snaps</h2><p>Little moments worth keeping 🌷</p></div>
      <span className="snaps-count">{snaps.length} {snaps.length === 1 ? 'memory' : 'memories'}</span>
    </div>
    <div className="snaps-add">
      <div className="snaps-inputs">
        <label className="snap-date-label"><CalendarDays size={14}/> Date <input type="date" value={date} onChange={e=>setDate(e.target.value)} /></label>
        <input className="snap-caption-input" placeholder="Add a little caption (optional)..." value={caption} onChange={e=>setCaption(e.target.value)} />
      </div>
      <label className={'snap-upload ' + (busy || snaps.filter(s=>s.date===date).length>=5 ? 'disabled' : '')}>
        <ImagePlus size={17}/>{busy ? 'Adding photos…' : 'Upload up to 5 photos'}
        <input type="file" accept="image/*" multiple disabled={busy || snaps.filter(s=>s.date===date).length>=5} onChange={e=>{const f=e.target.files; if(f) void addPhotos(f); e.currentTarget.value='';}}/>
      </label>
      <p className="snap-tip">Up to 5 snaps per day · select up to 5 photos at once. Photos are resized and saved in this browser on this device. {5-snaps.filter(s=>s.date===date).length} slot(s) left for this date.</p>
    </div>
    <div className="snaps-filter"><label>View memories from <input type="date" value={filterDate} onChange={e=>setFilterDate(e.target.value)}/></label><div className="snap-date-chips">{days.slice(0,5).map(d=><button key={d} className={filterDate===d?'active':''} onClick={()=>setFilterDate(d)}>{new Date(d+'T12:00:00').toLocaleDateString('en',{month:'short',day:'numeric'})}</button>)}</div></div>
        {shown.length ? <div className="snaps-gallery">{shown.map(s=><article className="snap-card" key={s.id}><img src={s.image} alt={s.caption || 'Daily memory'} /><div className="snap-card-bottom">{editingId===s.id ? <div className="snap-edit"><input autoFocus value={editCaption} maxLength={180} placeholder="Write a caption…" onChange={e=>setEditCaption(e.target.value)} /><div><button title="Save caption" onClick={()=>{setSnaps(old=>old.map(x=>x.id===s.id?{...x,caption:editCaption.trim()}:x));setEditingId(null);}}><Check size={14}/></button><button title="Cancel" onClick={()=>setEditingId(null)}><X size={14}/></button></div></div> : <><span>{s.caption || 'A little moment 💗'}</span><div className="snap-actions"><button title="Edit caption" onClick={()=>{setEditingId(s.id);setEditCaption(s.caption);}}><Pencil size={14}/></button><button title="Delete snap" onClick={()=>setSnaps(old=>old.filter(x=>x.id!==s.id))}><Trash2 size={14}/></button></div></>}</div></article>)}</div> : <div className="snaps-empty"><span>📷</span><strong>No snaps for this day yet</strong><p>Capture something lovely, big or small.</p></div>
  }</section>;
}
