import { Toaster } from "@/components/ui/toaster";
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { FirebaseAuthProvider, useFirebaseAuth } from '@/lib/FirebaseAuthContext';
import { ThemeProvider } from '@/lib/ThemeContext';
import { Zap } from 'lucide-react';

import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import FocusTimer from './pages/FocusTimer';
import Tasks from './pages/Tasks';
import History from './pages/History';
import Settings from './pages/Settings';
import Onboarding from './pages/Onboarding';
import FirebaseLogin from './pages/FirebaseLogin';
import Calendar from './pages/Calendar';

const AuthenticatedApp = () => {
  const { user, loading } = useFirebaseAuth();

  if (loading) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-background gap-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20">
          <Zap className="h-6 w-6 text-primary" />
        </div>
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<FirebaseLogin />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/onboarding" element={<Onboarding />} />
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/focus" element={<FocusTimer />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/calendar" element={<Calendar />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider>
      <FirebaseAuthProvider>
        <Router>
          <AuthenticatedApp />
          <Toaster />
        </Router>
      </FirebaseAuthProvider>
    </ThemeProvider>
  );
}

export default App;