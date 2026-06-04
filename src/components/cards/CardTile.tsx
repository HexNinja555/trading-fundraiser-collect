import React from 'react';
import { motion } from 'framer-motion';
import { RARITY_META, type Card } from '@/lib/types';
import { Lock } from 'lucide-react';

interface Props {
  card: Card;
  locked?: boolean;
  count?: number;
  onClick?: () => void;
  selected?: boolean;
  index?: number;
}

const CardTile: React.FC<Props> = ({ card, locked, count, onClick, selected, index = 0 }) => {
  const meta = RARITY_META[card.rarity] || RARITY_META.common;
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.4) }}
      whileHover={{ y: -6, scale: 1.03 }}
      className={`group relative w-full text-left rounded-2xl overflow-hidden bg-slate-900 ring-2 ${selected ? 'ring-cyan-400' : meta.ring} shadow-xl ${meta.glow} transition-all`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${meta.gradient} opacity-20 group-hover:opacity-30 transition-opacity`} />
      <div className="aspect-[2/3] relative overflow-hidden">
        {card.image_url ? (
          <img src={card.image_url} alt={card.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-slate-800" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white bg-gradient-to-r ${meta.gradient} shadow`}>
          {meta.label}
        </div>
        {count && count > 1 && (
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/70 text-white">x{count}</div>
        )}
        {locked && (
          <div className="absolute top-2 right-2 p-1 rounded-full bg-black/70 text-amber-300"><Lock size={12} /></div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <div className="text-white font-bold leading-tight text-sm">{card.name}</div>
          <div className="text-white/70 text-[11px]">{card.position} · {card.sport}</div>
        </div>
      </div>
    </motion.button>
  );
};

export default CardTile;
