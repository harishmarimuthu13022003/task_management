'use client';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from 'next-themes';
import { Sun, Moon, LogOut, CheckSquare, Server, Globe } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isLocalHost, setIsLocalHost] = useState(false);
  const [apiType, setApiType] = useState('local');

  // Avoid hydration mismatch and detect hostname
  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      setIsLocalHost(isLocal);
      
      const savedURL = localStorage.getItem('api_base_url');
      if (savedURL) {
        if (savedURL.includes('onrender.com')) {
          setApiType('live');
        } else {
          setApiType('local');
        }
      } else {
        setApiType(isLocal ? 'local' : 'live');
      }
    }
  }, []);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleApiChange = (e) => {
    const selected = e.target.value;
    setApiType(selected);
    if (selected === 'local') {
      localStorage.setItem('api_base_url', 'http://localhost:5000/api');
    } else {
      localStorage.setItem('api_base_url', 'https://task-management-amwe.onrender.com/api');
    }
    window.location.reload();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card/85 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <CheckSquare className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">ZenTask</span>
        </div>

        {/* Navigation removed */}

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          {/* API Switcher (Local vs Live) - only visible on localhost */}
          {mounted && isLocalHost && (
            <div className="relative flex items-center gap-1.5 bg-secondary rounded-lg px-2.5 py-1.5 border border-border shadow-sm transition-all hover:bg-secondary/80">
              {apiType === 'local' ? (
                <Server className="h-3.5 w-3.5 text-primary animate-pulse" />
              ) : (
                <Globe className="h-3.5 w-3.5 text-success" />
              )}
              <select
                value={apiType}
                onChange={handleApiChange}
                className="bg-transparent text-xs font-bold text-foreground focus:outline-none cursor-pointer pr-3 appearance-none border-none"
              >
                <option value="local" className="bg-card text-foreground">Local API</option>
                <option value="live" className="bg-card text-foreground">Live API</option>
              </select>
              <span className="absolute right-2 text-[8px] text-muted-foreground pointer-events-none">▼</span>
            </div>
          )}

          {/* Theme Toggle */}
          {mounted && (
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors focus:outline-none"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          )}

          {/* User Info & Logout */}
          {user && (
            <div className="flex items-center gap-3 pl-3 border-l border-border">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-semibold text-foreground leading-none">{user.name}</span>
                <span className="text-xs text-muted-foreground mt-0.5">{user.email}</span>
              </div>

              {/* User Avatar Badge */}
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary border border-border text-sm font-semibold text-foreground uppercase">
                {user.name.charAt(0)}
              </div>

              {/* Logout Button */}
              <button
                onClick={logout}
                title="Sign out"
                className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors focus:outline-none"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
