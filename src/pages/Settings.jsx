import React, { useState, useEffect } from 'react';
import { useProfile } from '@/lib/hooks/useProfile';
import { useFirebaseAuth } from '@/lib/FirebaseAuthContext';
import { useTheme } from '@/lib/ThemeContext';
import { useDummyData } from '@/lib/hooks/useDummyData';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, Timer, Bell, Volume2, Shield, Target, User, Mail, Sun, Moon, Palette, Database } from 'lucide-react';
import GlassCard from '@/components/shared/GlassCard';
import { toast } from 'sonner';

export default function Settings() {
  const { profile, isLoading, updateProfile } = useProfile();
  const { user } = useFirebaseAuth();
  const { theme, setTheme } = useTheme();
  const [formData, setFormData] = useState(null);

  // Seed dummy data hook
  useDummyData(user, profile);

  useEffect(() => {
    if (profile && !formData) {
      setFormData({
        pomodoro_work: profile.pomodoro_work || 25,
        pomodoro_break: profile.pomodoro_break || 5,
        daily_focus_target: profile.daily_focus_target || 120,
        sound_enabled: profile.sound_enabled ?? true,
        notifications_enabled: profile.notifications_enabled ?? true,
        strict_mode: profile.strict_mode ?? false,
        goal: profile.goal || 'work',
      });
    }
  }, [profile]);

  const handleSave = () => {
    updateProfile.mutate(formData, {
      onSuccess: () => toast.success('Settings saved!'),
    });
  };

  if (isLoading || !formData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const goalLabels = { study: 'Study / Exams', work: 'Work / Freelance', reduce_screen_time: 'Reduce Screen Time' };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Settings</h1>

      {/* User Profile */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <div className="h-9 w-9 rounded-lg bg-neon-blue/10 flex items-center justify-center">
            <User className="h-4 w-4 text-neon-blue" />
          </div>
          <h2 className="font-semibold">User Profile</h2>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl">
            <User className="h-4 w-4 text-muted-foreground shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Name</p>
              <p className="text-sm font-medium">{user?.displayName || 'Not set'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl">
            <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="text-sm font-medium">{user?.email || 'Not set'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl">
            <Target className="h-4 w-4 text-muted-foreground shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Goal</p>
              <p className="text-sm font-medium">{goalLabels[formData.goal] || formData.goal}</p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Theme Settings */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <div className="h-9 w-9 rounded-lg bg-neon-purple/10 flex items-center justify-center">
            <Palette className="h-4 w-4 text-neon-purple" />
          </div>
          <h2 className="font-semibold">Theme</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setTheme('dark')}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
              theme === 'dark' ? 'border-primary bg-primary/10' : 'border-border bg-secondary/30 hover:border-border/80'
            }`}
          >
            <div className="h-10 w-10 rounded-lg bg-slate-900 flex items-center justify-center">
              <Moon className="h-5 w-5 text-slate-300" />
            </div>
            <span className="text-sm font-medium">Dark Mode</span>
            {theme === 'dark' && <span className="text-[10px] text-primary font-semibold">ACTIVE</span>}
          </button>
          <button
            onClick={() => setTheme('light')}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
              theme === 'light' ? 'border-primary bg-primary/10' : 'border-border bg-secondary/30 hover:border-border/80'
            }`}
          >
            <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
              <Sun className="h-5 w-5 text-yellow-500" />
            </div>
            <span className="text-sm font-medium">Light Mode</span>
            {theme === 'light' && <span className="text-[10px] text-primary font-semibold">ACTIVE</span>}
          </button>
        </div>
      </GlassCard>

      {/* Timer Settings */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <div className="h-9 w-9 rounded-lg bg-neon-green/10 flex items-center justify-center">
            <Timer className="h-4 w-4 text-neon-green" />
          </div>
          <h2 className="font-semibold">Timer Settings</h2>
        </div>
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Work Duration</Label>
              <span className="text-sm font-mono text-primary">{formData.pomodoro_work} min</span>
            </div>
            <Slider value={[formData.pomodoro_work]} onValueChange={([v]) => setFormData({ ...formData, pomodoro_work: v })} min={5} max={90} step={5} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Break Duration</Label>
              <span className="text-sm font-mono text-neon-blue">{formData.pomodoro_break} min</span>
            </div>
            <Slider value={[formData.pomodoro_break]} onValueChange={([v]) => setFormData({ ...formData, pomodoro_break: v })} min={1} max={30} step={1} />
          </div>
        </div>
      </GlassCard>

      {/* Goal Settings */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <div className="h-9 w-9 rounded-lg bg-neon-yellow/10 flex items-center justify-center">
            <Target className="h-4 w-4 text-neon-yellow" />
          </div>
          <h2 className="font-semibold">Goal Settings</h2>
        </div>
        <div className="space-y-6">
          <div>
            <Label className="mb-2 block">Primary Goal</Label>
            <Select value={formData.goal} onValueChange={(v) => setFormData({ ...formData, goal: v })}>
              <SelectTrigger className="bg-secondary"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="study">Study / Exams</SelectItem>
                <SelectItem value="work">Work / Freelance</SelectItem>
                <SelectItem value="reduce_screen_time">Reduce Screen Time</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Daily Focus Target</Label>
              <span className="text-sm font-mono text-primary">{formData.daily_focus_target} min</span>
            </div>
            <Slider value={[formData.daily_focus_target]} onValueChange={([v]) => setFormData({ ...formData, daily_focus_target: v })} min={15} max={480} step={15} />
          </div>
        </div>
      </GlassCard>

      {/* Preferences */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-6">
          <div className="h-9 w-9 rounded-lg bg-neon-blue/10 flex items-center justify-center">
            <Bell className="h-4 w-4 text-neon-blue" />
          </div>
          <h2 className="font-semibold">Preferences</h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Volume2 className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Sound Effects</p>
                <p className="text-xs text-muted-foreground">Play sounds on session events</p>
              </div>
            </div>
            <Switch checked={formData.sound_enabled} onCheckedChange={(v) => setFormData({ ...formData, sound_enabled: v })} />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Notifications</p>
                <p className="text-xs text-muted-foreground">Session reminders & streak alerts</p>
              </div>
            </div>
            <Switch checked={formData.notifications_enabled} onCheckedChange={(v) => setFormData({ ...formData, notifications_enabled: v })} />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Strict Mode</p>
                <p className="text-xs text-muted-foreground">Cannot pause or exit during sessions</p>
              </div>
            </div>
            <Switch checked={formData.strict_mode} onCheckedChange={(v) => setFormData({ ...formData, strict_mode: v })} />
          </div>
        </div>
      </GlassCard>

      <Button onClick={handleSave} disabled={updateProfile.isPending} className="w-full gap-2">
        <Save className="h-4 w-4" />
        {updateProfile.isPending ? 'Saving...' : 'Save Settings'}
      </Button>
    </div>
  );
}