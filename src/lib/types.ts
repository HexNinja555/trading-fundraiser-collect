export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | '1-of-1';

export interface School {
  id: string;
  name: string;
  mascot: string | null;
}

export interface Card {
  id: string;
  school_id: string;
  name: string;
  position: string | null;
  sport: string | null;
  image_url: string | null;
  rarity: Rarity;
}

export interface UserCard {
  id: string;
  user_id: string;
  card_id: string;
  acquired_at: string;
  locked_for_trade: boolean;
  cards?: Card;
}

export interface Order {
  id: string;
  user_id: string;
  box_purchased: string;
  amount: number;
  transaction_status: string;
  opened: boolean;
  created_at: string;
}

export interface Trade {
  id: string;
  proposer_id: string;
  recipient_id: string;
  proposer_card_id: string;
  recipient_card_id: string;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
}

export const RARITY_META: Record<Rarity, { label: string; gradient: string; glow: string; ring: string; order: number }> = {
  common: { label: 'Common', gradient: 'from-slate-400 to-slate-600', glow: 'shadow-slate-400/30', ring: 'ring-slate-300', order: 1 },
  rare: { label: 'Rare', gradient: 'from-cyan-400 to-blue-600', glow: 'shadow-cyan-400/50', ring: 'ring-cyan-300', order: 2 },
  epic: { label: 'Epic', gradient: 'from-fuchsia-500 to-purple-700', glow: 'shadow-fuchsia-500/60', ring: 'ring-fuchsia-400', order: 3 },
  legendary: { label: 'Legendary', gradient: 'from-amber-400 to-orange-600', glow: 'shadow-amber-400/70', ring: 'ring-amber-300', order: 4 },
  '1-of-1': { label: '1-of-1', gradient: 'from-pink-500 via-yellow-400 to-cyan-400', glow: 'shadow-pink-400/80', ring: 'ring-pink-300', order: 5 },
};
