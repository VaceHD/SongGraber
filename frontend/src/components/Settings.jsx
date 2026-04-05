import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Save, RefreshCw, BarChart3, Database, Shield, Zap, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const API_BASE = 'http://localhost:3001/api';

const Settings = () => {
  const [interval, setIntervalVal] = useState('2');
  const [stats, setStats] = useState({ unique_songs: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchStats();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await axios.get(`${API_BASE}/settings`);
      setIntervalVal(res.data.polling_interval || '2');
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_BASE}/stats`);
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      await axios.post(`${API_BASE}/settings`, { polling_interval: interval });
      alert('Podešavanja sačuvana! Restartujte server da primenite promenu intervala.');
    } catch (err) {
      alert('Greška pri čuvanju');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-12">
      <header className="mb-12">
        <motion.h1 
          className="text-4xl xl:text-6xl font-bold text-gradient mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Podešavanja
        </motion.h1>
        <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl">
          Konfigurišite parametre vašeg monitoring sistema.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Main Config */}
        <motion.div 
          className="card overflow-hidden relative group"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 group-hover:opacity-20 transition-all duration-700">
             <Zap size={140} className="text-primary fill-primary" />
          </div>

          <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-lg text-primary">
              <Database size={20} />
            </div>
            Sistemska Konfiguracija
          </h2>
          
          <div className="space-y-8 relative z-10">
            <div>
              <label className="block text-sm font-bold mb-3 uppercase tracking-widest text-white/50">Interval Skrapovanja (Minuti)</label>
              <div className="flex gap-4">
                 <input
                  type="number"
                  min="1"
                  max="60"
                  className="input flex-1 h-16 text-2xl font-bold text-primary"
                  value={interval}
                  onChange={(e) => setIntervalVal(e.target.value)}
                />
                <button 
                  onClick={saveSettings} 
                  disabled={saving}
                  className="btn btn-primary px-10 h-16"
                >
                  <Save size={20} /> {saving ? 'Čuvam...' : 'Sačuvaj'}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-4 leading-relaxed italic">
                Primenjuje se na nove cikluse praćenja. Preporučeno: 2-3 minuta.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Info & Stats */}
        <div className="space-y-8">
           {/* Stats Card */}
          <motion.div 
            className="glass p-8 rounded-[2rem] border-white/5"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Generalni Uvid</h3>
               <BarChart3 className="text-primary opacity-40" size={24} />
            </div>
            <div className="flex items-baseline gap-2">
               <span className="text-7xl font-bold tracking-tighter text-gradient">{stats.unique_songs}</span>
               <span className="text-muted-foreground font-medium uppercase tracking-widest text-xs">Pesama</span>
            </div>
            <p className="text-sm text-muted-foreground mt-4">Ukupan broj jedinstvenih umetnika i naslova u bazi.</p>
          </motion.div>

          {/* Status Note */}
          <motion.div 
            className="flex gap-4 p-6 rounded-3xl bg-primary/5 border border-primary/20"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="p-3 bg-primary/20 rounded-2xl text-primary h-fit">
              <Shield size={22} />
            </div>
            <div>
              <h4 className="font-bold text-white mb-1 uppercase text-xs tracking-wider">Aktivna Zaštita</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Antis-spam filter je aktivan. Sistem automatski sprečava dupliranje logova za pesme koje idu više puta u nizu.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Footer Info */}
      <footer className="pt-24 border-t border-border flex justify-between items-center text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">
         <span>SongGraber v1.0.0</span>
         <span>Design inspired by Eden</span>
         <span>2026</span>
      </footer>
    </div>
  );
};

export default Settings;
