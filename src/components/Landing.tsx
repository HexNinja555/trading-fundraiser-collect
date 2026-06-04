import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Shield, Repeat, Trophy, ChevronRight } from 'lucide-react';

const HERO = 'https://d64gsuwffb70l.cloudfront.net/6a21cb72e86c5900277ac90d_1780600383407_ab05a9d0.jpg';
const FLOATS = [
  'https://d64gsuwffb70l.cloudfront.net/6a21cb72e86c5900277ac90d_1780600251831_15b118ad.jpg',
  'https://d64gsuwffb70l.cloudfront.net/6a21cb72e86c5900277ac90d_1780600314210_df78bb78.png',
  'https://d64gsuwffb70l.cloudfront.net/6a21cb72e86c5900277ac90d_1780600260475_459c2bc0.png',
];

const Landing: React.FC<{ onGetStarted: () => void; onLogin: () => void }> = ({ onGetStarted, onLogin }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden">
      <header className="relative z-20 flex items-center justify-between px-5 sm:px-10 py-5">
        <div className="flex items-center gap-2 font-extrabold text-lg">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center"><Trophy size={18} /></div>
          CardVault
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onLogin} className="text-white/80 hover:text-white text-sm font-medium">Log in</button>
          <button onClick={onGetStarted} className="px-4 py-2 rounded-xl bg-white text-slate-900 text-sm font-bold hover:bg-white/90">Get started</button>
        </div>
      </header>

      <section className="relative px-5 sm:px-10 pt-10 pb-20 max-w-7xl mx-auto">
        <div className="absolute inset-0 -z-10">
          <img src={HERO} className="w-full h-full object-cover opacity-30" alt="" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-slate-950/70 to-slate-950" />
        </div>
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium mb-5">
              <Sparkles size={14} className="text-cyan-300" /> Digital Trading Card Fundraiser
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
              className="text-5xl sm:text-6xl font-extrabold leading-[1.05] mb-5">
              Collect. Trade.<br /><span className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">Champion.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="text-white/70 text-lg max-w-md mb-7">
              Support your school by collecting premium digital cards of your athletes. Buy boxes, open animated packs, and trade safely with other families.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="flex flex-wrap gap-3">
              <button onClick={onGetStarted} className="px-6 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 hover:opacity-90 flex items-center gap-2">
                Start collecting <ChevronRight size={18} />
              </button>
              <a href="https://famous.ai/api/crm/6a21cb72e86c5900277ac90d/calendar/public?calendarId=f7ad0cab-287b-4725-995b-dd852273da28&view=booking" target="_blank" rel="noopener noreferrer" className="px-6 py-3 rounded-xl font-bold bg-white/10 hover:bg-white/20 border border-white/10">Book a demo</a>
            </motion.div>
          </div>
          <div className="relative h-80 lg:h-[460px]">
            {FLOATS.map((src, i) => (
              <motion.img key={i} src={src} alt=""
                initial={{ opacity: 0, y: 40, rotate: 0 }}
                animate={{ opacity: 1, y: [0, -14, 0], rotate: [-6, 6, -6][i] }}
                transition={{ y: { repeat: Infinity, duration: 4 + i, ease: 'easeInOut' }, opacity: { delay: 0.2 + i * 0.1 } }}
                className="absolute w-40 sm:w-52 rounded-2xl shadow-2xl ring-2 ring-white/10"
                style={{ left: `${i * 22 + 8}%`, top: `${i * 12 + 5}%`, zIndex: 10 - i }} />
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-10 py-16 max-w-7xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-5">
          {[
            { icon: <Sparkles />, t: 'Cinematic pack opening', d: 'Tap to rip packs with satisfying animations and rarity reveals from Common to 1-of-1.' },
            { icon: <Repeat />, t: 'Safe atomic trading', d: 'Card-for-card swaps locked server-side so no card is ever lost or double-traded.' },
            { icon: <Shield />, t: 'Family-safe & private', d: 'Adult-managed accounts, secure ownership, and privacy-first data handling for minors.' },
          ].map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center mb-4">{f.icon}</div>
              <h3 className="font-bold text-lg mb-1">{f.t}</h3>
              <p className="text-white/60 text-sm">{f.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="px-5 sm:px-10 py-10 border-t border-white/10 text-white/40 text-sm flex flex-col sm:flex-row justify-between gap-4 max-w-7xl mx-auto">
        <div>© {new Date().getFullYear()} CardVault · A school fundraising platform.</div>
        <div className="flex gap-5">
          <span className="hover:text-white cursor-pointer">Privacy</span>
          <span className="hover:text-white cursor-pointer">Terms</span>
          <span className="hover:text-white cursor-pointer">GDPR</span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
