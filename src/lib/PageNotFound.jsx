import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PageNotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20">
          <Zap className="h-8 w-8 text-primary" />
        </div>
        <div>
          <h1 className="text-5xl font-bold font-mono text-primary">404</h1>
          <p className="text-muted-foreground mt-2">This page doesn't exist. Let's get you back on track.</p>
        </div>
        <Link to="/">
          <Button className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}