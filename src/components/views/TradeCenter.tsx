import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { UserCard, Trade, Card } from '@/lib/types';
import { RARITY_META } from '@/lib/types';
import CardTile from '@/components/cards/CardTile';
import { Loader2, ArrowLeftRight, Check, X } from 'lucide-react';

const TradeCenter: React.FC = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<'propose' | 'incoming' | 'history'>('propose');
  const [myCards, setMyCards] = useState<UserCard[]>([]);
  const [otherCards, setOtherCards] = useState<UserCard[]>([]);
  const [profiles, setProfiles] = useState<Record<string, string>>({});
  const [cardMap, setCardMap] = useState<Record<string, Card>>({});
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [myPick, setMyPick] = useState<string | null>(null);
  const [theirPick, setTheirPick] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const [mine, others, tr, profs, cards] = await Promise.all([
      supabase.from('user_cards').select('*, cards(*)').eq('user_id', user.id).eq('locked_for_trade', false),
      supabase.from('user_cards').select('*, cards(*)').neq('user_id', user.id).eq('locked_for_trade', false),
      supabase.from('trades').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, name, email'),
      supabase.from('cards').select('*'),
    ]);
    setMyCards((mine.data as UserCard[]) || []);
    setOtherCards((others.data as UserCard[]) || []);
    setTrades((tr.data as Trade[]) || []);
    const pm: Record<string, string> = {};
    (profs.data || []).forEach((p: any) => pm[p.id] = p.name || p.email || 'Player');
    setProfiles(pm);
    const cm: Record<string, Card> = {};
    (cards.data || []).forEach((c: any) => cm[c.id] = c);
    setCardMap(cm);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const ucCardMap = useMemo(() => {
    const m: Record<string, Card> = {};
    [...myCards, ...otherCards].forEach(uc => { if (uc.cards) m[uc.id] = uc.cards; });
    return m;
  }, [myCards, otherCards]);

  const propose = async () => {
    if (!myPick || !theirPick) return;
    const recipient = otherCards.find(c => c.id === theirPick)!.user_id;
    setBusy(true); setMsg(null);
    const { data } = await supabase.rpc('propose_trade', { p_proposer: user.id, p_recipient: recipient, p_pcard: myPick, p_rcard: theirPick });
    setBusy(false);
    if (data?.error) { setMsg(data.error); return; }
    setMsg('Trade proposed!'); setMyPick(null); setTheirPick(null);
    load(); setTimeout(() => setTab('incoming'), 800);
  };

  const accept = async (id: string) => {
    setBusy(true);
    const { data } = await supabase.rpc('execute_trade', { p_trade_id: id, p_actor: user.id });
    setBusy(false);
    if (data?.error) alert(data.error);
    load();
  };
  const resolve = async (id: string, status: string) => {
    setBusy(true);
    await supabase.rpc('resolve_trade', { p_trade_id: id, p_actor: user.id, p_status: status });
    setBusy(false); load();
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-cyan-400" size={32} /></div>;

  const incoming = trades.filter(t => t.status === 'pending' && t.recipient_id === user.id);
  const outgoing = trades.filter(t => t.status === 'pending' && t.proposer_id === user.id);
  const history = trades.filter(t => t.status !== 'pending');

  const cardName = (ucId: string) => cardMap[ucId]?.name || ucCardMap[ucId]?.name || 'Card';

  return (
    <div>
      <h1 className="text-3xl font-extrabold mb-1">Trade Center</h1>
      <p className="text-white/50 mb-6">Card-for-card swaps. Cards lock server-side until trades resolve — safe & atomic.</p>
      <div className="flex gap-2 mb-6">
        {(['propose', 'incoming', 'history'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize ${tab === t ? 'bg-gradient-to-r from-indigo-500 to-cyan-500' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}>
            {t}{t === 'incoming' && incoming.length ? ` (${incoming.length})` : ''}
          </button>
        ))}
      </div>

      {tab === 'propose' && (
        <div className="space-y-8">
          {msg && <div className="text-cyan-300 font-medium">{msg}</div>}
          <div>
            <h3 className="font-bold mb-3">1. Pick your card to give</h3>
            {myCards.length === 0 ? <p className="text-white/40 text-sm">No tradable cards yet.</p> : (
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-3">
                {myCards.map((uc, i) => uc.cards && <CardTile key={uc.id} card={uc.cards} index={i} selected={myPick === uc.id} onClick={() => setMyPick(uc.id)} />)}
              </div>
            )}
          </div>
          <div>
            <h3 className="font-bold mb-3">2. Pick a card you want</h3>
            {otherCards.length === 0 ? <p className="text-white/40 text-sm">No other players have tradable cards yet.</p> : (
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-3">
                {otherCards.map((uc, i) => uc.cards && (
                  <div key={uc.id}>
                    <CardTile card={uc.cards} index={i} selected={theirPick === uc.id} onClick={() => setTheirPick(uc.id)} />
                    <div className="text-[11px] text-white/40 mt-1 text-center truncate">{profiles[uc.user_id]}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button disabled={!myPick || !theirPick || busy} onClick={propose}
            className="px-6 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 disabled:opacity-50 flex items-center gap-2">
            {busy ? <Loader2 className="animate-spin" size={18} /> : <ArrowLeftRight size={18} />} Propose Trade
          </button>
        </div>
      )}

      {tab === 'incoming' && (
        <div className="space-y-4">
          {incoming.length === 0 && outgoing.length === 0 && <p className="text-white/40">No pending trades.</p>}
          {incoming.map(t => (
            <div key={t.id} className="rounded-2xl bg-white/5 border border-white/10 p-4 flex flex-wrap items-center gap-4">
              <div className="text-sm flex items-center gap-3">
                <span className="text-white/60">{profiles[t.proposer_id]} offers</span>
                <span className="font-bold text-cyan-300">{cardName(t.proposer_card_id)}</span>
                <ArrowLeftRight size={16} className="text-white/40" />
                <span className="font-bold text-amber-300">{cardName(t.recipient_card_id)}</span>
                <span className="text-white/60">(yours)</span>
              </div>
              <div className="flex gap-2 ml-auto">
                <button onClick={() => accept(t.id)} disabled={busy} className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-semibold text-sm flex items-center gap-1"><Check size={15} /> Accept</button>
                <button onClick={() => resolve(t.id, 'declined')} disabled={busy} className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 font-semibold text-sm flex items-center gap-1"><X size={15} /> Decline</button>
              </div>
            </div>
          ))}
          {outgoing.map(t => (
            <div key={t.id} className="rounded-2xl bg-white/5 border border-white/10 p-4 flex flex-wrap items-center gap-4">
              <div className="text-sm flex items-center gap-3">
                <span className="text-white/60">You offer</span>
                <span className="font-bold text-cyan-300">{cardName(t.proposer_card_id)}</span>
                <ArrowLeftRight size={16} className="text-white/40" />
                <span className="font-bold text-amber-300">{cardName(t.recipient_card_id)}</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs">pending</span>
              </div>
              <button onClick={() => resolve(t.id, 'cancelled')} disabled={busy} className="ml-auto px-3 py-1.5 rounded-lg bg-white/10 text-white/70 font-semibold text-sm">Cancel</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-3">
          {history.length === 0 && <p className="text-white/40">No trade history yet.</p>}
          {history.map(t => (
            <div key={t.id} className="rounded-xl bg-white/5 border border-white/10 p-3 text-sm flex items-center gap-3">
              <span className="text-white/60">{profiles[t.proposer_id]}</span>
              <ArrowLeftRight size={14} className="text-white/30" />
              <span className="text-white/60">{profiles[t.recipient_id]}</span>
              <span className={`ml-auto px-2 py-0.5 rounded-full text-xs font-semibold ${t.status === 'accepted' ? 'bg-emerald-500/20 text-emerald-300' : t.status === 'declined' ? 'bg-red-500/20 text-red-300' : 'bg-slate-500/20 text-slate-300'}`}>{t.status}</span>
              <span className="text-white/30 text-xs">{new Date(t.updated_at).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TradeCenter;
