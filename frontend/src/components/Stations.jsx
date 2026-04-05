import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Radio as RadioIcon, Play, Pause, Trash2, ExternalLink, Activity, Plus, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils';

const API_BASE = 'http://localhost:3001/api';

const Stations = () => {
  const [stations, setStations] = useState([]);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStations();
    
    // Auto-refresh svake 5 sekunde
    const interval = setInterval(() => {
      fetchStations();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchStations = async () => {
    try {
      const res = await axios.get(`${API_BASE}/stations`);
      setStations(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addStation = async (e) => {
    e.preventDefault();
    if (!newName || !newUrl) return;
    try {
      await axios.post(`${API_BASE}/stations`, { name: newName, url: newUrl });
      setNewName('');
      setNewUrl('');
      fetchStations();
    } catch (err) {
      alert('Greška pri dodavanju stanice');
    }
  };

  const toggleMonitoring = async (id, status) => {
    try {
      await axios.patch(`${API_BASE}/stations/${id}`, { monitoring_active: status ? 0 : 1 });
      fetchStations();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteStation = async (id) => {
    if (!window.confirm('Da li ste sigurni da želite da obrišete ovu stanicu?')) return;
    try {
      await axios.delete(`${API_BASE}/stations/${id}`);
      fetchStations();
    } catch (err) {
      console.error(err);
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
          Radio Stanice
        </motion.h1>
        <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
          Upravljajte stanicama koje želite da pratite automatski u realnom vremenu.
        </p>
      </header>

      {/* Add New Station */}
      <motion.section 
        className="glass p-8 rounded-[2rem] border-primary/20 relative overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-lg text-primary">
            <Plus size={20} />
          </div>
          Nova Stanica
        </h2>
        <form onSubmit={addStation} className="flex flex-wrap gap-4 relative z-10">
          <input
            type="text"
            placeholder="Naziv (npr. Naxi Radio)"
            className="input flex-1 min-w-[200px]"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <input
            type="url"
            placeholder="URL (https://...)"
            className="input flex-[2] min-w-[300px]"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
          />
          <button type="submit" className="btn btn-primary px-8 gap-2">
            Dodaj Stanicu <ArrowRight size={18} />
          </button>
        </form>
      </motion.section>

      {/* Stations List */}
      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
        <AnimatePresence>
          {stations.map((station, idx) => (
            <motion.div 
              key={station.id} 
              className="card group animate-none"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-white/5 rounded-2xl border border-white/5 text-primary group-hover:scale-110 transition-transform duration-500">
                  <RadioIcon size={28} />
                </div>
                <div className={cn("badge", station.monitoring_active ? "badge-active" : "badge-paused")}>
                  {station.monitoring_active ? 'Pratim' : 'Pauzirano'}
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{station.name}</h3>
                <a 
                  href={station.url} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="text-xs text-muted-foreground flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  {station.url} <ExternalLink size={12} />
                </a>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => toggleMonitoring(station.id, station.monitoring_active)}
                  className={cn(
                    "btn flex-1 transition-all duration-300",
                    station.monitoring_active ? "btn-secondary" : "btn-primary"
                  )}
                >
                  {station.monitoring_active ? <><Pause size={18} /> Pauziraj</> : <><Play size={18} /> Aktiviraj</>}
                </button>
                <button 
                  onClick={() => deleteStation(station.id)}
                  className="btn btn-secondary text-red-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {stations.length === 0 && !loading && (
        <motion.div 
          className="text-center py-32 glass rounded-[3rem] border-white/5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Activity size={64} className="mx-auto mb-6 opacity-20 text-primary animate-pulse" />
          <h3 className="text-2xl font-bold mb-2">Nema dodatih stanica</h3>
          <p className="text-muted-foreground">Još uvek niste dodali stanicu za monitoring. Rešite to iznad!</p>
        </motion.div>
      )}
    </div>
  );
};

export default Stations;
