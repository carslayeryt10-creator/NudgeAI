import React, { useState } from 'react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Check, Trash2, CheckCircle2, Clock, XCircle, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const STATUS_CONFIG = {
  planned: { label: 'Planned', icon: Clock, color: 'text-neon-yellow', bg: 'bg-neon-yellow/10 border-neon-yellow/20' },
  completed: { label: 'Completed', icon: CheckCircle2, color: 'text-neon-green', bg: 'bg-neon-green/10 border-neon-green/20' },
  missed: { label: 'Missed', icon: XCircle, color: 'text-neon-red', bg: 'bg-neon-red/10 border-neon-red/20' },
};

const PRIORITY_CONFIG = {
  important_urgent: { label: 'Important + Urgent', color: 'text-neon-red', bg: 'bg-neon-red/10' },
  important_not_urgent: { label: 'Important, Not Urgent', color: 'text-neon-yellow', bg: 'bg-neon-yellow/10' },
  less_important: { label: 'Less Important', color: 'text-neon-blue', bg: 'bg-neon-blue/10' },
};

export default function DateModal({ date, tasks, onClose, onAdd, onComplete, onDelete, onUpdate }) {
  const [newTask, setNewTask] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newPriority, setNewPriority] = useState('important_urgent');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editTask, setEditTask] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editPriority, setEditPriority] = useState('important_urgent');
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    if (!newTask.trim()) return;
    setAdding(true);
    await onAdd(newTask.trim(), newNotes.trim(), newPriority);
    setNewTask('');
    setNewNotes('');
    setNewPriority('important_urgent');
    setShowForm(false);
    setAdding(false);
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditTask(task.task);
    setEditNotes(task.notes || '');
    setEditPriority(task.priority || 'important_urgent');
  };

  const saveEdit = async () => {
    await onUpdate(editingId, { task: editTask, notes: editNotes, priority: editPriority });
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.96 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        onClick={e => e.stopPropagation()}
        className="relative z-10 w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">{format(date, 'EEEE')}</p>
            <h2 className="text-lg font-bold">{format(date, 'MMMM d, yyyy')}</h2>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tasks list */}
        <div className="px-5 py-3 max-h-72 overflow-y-auto space-y-2">
          {tasks.length === 0 && !showForm && (
            <p className="text-sm text-muted-foreground text-center py-6">No tasks for this day.</p>
          )}
          <AnimatePresence>
            {tasks.map(task => {
              const cfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.planned;
              const pCfg = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.important_urgent;
              const Icon = cfg.icon;
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className={`rounded-xl border p-3 ${cfg.bg}`}
                >
                  {editingId === task.id ? (
                    <div className="space-y-2">
                      <Input value={editTask} onChange={e => setEditTask(e.target.value)} className="bg-secondary text-sm h-8" />
                      <Textarea value={editNotes} onChange={e => setEditNotes(e.target.value)} placeholder="Notes..." className="bg-secondary text-xs min-h-[60px]" />
                      <Select value={editPriority} onValueChange={setEditPriority}>
                        <SelectTrigger className="bg-secondary h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="important_urgent">Important + Urgent</SelectItem>
                          <SelectItem value="important_not_urgent">Important, Not Urgent</SelectItem>
                          <SelectItem value="less_important">Less Important</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={saveEdit} className="flex-1">Save</Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingId(null)} className="flex-1">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${cfg.color}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{task.task}</p>
                        {task.notes && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{task.notes}</p>}
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[10px] font-semibold uppercase tracking-wider ${cfg.color}`}>{cfg.label}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${pCfg.bg} ${pCfg.color}`}>{pCfg.label}</span>
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        {task.status === 'planned' && (
                          <button onClick={() => onComplete(task.id, task.date)}
                            className="h-7 w-7 rounded-lg bg-neon-green/10 hover:bg-neon-green/20 flex items-center justify-center transition-colors"
                            title="Mark complete">
                            <Check className="h-3.5 w-3.5 text-neon-green" />
                          </button>
                        )}
                        <button onClick={() => startEdit(task)}
                          className="h-7 w-7 rounded-lg bg-secondary hover:bg-secondary/70 flex items-center justify-center transition-colors">
                          <Pencil className="h-3 w-3 text-muted-foreground" />
                        </button>
                        <button onClick={() => onDelete(task.id)}
                          className="h-7 w-7 rounded-lg bg-destructive/10 hover:bg-destructive/20 flex items-center justify-center transition-colors">
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Add task form */}
        <div className="px-5 pb-5 pt-2">
          <AnimatePresence>
            {showForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2 mb-3 overflow-hidden"
              >
                <Input
                  placeholder="Task name..."
                  value={newTask}
                  onChange={e => setNewTask(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAdd()}
                  className="bg-secondary"
                  autoFocus
                />
                <Select value={newPriority} onValueChange={setNewPriority}>
                  <SelectTrigger className="bg-secondary text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="important_urgent">🔴 Important + Urgent</SelectItem>
                    <SelectItem value="important_not_urgent">🟡 Important, Not Urgent</SelectItem>
                    <SelectItem value="less_important">🔵 Less Important</SelectItem>
                  </SelectContent>
                </Select>
                <Textarea
                  placeholder="Notes (optional)..."
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  className="bg-secondary text-sm min-h-[60px]"
                />
                <div className="flex gap-2">
                  <Button onClick={handleAdd} disabled={!newTask.trim() || adding} className="flex-1">
                    {adding ? 'Adding...' : 'Add Task'}
                  </Button>
                  <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">Cancel</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {!showForm && (
            <Button onClick={() => setShowForm(true)} variant="outline" className="w-full gap-2">
              <Plus className="h-4 w-4" /> Add Task
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}