import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { LayoutDashboard, Package, Sparkles, Layers, ArrowLeftRight, User, Shield, LogOut, Menu, X, Trophy } from 'lucide-react';
import Dashboard from './views/Dashboard';
import BuyBox from './views/BuyBox';
import PackOpening from './views/PackOpening';
import Collection from './views/Collection';
import TradeCenter from './views/TradeCenter';
import Profile from './views/Profile';
import Admin from './views/Admin';

const AppShell: React.FC = () => {
  const { profile, signOut } = useAuth();
  const [view, setView] = useState('dashboard');
  const [open, setOpen] = useState(false);

  const nav = [
    { k: 'dashboard', l: 'Dashboard', i: <LayoutDashboard size={18} /> },
    { k: 'buy', l: 'Buy a Box', i: <Package size={18} /> },
    { k: 'open', l: 'Open Pack', i: <Sparkles size={18} /> },
    { k: 'collection', l: 'Collection', i: <Layers size={18} /> },
    { k: 'trade', l: 'Trade Center', i: <ArrowLeftRight size={18} /> },
    { k: 'profile', l: 'Profile', i: <User size={18} /> },
  ];
  if (profile?.role === 'admin') nav.push({ k: 'admin', l: 'Admin', i: <Shield size={18} /> });

  const go = (v: string) => { setView(v); setOpen(false); };

  const render = () => {
    switch (view) {
      case 'dashboard': return <Dashboard go={go} />;
      case 'buy': return <BuyBox onPurchased={() => {}} />;
      case 'open': return <PackOpening onDone={() => go('collection')} />;
      case 'collection': return <Collection />;
      case 'trade': return <TradeCenter />;
      case 'profile': return <Profile />;
      case 'admin': return <Admin />;
      default: return <Dashboard go={go} />;
    }
  };

  const SidebarInner = (
    <>
      <div className="flex items-center gap-2 font-extrabold text-lg px-2 mb-8">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center"><Trophy size={18} /></div>
        CardVault
      </div>
      <nav className="space-y-1 flex-1">
        {nav.map(n => (
          <button key={n.k} onClick={() => go(n.k)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${view === n.k ? 'bg-gradient-to-r from-indigo-500/30 to-cyan-500/20 text-white ring-1 ring-cyan-400/30' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
            {n.i}{n.l}
          </button>
        ))}
      </nav>
      <button onClick={signOut} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/60 hover:text-white hover:bg-white/5">
        <LogOut size={18} /> Sign out
      </button>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col p-4 bg-slate-900/60 border-r border-white/10 backdrop-blur">
        {SidebarInner}
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-slate-900/80 backdrop-blur border-b border-white/10">
        <div className="flex items-center gap-2 font-extrabold"><div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center"><Trophy size={16} /></div>CardVault</div>
        <button onClick={() => setOpen(true)}><Menu /></button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div className="lg:hidden fixed inset-0 z-40 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.aside onClick={e => e.stopPropagation()} initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              className="absolute inset-y-0 left-0 w-64 flex flex-col p-4 bg-slate-900 border-r border-white/10">
              <button onClick={() => setOpen(false)} className="self-end text-white/50 mb-2"><X /></button>
              {SidebarInner}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="lg:ml-60 p-5 sm:p-8 max-w-6xl">
        <AnimatePresence mode="wait">
          <motion.div key={view} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            {render()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AppShell;
