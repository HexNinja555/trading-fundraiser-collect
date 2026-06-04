import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type Mode = 'login' | 'signup' | 'reset';

const AuthModal: React.FC<{ open: boolean; onClose: () => void; initialMode?: Mode }> = ({ open, onClose, initialMode = 'login' }) => {
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adult, setAdult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  React.useEffect(() => { setMode(initialMode); setMsg(null); }, [initialMode, open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (mode === 'signup' && !adult) { setMsg('You must confirm you are a parent/adult (18+).'); return; }
    setLoading(true);
    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password);
        if (error) setMsg(error); else onClose();
      } else if (mode === 'signup') {
        const { error } = await signUp(email, password, name);
        if (error) setMsg(error);
        else {
          // also add to CRM
          fetch('https://famous.ai/api/crm/6a21cb72e86c5900277ac90d/subscribe', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, name, source: 'signup', tags: ['parent-account'] })
          }).catch(() => {});
          const { error: e2 } = await signIn(email, password);
          if (e2) setMsg('Account created! Please verify your email, then log in.'); else onClose();
        }
      } else {
        const { error } = await resetPassword(email);
        setMsg(error || 'Password reset link sent (check your inbox).');
      }
    } finally { setLoading(false); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }}
            className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-white/10 p-7 shadow-2xl">
            <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white"><X size={20} /></button>
            <h2 className="text-2xl font-extrabold text-white mb-1">
              {mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create your account' : 'Reset password'}
            </h2>
            <p className="text-white/50 text-sm mb-5">
              {mode === 'signup' ? 'Parent / adult account · safe for families' : 'Collect. Trade. Champion.'}
            </p>
            <form onSubmit={submit} className="space-y-3">
              {mode === 'signup' && (
                <Field icon={<User size={16} />}><input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="bg-transparent outline-none text-white w-full placeholder:text-white/40" /></Field>
              )}
              <Field icon={<Mail size={16} />}><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="bg-transparent outline-none text-white w-full placeholder:text-white/40" /></Field>
              {mode !== 'reset' && (
                <Field icon={<Lock size={16} />}><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" minLength={6} className="bg-transparent outline-none text-white w-full placeholder:text-white/40" /></Field>
              )}
              {mode === 'signup' && (
                <label className="flex items-start gap-2 text-xs text-white/60 cursor-pointer">
                  <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="mt-0.5" />
                  I confirm I am a parent or adult (18+) creating this account on behalf of my family.
                </label>
              )}
              {msg && <div className="text-amber-300 text-sm">{msg}</div>}
              <button disabled={loading} className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 hover:opacity-90 transition flex items-center justify-center gap-2">
                {loading && <Loader2 className="animate-spin" size={18} />}
                {mode === 'login' ? 'Log in' : mode === 'signup' ? 'Sign up' : 'Send reset link'}
              </button>
            </form>
            <div className="mt-4 text-center text-sm text-white/50 space-x-3">
              {mode !== 'login' && <button onClick={() => setMode('login')} className="hover:text-white">Log in</button>}
              {mode !== 'signup' && <button onClick={() => setMode('signup')} className="hover:text-white">Sign up</button>}
              {mode !== 'reset' && <button onClick={() => setMode('reset')} className="hover:text-white">Forgot?</button>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Field: React.FC<{ icon: React.ReactNode; children: React.ReactNode }> = ({ icon, children }) => (
  <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 focus-within:border-cyan-400/50">
    <span className="text-white/40">{icon}</span>{children}
  </div>
);

export default AuthModal;
