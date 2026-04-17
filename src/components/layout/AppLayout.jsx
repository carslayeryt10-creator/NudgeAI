import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import TopBar from './TopBar';
import { motion } from 'framer-motion';
import AIChatbot from '@/components/AIChatbot';

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      </div>

      {/* Main content */}
      <motion.div
        animate={{ marginLeft: collapsed ? 72 : 240 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="hidden md:flex flex-col min-h-screen"
      >
        <TopBar />
        <main className="flex-1">
          <div className="p-6 lg:p-8 max-w-7xl mx-auto pb-8">
            <Outlet />
          </div>
        </main>
      </motion.div>

      {/* Mobile content */}
      <div className="md:hidden flex flex-col min-h-screen pb-20">
        <TopBar />
        <main className="flex-1">
          <div className="p-4">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <MobileNav />

      {/* Global AI Chatbot */}
      <AIChatbot />
    </div>
  );
}