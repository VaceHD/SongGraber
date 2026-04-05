import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Radio, Music, Settings as SettingsIcon, LayoutDashboard, PlusCircle, Search, Menu, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './utils';

import Stations from './components/Stations';
import Songs from './components/Songs';
import Settings from './components/Settings';
import './App.css';

const Sidebar = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', icon: <Radio size={20} />, label: 'Stanice' },
    { path: '/songs', icon: <Music size={20} />, label: 'Pesme' },
    { path: '/settings', icon: <SettingsIcon size={20} />, label: 'Podešavanja' },
  ];

  return (
    <aside className="sidebar xl-flex flex-col p-6 glass sticky top-0 h-screen hidden">
      <div className="brand mb-12 flex items-center gap-3 px-2">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-black shadow-lg shadow-primary/20">
          <Music size={24} weight="bold" />
        </div>
        <div>
          <h1 className="text-xl font-bold leading-tight uppercase tracking-tighter">SongGraber</h1>
          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-[0.2em]">Real-time Radio Monitoring</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "nav-link",
              location.pathname === item.path && "nav-active"
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {location.pathname === item.path && (
              <motion.div layoutId="nav-dot" className="ml-auto w-1 h-1 rounded-full bg-primary" />
            )}
          </Link>
        ))}
      </nav>

      <div className="mt-auto p-4 rounded-2xl bg-white/5 border border-white/5">
        <p className="text-[11px] text-muted-foreground font-medium mb-2 uppercase tracking-wide">Status Sistema</p>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50" />
          <span className="text-xs font-semibold text-white/80 uppercase">Sve radi ispravno</span>
        </div>
      </div>
    </aside>
  );
};

const MobileNav = () => {
  const location = useLocation();
  const navItems = [
    { path: '/', icon: <Radio size={22} />, label: 'Stanice' },
    { path: '/songs', icon: <Music size={22} />, label: 'Pesme' },
    { path: '/settings', icon: <SettingsIcon size={22} />, label: 'Meni' },
  ];

  return (
    <nav className="glass mobile-nav-container">
      {navItems.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={cn(
            "flex flex-col items-center justify-center gap-1 transition-all",
            location.pathname === item.path ? "text-primary scale-110" : "text-muted-foreground"
          )}
        >
          {item.icon}
          <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
          {location.pathname === item.path && (
            <motion.div layoutId="mobile-active" className="w-1 h-1 rounded-full bg-primary absolute -bottom-1" />
          )}
        </Link>
      ))}
    </nav>
  );
};

function App() {
  const location = useLocation();

  return (
    <div className="layout-root">
      <Sidebar />
      <div className="content-wrapper relative">
        <header className="sticky top-0 z-40 bg-background/50 backdrop-blur-md border-b border-border/50 h-16 flex items-center px-6 xl-hidden hidden">
           <h1 className="text-lg font-bold uppercase tracking-tighter">SongGraber</h1>
        </header>

        <main className="container py-8 xl:py-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -10 }}
              transition={{ duration: 0.4, cubicBezier: [0.19, 1, 0.22, 1] }}
            >
              <Routes location={location}>
                <Route path="/" element={<Stations />} />
                <Route path="/songs" element={<Songs />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}

export default App;
