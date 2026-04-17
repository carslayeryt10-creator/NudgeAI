import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProfile } from '@/lib/hooks/useProfile';
import { useSessions } from '@/lib/hooks/useSessions';
import { useFirebaseAuth } from '@/lib/FirebaseAuthContext';
import { format } from 'date-fns';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Plus, X, Check, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import GlassCard from '@/components/shared/GlassCard';
import SessionComplete from '@/components/timer/SessionComplete';
import AmbientSound from '@/components/timer/AmbientSound';

export default function FocusTimer() {
  const { profile, updateProfile } = useProfile();
  const { addSession } = useSessions();
  const { user } = useFirebaseAuth();

  const [customWork, setCustomWork] = useState(null);
  const [customBreak, setCustomBreak] = useState(null);
  const [showCustom, setShowCustom] = useState(false);

  const workDuration = (customWork ?? profile?.pomodoro_work ?? 25) * 60;
  const breakDuration = (customBreak ?? profile?.pomodoro_break ?? 5) * 60;

  const [timeLeft, setTimeLeft] = useState(workDuration);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sessionTasks, setSessionTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [distractionAttempts, setDistractionAttempts] = useState(0);
  const [sessionCompleted, setSessionCompleted] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);

  useEffect(() => {
    if (!isRunning) setTimeLeft(isBreak ? breakDuration : workDuration);
  }, [profile?.pomodoro_work, profile?.pomodoro_break, customWork, customBreak]);

  const calculateScore = useCallback((actualMin, plannedMin, distractions, tasksCompleted, tasksTotal) => {
    const timeScore = Math.min((actualMin / plannedMin) * 50, 50);
    const distractionScore = Math.max(30 - distractions * 5, 0);
    const taskScore = tasksTotal > 0 ? (tasksCompleted / tasksTotal) * 20 : 20;
    return Math.round(timeScore + distractionScore + taskScore);
  }, []);

  const completeSession = useCallback(async () => {
    setIsRunning(false);
    clearInterval(intervalRef.current);

    const actualMinutes = Math.round(elapsedSeconds / 60);
    const plannedMinutes = Math.round(workDuration / 60);
    const completedTasks = sessionTasks.filter(t => t.done).length;
    const score = calculateScore(actualMinutes, plannedMinutes, distractionAttempts, completedTasks, sessionTasks.length);
    const xp = Math.round(score * 1.5 + actualMinutes * 2);
    const todayStr = format(new Date(), 'yyyy-MM-dd');

    await addSession({
      duration_minutes: plannedMinutes,
      actual_minutes: actualMinutes,
      session_type: 'pomodoro',
      status: 'completed',
      distraction_attempts: distractionAttempts,
      productivity_score: score,
      xp_earned: xp,
      tasks_completed: completedTasks,
      tasks_total: sessionTasks.length,
      session_date: todayStr,
    });

    if (profile) {
      const isConsecutiveDay = profile.last_session_date &&
        (new Date(todayStr) - new Date(profile.last_session_date)) / (1000 * 60 * 60 * 24) <= 1;
      const newStreak = isConsecutiveDay ? (profile.current_streak || 0) + 1 : 1;

      await updateProfile.mutate({
        total_xp: (profile.total_xp || 0) + xp,
        total_focus_minutes: (profile.total_focus_minutes || 0) + actualMinutes,
        total_sessions: (profile.total_sessions || 0) + 1,
        current_streak: newStreak,
        longest_streak: Math.max(profile.longest_streak || 0, newStreak),
        last_session_date: todayStr,
      });
    }

    setSessionCompleted({ score, xp, actualMinutes, completedTasks, totalTasks: sessionTasks.length });
  }, [elapsedSeconds, workDuration, sessionTasks, distractionAttempts, profile, calculateScore, addSession, updateProfile]);

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - (elapsedSeconds * 1000);
      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        setElapsedSeconds(elapsed);
        const remaining = (isBreak ? breakDuration : workDuration) - elapsed;
        if (remaining <= 0) {
          if (!isBreak) {
            completeSession();
          } else {
            setIsBreak(false);
            setTimeLeft(workDuration);
            setIsRunning(false);
            setElapsedSeconds(0);
            clearInterval(intervalRef.current);
          }
        } else {
          setTimeLeft(remaining);
        }
      }, 100);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, isBreak, workDuration, breakDuration, elapsedSeconds, completeSession]);

  const toggleTimer = () => {
    if (!isRunning && !isBreak && elapsedSeconds === 0) setTimeLeft(workDuration);
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    clearInterval(intervalRef.current);
    setTimeLeft(isBreak ? breakDuration : workDuration);
    setElapsedSeconds(0);
    setDistractionAttempts(0);
  };

  const addTask = () => {
    if (newTask.trim()) {
      setSessionTasks([...sessionTasks, { title: newTask.trim(), done: false }]);
      setNewTask('');
    }
  };

  const toggleTask = (idx) => setSessionTasks(sessionTasks.map((t, i) => i === idx ? { ...t, done: !t.done } : t));
  const removeTask = (idx) => setSessionTasks(sessionTasks.filter((_, i) => i !== idx));

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const totalDuration = isBreak ? breakDuration : workDuration;
  const progress = ((totalDuration - timeLeft) / totalDuration) * 100;
  const circumference = 2 * Math.PI * 140;

  if (sessionCompleted) {
    return (
      <SessionComplete
        data={sessionCompleted}
        onContinue={() => {
          setSessionCompleted(null);
          setIsBreak(true);
          setTimeLeft(breakDuration);
          setElapsedSeconds(0);
          setSessionTasks([]);
          setDistractionAttempts(0);
        }}
        onFinish={() => {
          setSessionCompleted(null);
          setIsBreak(false);
          setTimeLeft(workDuration);
          setElapsedSeconds(0);
          setSessionTasks([]);
          setDistractionAttempts(0);
        }}
      />
    );
  }

  // Deep Focus / Fullscreen mode
  if (isFullscreen) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center gap-8"
      >
        <button
          onClick={() => setIsFullscreen(false)}
          className="absolute top-6 right-6 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Minimize2 className="h-6 w-6" />
        </button>
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-sm font-medium uppercase tracking-widest ${isBreak ? 'text-neon-blue' : 'text-primary'}`}
        >
          {isBreak ? '☕ Break Time' : isRunning ? '⚡ Deep Focus' : '🎯 Ready?'}
        </motion.p>
        <div className="relative">
          <svg width="320" height="320" viewBox="0 0 320 320" className="transform -rotate-90">
            <circle cx="160" cy="160" r="140" fill="none" stroke="hsl(var(--secondary))" strokeWidth="6" />
            <circle cx="160" cy="160" r="140" fill="none"
              stroke={isBreak ? '#3B82F6' : '#22C55E'} strokeWidth="6" strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (progress / 100) * circumference}
              className="transition-all duration-200"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-7xl font-mono font-bold tracking-tight">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <p className="text-sm text-muted-foreground mt-2">{Math.round(progress)}% complete</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={resetTimer} className="h-12 w-12 rounded-full">
            <RotateCcw className="h-5 w-5" />
          </Button>
          <Button
            onClick={toggleTimer}
            className={`h-16 w-16 rounded-full ${isRunning ? 'bg-neon-yellow text-background hover:bg-neon-yellow/90' : ''}`}
            size="icon"
          >
            {isRunning ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
          </Button>
        </div>
        {isRunning && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setDistractionAttempts(prev => prev + 1)}
            className="text-xs text-destructive/50 hover:text-destructive transition-colors"
          >
            ⚠ Log distraction ({distractionAttempts})
          </motion.button>
        )}
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Focus Timer</h1>
        <Button variant="outline" size="sm" onClick={() => setShowCustom(v => !v)} className="gap-2">
          <Settings className="h-4 w-4" /> Custom Timer
        </Button>
      </div>

      <AnimatePresence>
        {showCustom && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <GlassCard>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Custom Timer</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-xs">Focus Duration</Label>
                    <span className="text-xs font-mono text-primary">{customWork ?? profile?.pomodoro_work ?? 25} min</span>
                  </div>
                  <Slider
                    value={[customWork ?? profile?.pomodoro_work ?? 25]}
                    onValueChange={([v]) => { setCustomWork(v); if (!isRunning) setTimeLeft(v * 60); }}
                    min={5} max={120} step={5}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-xs">Break Duration</Label>
                    <span className="text-xs font-mono text-neon-blue">{customBreak ?? profile?.pomodoro_break ?? 5} min</span>
                  </div>
                  <Slider
                    value={[customBreak ?? profile?.pomodoro_break ?? 5]}
                    onValueChange={([v]) => setCustomBreak(v)}
                    min={1} max={30} step={1}
                  />
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <GlassCard className="flex items-center justify-center py-10">
            <div className="flex flex-col items-center gap-8">
              <div className="text-center">
                <p className={`text-sm font-medium uppercase tracking-wider ${isBreak ? 'text-neon-blue' : 'text-primary'}`}>
                  {isBreak ? 'Break Time' : isRunning ? 'Stay Focused' : 'Ready to Focus?'}
                </p>
              </div>
              <div className="relative">
                <svg width="280" height="280" viewBox="0 0 320 320" className="transform -rotate-90">
                  <circle cx="160" cy="160" r="140" fill="none" stroke="hsl(var(--secondary))" strokeWidth="6" />
                  <circle cx="160" cy="160" r="140" fill="none"
                    stroke={isBreak ? '#3B82F6' : '#22C55E'} strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - (progress / 100) * circumference}
                    className="transition-all duration-200"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl lg:text-6xl font-mono font-bold tracking-tight">
                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                  </span>
                  <p className="text-sm text-muted-foreground mt-2">{Math.round(progress)}% complete</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={resetTimer} className="h-12 w-12 rounded-full">
                  <RotateCcw className="h-5 w-5" />
                </Button>
                <Button
                  onClick={toggleTimer}
                  className={`h-16 w-16 rounded-full text-lg ${isRunning ? 'bg-neon-yellow text-background hover:bg-neon-yellow/90' : ''}`}
                  size="icon"
                >
                  {isRunning ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
                </Button>
                <Button variant="outline" size="icon" onClick={() => setIsFullscreen(true)} className="h-12 w-12 rounded-full" title="Deep Focus Mode">
                  <Maximize2 className="h-5 w-5" />
                </Button>
              </div>
              {isRunning && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => setDistractionAttempts(prev => prev + 1)}
                  className="text-xs text-destructive/60 hover:text-destructive transition-colors"
                >
                  ⚠ Log distraction attempt ({distractionAttempts})
                </motion.button>
              )}
            </div>
          </GlassCard>

          <AmbientSound />
        </div>

        <div>
          <GlassCard>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Session Tasks</h3>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Add a task..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                className="bg-secondary"
              />
              <Button size="icon" variant="outline" onClick={addTask}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              <AnimatePresence>
                {sessionTasks.map((task, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50 group"
                  >
                    <button
                      onClick={() => toggleTask(idx)}
                      className={`h-5 w-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        task.done ? 'bg-primary border-primary' : 'border-muted-foreground/30 hover:border-primary'
                      }`}
                    >
                      {task.done && <Check className="h-3 w-3 text-primary-foreground" />}
                    </button>
                    <span className={`text-sm flex-1 ${task.done ? 'line-through text-muted-foreground' : ''}`}>{task.title}</span>
                    <button onClick={() => removeTask(idx)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              {sessionTasks.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-6">Add tasks to track during your session</p>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}