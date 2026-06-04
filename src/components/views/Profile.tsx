import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Order } from '@/lib/types';
import { Shield, Save, Loader2 } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [orders, setOrders] = useState<Order[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { setName(profile?.name || ''); }, [profile]);
  useEffect(() => {
    supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).then(({ data }) => setOrders((data as Order[]) || []));
  }, []);

  const save = async () => {
    setSaving(true);
    await supabase.from('profiles').update({ name }).eq('id', user.id);
    await refreshProfile();
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-extrabold mb-6">Profile</h1>
      <div className="rounded-2xl bg-white/5 border border-white/10 p-6 mb-6">
        <label className="text-sm text-white/50">Full name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className="w-full mt-1 mb-4 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 outline-none focus:border-cyan-400/50" />
        <label className="text-sm text-white/50">Email</label>
        <input value={profile?.email || ''} disabled className="w-full mt-1 mb-4 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/50" />
        <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-xl font-bold bg-gradient-to-r from-indigo-500 to-cyan-500 flex items-center gap-2">
          {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} {saved ? 'Saved!' : 'Save changes'}
        </button>
      </div>

      <div className="rounded-2xl bg-white/5 border border-white/10 p-6 mb-6">
        <h3 className="font-bold mb-3">Order History</h3>
        {orders.length === 0 ? <p className="text-white/40 text-sm">No orders yet.</p> : (
          <div className="space-y-2">
            {orders.map(o => (
              <div key={o.id} className="flex items-center justify-between text-sm py-2 border-b border-white/5 last:border-0">
                <span>{o.box_purchased}</span>
                <span className="text-white/50">${(o.amount / 100).toFixed(2)}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs">{o.transaction_status}</span>
                <span className="text-white/30 text-xs">{new Date(o.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-white/5 border border-white/10 p-6 flex items-start gap-3">
        <Shield className="text-cyan-400 shrink-0" />
        <div className="text-sm text-white/60">
          <strong className="text-white">Privacy & Safety.</strong> This is an adult-managed account. Athlete and family data is stored securely with role-based access. Card ownership is verified server-side, and all trades are validated atomically. GDPR/CCPA data requests are honored — contact your school administrator.
        </div>
      </div>
    </div>
  );
};

export default Profile;
