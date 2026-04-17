import React, { useState } from 'react';
import { useTasks } from '@/lib/hooks/useTasks';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Check, Trash2, Circle, AlertCircle, Clock, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import GlassCard from '@/components/shared/GlassCard';

const PRIORITY_CONFIG = {
  important_urgent: { label: 'Important + Urgent', color: 'text-neon-red', bg: 'bg-neon-red/10', icon: AlertCircle },
  important_not_urgent: { label: 'Important, Not Urgent', color: 'text-neon-yellow', bg: 'bg-neon-yellow/10', icon: Clock },
  less_important: { label: 'Less Important', color: 'text-neon-blue', bg: 'bg-neon-blue/10', icon: Minus },
};

export default function Tasks() {
  const [newTask, setNewTask] = useState('');
  const [priority, setPriority] = useState('important_urgent');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const { tasks, addTask, updateTask, deleteTask } = useTasks();

  const handleAdd = async () => {
    if (newTask.trim()) {
      await addTask({ title: newTask.trim(), priority, status: 'pending' });
      setNewTask('');
    }
  };

  const filteredTasks = tasks.filter(t => {
    const statusMatch = filterStatus === 'all' || t.status === filterStatus;
    const priorityMatch = filterPriority === 'all' || (t.priority || 'important_urgent') === filterPriority;
    return statusMatch && priorityMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Tasks</h1>
        <div className="flex gap-2">
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger className="w-44 bg-secondary text-xs">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="important_urgent">Important + Urgent</SelectItem>
              <SelectItem value="important_not_urgent">Important, Not Urgent</SelectItem>
              <SelectItem value="less_important">Less Important</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-32 bg-secondary">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <GlassCard className="flex gap-2 items-center flex-wrap sm:flex-nowrap">
        <Input
          placeholder="Add a new task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          className="bg-secondary flex-1 min-w-0"
        />
        <Select value={priority} onValueChange={setPriority}>
          <SelectTrigger className="w-48 bg-secondary shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="important_urgent">🔴 Important + Urgent</SelectItem>
            <SelectItem value="important_not_urgent">🟡 Important, Not Urgent</SelectItem>
            <SelectItem value="less_important">🔵 Less Important</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleAdd} size="icon" className="shrink-0">
          <Plus className="h-4 w-4" />
        </Button>
      </GlassCard>

      <div className="space-y-2">
        <AnimatePresence>
          {filteredTasks.map(task => {
            const pCfg = PRIORITY_CONFIG[task.priority || 'important_urgent'];
            const PIcon = pCfg.icon;
            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                layout
              >
                <GlassCard animate={false} className="flex items-center gap-3 p-4 group">
                  <button
                    onClick={() => updateTask(task.id, { status: task.status === 'completed' ? 'pending' : 'completed' })}
                    className={`h-6 w-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                      task.status === 'completed'
                        ? 'bg-primary border-primary'
                        : 'border-muted-foreground/30 hover:border-primary'
                    }`}
                  >
                    {task.status === 'completed' && <Check className="h-3 w-3 text-primary-foreground" />}
                  </button>
                  <span className={`flex-1 text-sm ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                    {task.title}
                  </span>
                  <span className={`hidden sm:flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${pCfg.bg} ${pCfg.color}`}>
                    <PIcon className="h-3 w-3" />
                    {pCfg.label}
                  </span>
                  <span className={`sm:hidden text-xs px-1.5 py-0.5 rounded-full font-medium ${pCfg.bg} ${pCfg.color}`}>
                    <PIcon className="h-3 w-3" />
                  </span>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </GlassCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {filteredTasks.length === 0 && (
          <GlassCard className="text-center py-12">
            <Circle className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No tasks found. Add your first task above.</p>
          </GlassCard>
        )}
      </div>
    </div>
  );
}