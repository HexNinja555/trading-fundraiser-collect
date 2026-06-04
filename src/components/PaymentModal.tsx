import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { supabase } from '@/lib/supabase';
import { X, Loader2, Check, Lock, CreditCard } from 'lucide-react';

const STRIPE_ACCOUNT_ID = 'acct_1TegWtH3wQyYnWeT';
const stripePromise = loadStripe(
  'pk_live_51OJhJBHdGQpsHqInIzu7c6PzGPSH0yImD4xfpofvxvFZs0VFhPRXZCyEgYkkhOtBOXFWvssYASs851mflwQvjnrl00T6DbUwWZ',
  { stripeAccount: STRIPE_ACCOUNT_ID }
);

export interface PaymentIntentInfo {
  clientSecret: string;
  paymentIntentId: string;
  amount: number;
  label: string;
}

const PayForm: React.FC<{ info: PaymentIntentInfo; onSuccess: () => void; onCancel: () => void }> = ({ info, onSuccess, onCancel }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [granted, setGranted] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true); setError(null);

    const { error: payErr, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (payErr) { setError(payErr.message || 'Payment failed'); setLoading(false); return; }

    if (paymentIntent && paymentIntent.status === 'succeeded') {
      // grant the box server-side only after the payment actually succeeded
      const { data, error: confirmErr } = await supabase.functions.invoke('create-order', {
        body: { action: 'confirm', paymentIntentId: info.paymentIntentId },
      });
      if (confirmErr || data?.error) {
        setError(data?.error || confirmErr?.message || 'Could not grant your box');
        setLoading(false);
        return;
      }
      setGranted(true);
      setTimeout(() => onSuccess(), 1100);
    } else {
      setError(`Payment status: ${paymentIntent?.status || 'unknown'}`);
      setLoading(false);
    }
  };

  if (granted) {
    return (
      <div className="py-10 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-16 h-16 mx-auto rounded-full bg-emerald-500 flex items-center justify-center mb-4">
          <Check size={32} />
        </motion.div>
        <div className="font-bold text-lg">Payment successful!</div>
        <div className="text-white/50 text-sm">Your {info.label} is ready to open.</div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="rounded-xl bg-white/5 border border-white/10 p-4">
        <PaymentElement options={{ layout: 'tabs' }} />
      </div>
      {error && <div className="text-amber-300 text-sm">{error}</div>}
      <div className="flex items-center gap-2 text-xs text-white/40">
        <Lock size={13} /> Test mode · use card 4242 4242 4242 4242, any future date & CVC.
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="flex-1 py-3 rounded-xl font-semibold bg-white/10 hover:bg-white/15">Cancel</button>
        <button type="submit" disabled={!stripe || loading} className="flex-1 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2">
          {loading ? <Loader2 className="animate-spin" size={18} /> : <CreditCard size={18} />}
          Pay ${(info.amount / 100).toFixed(2)}
        </button>
      </div>
    </form>
  );
};

const PaymentModal: React.FC<{ info: PaymentIntentInfo | null; onClose: () => void; onSuccess: () => void }> = ({ info, onClose, onSuccess }) => {
  return (
    <AnimatePresence>
      {info && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }}
            className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-white/10 p-7 shadow-2xl text-white">
            <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white"><X size={20} /></button>
            <h2 className="text-2xl font-extrabold mb-1">Checkout</h2>
            <p className="text-white/50 text-sm mb-5">{info.label} · ${(info.amount / 100).toFixed(2)}</p>
            <Elements stripe={stripePromise} options={{ clientSecret: info.clientSecret, appearance: { theme: 'night', variables: { colorPrimary: '#06b6d4' } } }}>
              <PayForm info={info} onSuccess={onSuccess} onCancel={onClose} />
            </Elements>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PaymentModal;
