import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Card, Order } from '@/lib/types';
import { RARITY_META } from '@/lib/types';
import { Sparkles, Loader2, ChevronRight } from 'lucide-react';

const PACK = 'https://d64gsuwffb70l.cloudfront.net/6a21cb72e86c5900277ac90d_1780600362954_8941b3b5.jpg';

const PackOpening: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState<'select' | 'pack' | 'reveal'>('select');
  const [revealed, setRevealed] = useState<Card[]>([]);
  const [idx, setIdx] = useState(0);
  const [opening, setOpening] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('orders').select('*').eq('user_id', user.id).eq('opened', false).order('created_at', { ascending: false });
    setOrders((data as Order[]) || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const open = async (order: Order) => {
    setStage('pack'); setOpening(true);
    const count = order.box_purchased.includes('Elite') ? 8 : order.box_purchased.includes('Premium') ? 5 : 3;
    const { data } = await supabase.rpc('open_pack', { p_user: user.id, p_order: order.id, p_count: count });
    if (data?.error) { alert(data.error); setStage('select'); setOpening(false); load(); return; }
    const ids: string[] = data.card_ids || [];
    const { data: cards } = await supabase.from('cards').select('*').in('id', ids);
    // preserve duplicates order
    const ordered = ids.map(id => (cards as Card[]).find(c => c.id === id)!).filter(Boolean);
    setRevealed(ordered); setIdx(0);
    setTimeout(() => { setStage('reveal'); setOpening(false); }, 1600);
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-cyan-400" size={32} /></div>;

  if (stage === 'select') {
    return (
      <div>
        <h1 className="text-3xl font-extrabold mb-1">Open a Pack</h1>
        <p className="text-white/50 mb-7">You have {orders.length} unopened {orders.length === 1 ? 'box' : 'boxes'}.</p>
        {orders.length === 0 ? (
          <div className="text-center py-16 rounded-3xl bg-white/5 border border-white/10">
            <Sparkles className="mx-auto text-white/30 mb-3" size={40} />
            <p className="text-white/60">No unopened boxes. Head to Buy a Box to grab one!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {orders.map((o) => (
              <motion.button key={o.id} whileHover={{ y: -6 }} onClick={() => open(o)}
                className="rounded-3xl p-6 bg-white/5 border border-white/10 hover:border-cyan-400/50 text-center">
                <motion.img src={PACK} animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="h-40 mx-auto rounded-2xl mb-4 shadow-xl shadow-cyan-500/20" />
                <div className="font-bold">{o.box_purchased}</div>
                <div className="text-cyan-400 text-sm font-semibold mt-1">Tap to open</div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (stage === 'pack' || opening) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <motion.div className="relative" animate={{ rotate: [0, -3, 3, -3, 0], scale: [1, 1.05, 1.1, 1.05, 1.2] }} transition={{ duration: 1.4 }}>
          <img src={PACK} className="h-72 rounded-3xl shadow-2xl shadow-fuchsia-500/40" />
          <motion.div className="absolute inset-0 rounded-3xl bg-white" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 0.9] }} transition={{ duration: 1.4 }} />
        </motion.div>
        <p className="mt-6 text-white/60 font-medium animate-pulse">Ripping the pack…</p>
      </div>
    );
  }

  // reveal
  const card = revealed[idx];
  const meta = RARITY_META[card.rarity] || RARITY_META.common;
  const next = () => {
    if (idx < revealed.length - 1) setIdx(idx + 1);
    else { onDone(); }
  };
  return (
    <div className="flex flex-col items-center justify-center py-10">
      <div className="text-white/50 text-sm mb-4">Card {idx + 1} of {revealed.length}</div>
      <AnimatePresence mode="wait">
        <motion.div key={idx}
          initial={{ rotateY: 180, opacity: 0, scale: 0.8 }}
          animate={{ rotateY: 0, opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.6 }}
          className={`relative w-64 rounded-3xl overflow-hidden ring-4 ${meta.ring} shadow-2xl ${meta.glow}`}>
          <div className={`absolute inset-0 bg-gradient-to-br ${meta.gradient} opacity-30`} />
          <img src={card.image_url || ''} className="w-full aspect-[2/3] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold uppercase text-white bg-gradient-to-r ${meta.gradient}`}>{meta.label}</div>
          <div className="absolute bottom-4 left-4">
            <div className="text-white font-extrabold text-lg">{card.name}</div>
            <div className="text-white/70 text-sm">{card.position} · {card.sport}</div>
          </div>
        </motion.div>
      </AnimatePresence>
      {(card.rarity === 'legendary' || card.rarity === '1-of-1' || card.rarity === 'epic') && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-2 text-amber-300 font-bold">
          <Sparkles size={18} /> {meta.label} pull! Nice!
        </motion.div>
      )}
      <button onClick={next} className="mt-7 px-6 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 hover:opacity-90 flex items-center gap-2">
        {idx < revealed.length - 1 ? 'Next card' : 'Add to collection'} <ChevronRight size={18} />
      </button>
    </div>
  );
};

export default PackOpening;
