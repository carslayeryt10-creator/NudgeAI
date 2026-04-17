import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Timer, CalendarDays, History, ListTodo } from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Home' },
  { path: '/focus', icon: Timer, label: 'Focus' },
  { path: '/calendar', icon: CalendarDays, label: 'Calendar' },
  { path: '/tasks', icon: ListTodo, label: 'Tasks' },
  { path: '/history', icon: History, label: 'History' },
];

export default function MobileNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card/90 backdrop-blur-xl border-t border-border md:hidden">
      <div className="flex items-center justify-around py-2 px-1">
        {navItems.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className="flex flex-col items-center gap-0.5 py-1 px-3 relative"
            >
              {active && (
                <motion.div
                  layoutId="mobileActiveTab"
                  className="absolute -top-2 w-8 h-0.5 bg-primary rounded-full"
                />
              )}
              <Icon className={`h-5 w-5 ${active ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className={`text-[10px] ${active ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}