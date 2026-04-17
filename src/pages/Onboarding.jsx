import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useFirebaseAuth } from '@/lib/FirebaseAuthContext';
import { setUserProfile } from '@/lib/firebase';
import { Zap, BookOpen, Briefcase, Smartphone, Target, ArrowRight, Plus, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';

const goals = [
  { id: 'study', label: 'Study / Exams', icon: BookOpen, desc: 'Prepare for exams & learn effectively' },
  { id: 'work', label: 'Work / Freelance', icon: Briefcase, desc: 'Deep work & project focus' },
  { id: 'reduce_screen_time', label: 'Reduce Screen Time', icon: Smartphone, desc: 'Break phone & social media addiction' },
];

const commonSites = ['twitter.com', 'instagram.com', 'youtube.com', 'reddit.com', 'tiktok.com', 'facebook.com'];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(null);
  const [dailyTarget, setDailyTarget] = useState(120);
  const [blockedSites, setBlockedSites] = useState([]);
  const [customSite, setCustomSite] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useFirebaseAuth();

  const handleComplete = async () => {
    if (!user) return;
    setLoading(true);
    await setUserProfile(user.uid, {
      goal,
      daily_focus_target: dailyTarget,
      blocked_sites: blockedSites,
      onboarding_completed: true,
      current_streak: 0,
      longest_streak: 0,
      total_xp: 0,
      total_focus_minutes: 0,
      total_sessions: 0,
    });
    navigate('/');
  };

  const addSite = (site) => {
    if (site && !blockedSites.includes(site)) setBlockedSites([...blockedSites, site]);
    setCustomSite('');
  };

  const steps = [
    <motion.div key="welcome" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} className="text-center space-y-8">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 animate-pulse-glow">
        <Zap className="h-10 w-10 text-primary" />
      </div>
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Welcome to NudgeAI</h1>
        <p className="text-muted-foreground mt-3 text-lg">
          Hey {user?.displayName?.split(' ')[0] || 'there'}! Let's set up your productivity profile.
        </p>
      </div>
      <Button size="lg" onClick={() => setStep(1)} className="gap-2 text-base px-8">
        Get Started <ArrowRight className="h-4 w-4" />
      </Button>
    </motion.div>,

    <motion.div key="goal" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold">What's your main goal?</h2>
        <p className="text-muted-foreground mt-2">We'll customize your experience based on this.</p>
      </div>
      <div className="grid gap-4 max-w-md mx-auto">
        {goals.map(({ id, label, icon: Icon, desc }) => (
          <button key={id} onClick={() => setGoal(id)}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${
              goal === id ? 'border-primary bg-primary/10' : 'border-border bg-card/60 hover:border-muted-foreground/30'
            }`}>
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${goal === id ? 'bg-primary/20' : 'bg-secondary'}`}>
              <Icon className={`h-6 w-6 ${goal === id ? 'text-primary' : 'text-muted-foreground'}`} />
            </div>
            <div>
              <p className="font-semibold">{label}</p>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
            {goal === id && <Check className="h-5 w-5 text-primary ml-auto shrink-0" />}
          </button>
        ))}
      </div>
      <div className="flex justify-center">
        <Button size="lg" onClick={() => setStep(2)} disabled={!goal} className="gap-2 px-8">
          Continue <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>,

    <motion.div key="target" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold">Set your daily focus target</h2>
        <p className="text-muted-foreground mt-2">How many minutes per day do you want to focus?</p>
      </div>
      <div className="max-w-md mx-auto space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-primary/10 border-2 border-primary/30">
            <div>
              <span className="text-4xl font-bold font-mono text-primary">{dailyTarget}</span>
              <p className="text-xs text-muted-foreground mt-1">min/day</p>
            </div>
          </div>
        </div>
        <div className="px-4">
          <Slider value={[dailyTarget]} onValueChange={([v]) => setDailyTarget(v)} min={15} max={480} step={15} />
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span>15 min</span><span>8 hrs</span>
          </div>
        </div>
      </div>
      <div className="flex justify-center">
        <Button size="lg" onClick={() => setStep(3)} className="gap-2 px-8">
          Continue <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>,

    <motion.div key="blocklist" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold">Choose distractions to block</h2>
        <p className="text-muted-foreground mt-2">Select sites that distract you during focus sessions.</p>
      </div>
      <div className="max-w-md mx-auto space-y-4">
        <div className="flex flex-wrap gap-2">
          {commonSites.map(site => (
            <button key={site}
              onClick={() => blockedSites.includes(site)
                ? setBlockedSites(blockedSites.filter(s => s !== site))
                : addSite(site)}
              className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                blockedSites.includes(site)
                  ? 'bg-destructive/10 border-destructive/30 text-destructive'
                  : 'border-border bg-secondary hover:border-muted-foreground/30'
              }`}>
              {blockedSites.includes(site) && <X className="h-3 w-3 inline mr-1" />}
              {site}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Input placeholder="Add custom site..." value={customSite}
            onChange={(e) => setCustomSite(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addSite(customSite)} />
          <Button variant="outline" size="icon" onClick={() => addSite(customSite)}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="flex justify-center">
        <Button size="lg" onClick={handleComplete} disabled={loading} className="gap-2 px-8">
          {loading ? 'Setting up...' : 'Start Focusing'}
          <Target className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>,
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10 w-full max-w-2xl">
        <div className="flex justify-center gap-2 mb-12">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i <= step ? 'bg-primary w-8' : 'bg-secondary w-4'}`} />
          ))}
        </div>
        <AnimatePresence mode="wait">{steps[step]}</AnimatePresence>
      </div>
    </div>
  );
}