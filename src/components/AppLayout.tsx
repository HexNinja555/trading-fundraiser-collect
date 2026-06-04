import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Landing from './Landing';
import AuthModal from './AuthModal';
import AppShell from './AppShell';
import { Loader2 } from 'lucide-react';

const AppLayout: React.FC = () => {
  const { user, loading } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [mode, setMode] = useState<'login' | 'signup'>('signup');

  if (loading) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><Loader2 className="animate-spin text-cyan-400" size={36} /></div>;
  }

  if (!user) {
    return (
      <>
        <Landing
          onGetStarted={() => { setMode('signup'); setAuthOpen(true); }}
          onLogin={() => { setMode('login'); setAuthOpen(true); }}
        />
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} initialMode={mode} />
      </>
    );
  }

  return <AppShell />;
};

export default AppLayout;
