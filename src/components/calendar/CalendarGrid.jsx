import React from 'react';
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, format, isSameMonth, isToday, isSameDay
} from 'date-fns';
import { motion } from 'framer-motion';

const STATUS_COLORS = {
  planned: 'bg-yellow-400',
  completed: 'bg-primary',
  missed: 'bg-destructive',
};

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarGrid({ currentDate, selectedDate, tasksByDate, onDateClick }) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  return (
    <div>
      {/* Day headers */}
      <div className="grid grid-cols-7 mb-2">
        {DAY_LABELS.map(d => (
          <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1">
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const dayTasks = tasksByDate[dateStr] || [];
          const inMonth = isSameMonth(day, currentDate);
          const isSelected = selectedDate && isSameDay(day, selectedDate);
          const todayDay = isToday(day);

          // Dominant status for indicator
          const hasCompleted = dayTasks.some(t => t.status === 'completed');
          const hasPlanned = dayTasks.some(t => t.status === 'planned');
          const hasMissed = dayTasks.some(t => t.status === 'missed');

          return (
            <motion.button
              key={dateStr}
              whileHover={{ scale: inMonth ? 1.05 : 1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => inMonth && onDateClick(day)}
              className={`
                relative flex flex-col items-center justify-start pt-1.5 pb-2 px-1 rounded-xl min-h-[56px] lg:min-h-[72px] transition-all
                ${!inMonth ? 'opacity-20 cursor-default' : 'cursor-pointer'}
                ${isSelected ? 'bg-primary/20 border border-primary/40' : 'hover:bg-secondary/80'}
                ${todayDay && !isSelected ? 'border border-primary/30 bg-primary/5' : ''}
              `}
            >
              <span className={`text-xs lg:text-sm font-semibold leading-none ${
                todayDay ? 'text-primary' : inMonth ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {format(day, 'd')}
              </span>

              {/* Status dots */}
              {dayTasks.length > 0 && (
                <div className="flex gap-0.5 mt-1.5 flex-wrap justify-center">
                  {hasCompleted && <span className="w-1.5 h-1.5 rounded-full bg-neon-green" />}
                  {hasPlanned && <span className="w-1.5 h-1.5 rounded-full bg-neon-yellow" />}
                  {hasMissed && <span className="w-1.5 h-1.5 rounded-full bg-neon-red" />}
                </div>
              )}

              {/* Task count badge */}
              {dayTasks.length > 0 && (
                <span className="hidden lg:flex absolute top-1 right-1 text-[9px] bg-secondary rounded-full w-4 h-4 items-center justify-center text-muted-foreground font-mono">
                  {dayTasks.length}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}