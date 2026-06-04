import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Card, School, Trade, Rarity } from '@/lib/types';
import { Upload, Loader2, Users, ArrowLeftRight, Download, Layers } from 'lucide-react';

const RARITIES: Rarity[] = ['common', 'rare', 'epic', 'legendary', '1-of-1'];

const Admin: React.FC = () => {
  const { profile } = useAuth();
  const [tab, setTab] = useState<'upload' | 'sets' | 'users' | 'trades'>('upload');
  const [schools, setSchools] = useState<School[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [form, setForm] = useState({ name: '', position: '', sport: 'Basketball', rarity: 'common' as Rarity, school_id: '' });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const [s, c, u, t] = await Promise.all([
      supabase.from('schools').select('*'),
      supabase.from('cards').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*'),
      supabase.from('trades').select('*').order('created_at', { ascending: false }),
    ]);
    setSchools((s.data as School[]) || []);
    setCards((c.data as Card[]) || []);
    setUsers(u.data || []);
    setTrades((t.data as Trade[]) || []);
    if (s.data?.[0] && !form.school_id) setForm(f => ({ ...f, school_id: s.data[0].id }));
  };
  useEffect(() => { load(); }, []);

  if (profile?.role !== 'admin') {
    return <div className="rounded-2xl bg-white/5 border border-white/10 p-8 text-center text-white/60">Admin access only. Ask a platform owner to grant your account the <code className="text-cyan-300">admin</code> role.</div>;
  }

  const upload = async () => {
    if (!form.name || !file || !form.school_id) { setMsg('Fill all fields and pick an image.'); return; }
    setBusy(true); setMsg(null);
    const path = `${Date.now()}-${file.name}`;
    const { error: upErr } = await supabase.storage.from('card-images').upload(path, file);
    if (upErr) { setMsg(upErr.message); setBusy(false); return; }
    const { data: pub } = supabase.storage.from('card-images').getPublicUrl(path);
    const { error } = await supabase.from('cards').insert({ ...form, image_url: pub.publicUrl });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setMsg('Card created!'); setForm({ ...form, name: '', position: '' }); setFile(null); load();
  };

  const exportStats = () => {
    const rows = [['Card', 'Rarity', 'Sport', 'School'], ...cards.map(c => [c.name, c.rarity, c.sport || '', schools.find(s => s.id === c.school_id)?.name || ''])];
    const csv = rows.map(r => r.map(x => `"${x}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'collection-stats.csv'; a.click();
  };

  return (
    <div>
      <h1 className="text-3xl font-extrabold mb-1">Admin Panel</h1>
      <p className="text-white/50 mb-6">Upload cards, assemble sets, and monitor activity.</p>
      <div className="flex flex-wrap gap-2 mb-6">
        {([['upload', 'Upload Cards', <Upload size={15} />], ['sets', 'School Sets', <Layers size={15} />], ['users', 'Users', <Users size={15} />], ['trades', 'Trades', <ArrowLeftRight size={15} />]] as const).map(([k, l, ic]) => (
          <button key={k} onClick={() => setTab(k as any)} className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${tab === k ? 'bg-gradient-to-r from-indigo-500 to-cyan-500' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}>{ic}{l}</button>
        ))}
      </div>

      {tab === 'upload' && (
        <div className="max-w-lg rounded-2xl bg-white/5 border border-white/10 p-6 space-y-3">
          {msg && <div className="text-cyan-300 text-sm">{msg}</div>}
          <input placeholder="Athlete name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 outline-none" />
          <input placeholder="Position" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 outline-none" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Sport" value={form.sport} onChange={e => setForm({ ...form, sport: e.target.value })} className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 outline-none" />
            <select value={form.rarity} onChange={e => setForm({ ...form, rarity: e.target.value as Rarity })} className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 outline-none">
              {RARITIES.map(r => <option key={r} value={r} className="bg-slate-900">{r}</option>)}
            </select>
          </div>
          <select value={form.school_id} onChange={e => setForm({ ...form, school_id: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 outline-none">
            {schools.map(s => <option key={s.id} value={s.id} className="bg-slate-900">{s.name}</option>)}
          </select>
          <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full text-sm text-white/60" />
          <button onClick={upload} disabled={busy} className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-500 to-cyan-500 flex items-center justify-center gap-2">
            {busy ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />} Upload Card
          </button>
        </div>
      )}

      {tab === 'sets' && (
        <div className="space-y-6">
          <button onClick={exportStats} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold flex items-center gap-2"><Download size={15} /> Export collection stats (CSV)</button>
          {schools.map(s => (
            <div key={s.id} className="rounded-2xl bg-white/5 border border-white/10 p-5">
              <h3 className="font-bold mb-1">{s.name} <span className="text-white/40 text-sm font-normal">({cards.filter(c => c.school_id === s.id).length} cards)</span></h3>
              <div className="flex flex-wrap gap-2 mt-3">
                {cards.filter(c => c.school_id === s.id).map(c => (
                  <span key={c.id} className="px-2.5 py-1 rounded-lg bg-white/5 text-xs">{c.name} · {c.rarity}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
          {users.map(u => (
            <div key={u.id} className="flex items-center gap-4 px-5 py-3 border-b border-white/5 last:border-0 text-sm">
              <span className="font-medium">{u.name || '—'}</span>
              <span className="text-white/50">{u.email}</span>
              <span className="ml-auto px-2 py-0.5 rounded-full bg-white/10 text-xs">{u.role}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'trades' && (
        <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
          {trades.length === 0 ? <div className="p-5 text-white/40 text-sm">No trades yet.</div> : trades.map(t => (
            <div key={t.id} className="flex items-center gap-4 px-5 py-3 border-b border-white/5 last:border-0 text-sm">
              <span className="text-white/50 truncate max-w-[120px]">{t.proposer_id.slice(0, 8)}</span>
              <ArrowLeftRight size={14} className="text-white/30" />
              <span className="text-white/50 truncate max-w-[120px]">{t.recipient_id.slice(0, 8)}</span>
              <span className={`ml-auto px-2 py-0.5 rounded-full text-xs ${t.status === 'accepted' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10'}`}>{t.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Admin;
