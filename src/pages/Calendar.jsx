import React, { useState } from 'react';
import { format, addMonths, subMonths } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, CalendarDays, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCalendarTasks } from '@/lib/hooks/useCalendarTasks';
import CalendarGrid from '@/components/calendar/CalendarGrid';
import DateModal from '@/components/calendar/DateModal';
import GlassCard from '@/components/shared/GlassCard';

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();

  const {
    tasksByDate, tasks, loading,
    addTask, updateTask, deleteTask, completeTask, stats
  } = useCalendarTasks(month, year);

  const handleDateClick = (date) => setSelectedDate(date);
  const closeModal = () => setSelectedDate(null);

  const selectedDateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : null;
  const selectedTasks = selectedDateStr ? (tasksByDate[selectedDateStr] || []) : [];

  const handleAdd = async (task, notes, priority) => {
    await addTask(selectedDateStr, task, notes, priority);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Focus Calendar</h1>
        <div className="flex items-center gap-3">
          {/* Legend */}
          <div className="hidden sm:flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-neon-green inline-block" /> Completed</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-neon-yellow inline-block" /> Planned</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-neon-red inline-block" /> Missed</span>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-3">
        <GlassCard className="flex items-center gap-3 p-4">
          <div className="h-9 w-9 rounded-xl bg-neon-green/10 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-4 w-4 text-neon-green" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Completed</p>
            <p className="text-xl font-bold font-mono text-neon-green">{stats.allCompleted}</p>
          </div>
        </GlassCard>
        <GlassCard className="flex items-center gap-3 p-4">
          <div className="h-9 w-9 rounded-xl bg-neon-yellow/10 flex items-center justify-center shrink-0">
            <Clock className="h-4 w-4 text-neon-yellow" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Planned</p>
            <p className="text-xl font-bold font-mono text-neon-yellow">{stats.allPlanned}</p>
          </div>
        </GlassCard>
        <GlassCard className="flex items-center gap-3 p-4">
          <div className="h-9 w-9 rounded-xl bg-neon-red/10 flex items-center justify-center shrink-0">
            <XCircle className="h-4 w-4 text-neon-red" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Missed</p>
            <p className="text-xl font-bold font-mono text-neon-red">{stats.allMissed}</p>
          </div>
        </GlassCard>
      </div>

      {/* Calendar card */}
      <GlassCard className="p-4 lg:p-6">
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="outline" size="icon" onClick={() => setCurrentDate(d => subMonths(d, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <motion.h2
            key={format(currentDate, 'yyyy-MM')}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-lg font-bold"
          >
            {format(currentDate, 'MMMM yyyy')}
          </motion.h2>
          <Button variant="outline" size="icon" onClick={() => setCurrentDate(d => addMonths(d, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <CalendarGrid
            currentDate={currentDate}
            selectedDate={selectedDate}
            tasksByDate={tasksByDate}
            onDateClick={handleDateClick}
          />
        )}

        {/* Today button */}
        <div className="flex justify-center mt-4">
          <Button variant="ghost" size="sm" onClick={() => { setCurrentDate(new Date()); setSelectedDate(new Date()); }}
            className="text-xs text-muted-foreground gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" /> Today
          </Button>
        </div>
      </GlassCard>

      {/* Date Modal */}
      <AnimatePresence>
        {selectedDate && (
          <DateModal
            date={selectedDate}
            tasks={selectedTasks}
            onClose={closeModal}
            onAdd={handleAdd}
            onComplete={completeTask}
            onDelete={deleteTask}
            onUpdate={updateTask}
          />
        )}
      </AnimatePresence>
    </div>
  );
}