import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, Timer, History,
    ListTodo, Zap, ChevronLeft, ChevronRight, LogOut, CalendarDays
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { logOut } from '@/lib/firebase';

const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/focus', icon: Timer, label: 'Focus Timer' },
    { path: '/calendar', icon: CalendarDays, label: 'Calendar' },
    { path: '/tasks', icon: ListTodo, label: 'Tasks' },
    { path: '/history', icon: History, label: 'History' },
];

export default function Sidebar({ collapsed, onToggle }) {
    const location = useLocation();

    return (
        <motion.aside
            animate={{ width: collapsed ? 72 : 240 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed left-0 top-0 h-full z-40 border-r border-border bg-card/80 backdrop-blur-xl flex flex-col"
        >
            {/* Logo */}
            <div className="h-16 flex items-center px-4 border-b border-border">
                <Zap className="h-7 w-7 text-primary shrink-0" />
                <AnimatePresence>
                    {!collapsed && (
                        <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="ml-3 text-lg font-bold tracking-tight"
                        >
                            NudgeAI
                        </motion.span>
                    )}
                </AnimatePresence>
            </div>

            {/* Nav */}
            <nav className="flex-1 py-4 px-3 space-y-1">
                {navItems.map(({ path, icon: Icon, label }) => {
                    const active = location.pathname === path;
                    return (
                        <Link
                            key={path}
                            to={path}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${active
                                    ? 'bg-primary/10 text-primary'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                                }`}
                        >
                            {active && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full"
                                />
                            )}
                            <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-primary' : ''}`} />
                            <AnimatePresence>
                                {!collapsed && (
                                    <motion.span
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="text-sm font-medium whitespace-nowrap"
                                    >
                                        {label}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom */}
            <div className="p-3 border-t border-border space-y-1">
                <button
                    onClick={() => logOut()}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                >
                    <LogOut className="h-5 w-5 shrink-0" />
                    <AnimatePresence>
                        {!collapsed && (
                            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm font-medium">
                                Logout
                            </motion.span>
                        )}
                    </AnimatePresence>
                </button>
                <button
                    onClick={onToggle}
                    className="flex items-center justify-center w-full py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                >
                    {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </button>
            </div>
        </motion.aside>
    );
}