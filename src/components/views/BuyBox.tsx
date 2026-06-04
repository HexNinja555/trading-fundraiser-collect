import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { Check, Loader2, Package } from 'lucide-react';
import PaymentModal, { type PaymentIntentInfo } from '@/components/PaymentModal';

const PACK = 'https://d64gsuwffb70l.cloudfront.net/6a21cb72e86c5900277ac90d_1780600362954_8941b3b5.jpg';

const BOXES = [
  { id: 'starter', name: 'Starter Box', price: '$9.99', cards: 3, perks: ['3 random cards', 'Guaranteed Common+', 'Support your school'] },
  { id: 'premium', name: 'Premium Box', price: '$24.99', cards: 5, popular: true, perks: ['5 random cards', 'Higher rare odds', 'Bonus glow effects'] },
  { id: 'elite', name: 'Elite Box', price: '$49.99', cards: 8, perks: ['8 random cards', 'Best Legendary odds', 'Chance at 1-of-1'] },
];

const BuyBox: React.FC<{ onPurchased: () => void }> = ({ onPurchased }) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [intent, setIntent] = useState<PaymentIntentInfo | null>(null);

  const startCheckout = async (boxType: string) => {
    setLoading(boxType); setDone(null); setError(null);
    const { data, error: err } = await supabase.functions.invoke('create-order', {
      body: { action: 'create-intent', boxType },
    });
    setLoading(null);
    if (err || data?.error || !data?.clientSecret) {
      setError(data?.error || err?.message || 'Could not start checkout');
      return;
    }
    setIntent({
      clientSecret: data.clientSecret,
      paymentIntentId: data.paymentIntentId,
      amount: data.amount,
      label: data.label,
    });
  };

  const handleSuccess = () => {
    const label = intent?.label || '';
    setIntent(null);
    setDone(label);
    onPurchased();
    setTimeout(() => setDone(null), 3000);
  };

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-3xl font-extrabold">Buy a Box</h1>
        <p className="text-white/50">Secure FamousPay test checkout · cards are granted only after payment succeeds.</p>
      </div>
      {error && <div className="mb-5 text-amber-300 text-sm">{error}</div>}
      {done && <div className="mb-5 text-emerald-300 text-sm flex items-center gap-2"><Check size={16} /> {done} purchased — head to Open Pack!</div>}
      <div className="grid md:grid-cols-3 gap-6">
        {BOXES.map((b, i) => (
          <motion.div key={b.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className={`relative rounded-3xl p-6 border ${b.popular ? 'border-cyan-400/60 bg-gradient-to-b from-cyan-500/10 to-transparent' : 'border-white/10 bg-white/5'}`}>
            {b.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-indigo-500 to-cyan-500">MOST POPULAR</div>}
            <div className="relative h-44 mb-4 flex items-center justify-center">
              <motion.img src={PACK} animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 + i }} className="h-full rounded-2xl shadow-2xl shadow-cyan-500/20" />
            </div>
            <h3 className="text-xl font-bold">{b.name}</h3>
            <div className="text-3xl font-extrabold my-1">{b.price}</div>
            <ul className="space-y-1.5 my-4 text-sm text-white/70">
              {b.perks.map(p => <li key={p} className="flex items-center gap-2"><Check size={15} className="text-cyan-400" />{p}</li>)}
            </ul>
            <button onClick={() => startCheckout(b.id)} disabled={!!loading}
              className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-60">
              {loading === b.id ? <Loader2 className="animate-spin" size={18} /> : <Package size={18} />}
              Buy {b.name}
            </button>
          </motion.div>
        ))}
      </div>

      <PaymentModal info={intent} onClose={() => setIntent(null)} onSuccess={handleSuccess} />
    </div>
  );
};

export default BuyBox;
