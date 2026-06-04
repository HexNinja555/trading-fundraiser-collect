import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Card, UserCard, Rarity } from '@/lib/types';
import { RARITY_META } from '@/lib/types';
import CardTile from '@/components/cards/CardTile';
import { Loader2 } from 'lucide-react';

const RARITIES: (Rarity | 'all')[] = ['all', 'common', 'rare', 'epic', 'legendary', '1-of-1'];

const Collection: React.FC = () => {
  const { user } = useAuth();
  const [owned, setOwned] = useState<UserCard[]>([]);
  const [allCards, setAllCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Rarity | 'all'>('all');

  useEffect(() => {
    (async () => {
      const [uc, ac] = await Promise.all([
        supabase.from('user_cards').select('*, cards(*)').eq('user_id', user.id),
        supabase.from('cards').select('*'),
      ]);
      setOwned((uc.data as UserCard[]) || []);
      setAllCards((ac.data as Card[]) || []);
      setLoading(false);
    })();
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, { card: Card; count: number; locked: boolean }>();
    owned.forEach((uc) => {
      if (!uc.cards) return;
      const e = map.get(uc.card_id);
      if (e) { e.count++; if (uc.locked_for_trade) e.locked = true; }
      else map.set(uc.card_id, { card: uc.cards, count: 1, locked: uc.locked_for_trade });
    });
    let arr = [...map.values()];
    if (filter !== 'all') arr = arr.filter(e => e.card.rarity === filter);
    return arr.sort((a, b) => (RARITY_META[b.card.rarity]?.order || 0) - (RARITY_META[a.card.rarity]?.order || 0));
  }, [owned, filter]);

  const uniqueOwned = new Set(owned.map(o => o.card_id)).size;
  const pct = allCards.length ? Math.round((uniqueOwned / allCards.length) * 100) : 0;

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-cyan-400" size={32} /></div>;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold">My Collection</h1>
          <p className="text-white/50">{owned.length} cards · {uniqueOwned} unique</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16">
            <svg className="w-16 h-16 -rotate-90"><circle cx="32" cy="32" r="28" stroke="#1e293b" strokeWidth="6" fill="none" /><circle cx="32" cy="32" r="28" stroke="url(#g)" strokeWidth="6" fill="none" strokeDasharray={2 * Math.PI * 28} strokeDashoffset={2 * Math.PI * 28 * (1 - pct / 100)} strokeLinecap="round" /><defs><linearGradient id="g"><stop offset="0%" stopColor="#6366f1" /><stop offset="100%" stopColor="#06b6d4" /></linearGradient></defs></svg>
            <div className="absolute inset-0 flex items-center justify-center text-sm font-bold">{pct}%</div>
          </div>
          <div className="text-sm text-white/60">Set<br />complete</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {RARITIES.map(r => (
          <button key={r} onClick={() => setFilter(r)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize ${filter === r ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}>
            {r === 'all' ? 'All' : RARITY_META[r as Rarity].label}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <div className="text-center py-16 rounded-3xl bg-white/5 border border-white/10 text-white/60">No cards here yet — open a pack to start collecting!</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {grouped.map((e, i) => <CardTile key={e.card.id} card={e.card} count={e.count} locked={e.locked} index={i} />)}
        </div>
      )}
    </div>
  );
};

export default Collection;
