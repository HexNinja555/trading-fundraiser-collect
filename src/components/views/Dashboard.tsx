import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Package, Layers, ArrowLeftRight, Sparkles, ChevronRight } from 'lucide-react';

const Dashboard: React.FC<{ go: (v: string) => void }> = ({ go }) => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({ cards: 0, unopened: 0, pending: 0, unique: 0 });

  useEffect(() => {
    (async () => {
      const [uc, ord, tr] = await Promise.all([
        supabase.from('user_cards').select('card_id').eq('user_id', user.id),
        supabase.from('orders').select('id').eq('user_id', user.id).eq('opened', false),
        supabase.from('trades').select('id').eq('status', 'pending').eq('recipient_id', user.id),
      ]);
      const cards = uc.data || [];
      setStats({ cards: cards.length, unopened: (ord.data || []).length, pending: (tr.data || []).length, unique: new Set(cards.map((c: any) => c.card_id)).size });
    })();
  }, []);

  const tiles = [
    { k: 'cards', label: 'Cards Owned', v: stats.cards, icon: <Layers />, g: 'from-indigo-500 to-blue-500' },
    { k: 'unique', label: 'Unique Cards', v: stats.unique, icon: <Sparkles />, g: 'from-fuchsia-500 to-purple-500' },
    { k: 'unopened', label: 'Unopened Boxes', v: stats.unopened, icon: <Package />, g: 'from-amber-500 to-orange-500' },
    { k: 'pending', label: 'Trades to Review', v: stats.pending, icon: <ArrowLeftRight />, g: 'from-cyan-500 to-teal-500' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-extrabold mb-1">Hi {profile?.name || 'collector'} 👋</h1>
      <p className="text-white/50 mb-7">Here's your collection at a glance.</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {tiles.map((t, i) => (
          <motion.div key={t.k} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className="rounded-2xl p-5 bg-white/5 border border-white/10">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${t.g} flex items-center justify-center mb-3`}>{t.icon}</div>
            <div className="text-3xl font-extrabold">{t.v}</div>
            <div className="text-white/50 text-sm">{t.label}</div>
          </motion.div>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { t: 'Buy a Box', d: 'Support your school & grab new packs.', v: 'buy', g: 'from-indigo-500 to-purple-500' },
          { t: 'Open Packs', d: `${stats.unopened} waiting to be ripped.`, v: 'open', g: 'from-amber-500 to-orange-500' },
          { t: 'Trade Center', d: 'Swap cards safely with families.', v: 'trade', g: 'from-cyan-500 to-teal-500' },
        ].map(c => (
          <button key={c.v} onClick={() => go(c.v)} className="text-left rounded-2xl p-6 bg-white/5 border border-white/10 hover:border-cyan-400/40 transition group">
            <div className={`inline-block px-2 py-1 rounded-lg text-xs font-bold bg-gradient-to-r ${c.g} mb-3`}>GO</div>
            <h3 className="font-bold text-lg flex items-center gap-1 group-hover:gap-2 transition-all">{c.t} <ChevronRight size={18} /></h3>
            <p className="text-white/50 text-sm">{c.d}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
