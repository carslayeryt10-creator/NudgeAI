import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Settings } from 'lucide-react';
import { useTheme } from '@/lib/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export default function TopBar() {
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const isSettings = location.pathname === '/settings';

  return (
    <div className="h-14 flex items-center justify-end px-6 gap-3 border-b border-border bg-card/40 backdrop-blur-sm sticky top-0 z-30">
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="h-9 w-9 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all hover:bg-secondary/80"
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
      <Link
        to="/settings"
        className={`h-9 w-9 rounded-lg flex items-center justify-center transition-all ${
          isSettings
            ? 'bg-primary/10 text-primary'
            : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
        }`}
        title="Settings"
      >
        <Settings className="h-4 w-4" />
      </Link>
    </div>
  );
}