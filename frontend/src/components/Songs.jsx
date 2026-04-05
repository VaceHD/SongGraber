import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, Download, Trash2, Calendar, User, Music, Radio as RadioIcon, Clock, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils';

const API_BASE = 'http://localhost:3001/api';

const Songs = () => {
  const [songs, setSongs] = useState([]);
  const [stations, setStations] = useState([]);
  const [selectedStation, setSelectedStation] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    
    // Auto-refresh svake 5 sekunde za "live" osećaj
    const interval = setInterval(() => {
      fetchData(false); // Ne prikazuj loading spinner pri osvežavanju u pozadini
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedStation, search]); // Re-fetch on filter change too

  const fetchData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const [songsRes, stationsRes] = await Promise.all([
        axios.get(`${API_BASE}/songs`, { 
          params: { station_id: selectedStation, search: search } 
        }),
        axios.get(`${API_BASE}/stations`)
      ]);
      setSongs(songsRes.data);
      setStations(stationsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData();
  };

  const exportToTxt = () => {
    const content = songs.map(s => `${new Date(s.timestamp).toLocaleString('sr-RS')} - ${s.artist} - ${s.title} (${s.station_name})`).join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pesme_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
  };

  const clearHistory = async () => {
    if (!window.confirm('Obriši kompletnu istoriju pesama?')) return;
    try {
      await axios.delete(`${API_BASE}/songs`, { params: { station_id: selectedStation } });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-12 h-full flex flex-col">
      <header className="mb-12 flex flex-col xl:flex-row gap-6 justify-between items-start xl:items-end">
        <div className="max-w-2xl">
          <motion.h1 
            className="text-4xl xl:text-6xl font-bold text-gradient mb-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            Istorija Emitovanja
          </motion.h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Sve detektovane pesme sa radio stanica koje pratite.
          </p>
        </div>
        <div className="flex gap-4 w-full xl:w-auto">
          <button onClick={exportToTxt} className="btn btn-secondary flex-1 xl:flex-none">
            <Download size={18} /> Sačuvaj (.txt)
          </button>
          <button onClick={clearHistory} className="btn bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border-red-500/20 px-4">
            <Trash2 size={18} />
          </button>
        </div>
      </header>

      {/* Filters Box */}
      <motion.section 
        className="glass p-6 rounded-[2rem] flex flex-wrap gap-6 items-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <form onSubmit={handleSearch} className="flex-1 min-w-[300px] relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Pretraži umetnika ili pesmu..."
            className="input pl-12 h-14"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-muted-foreground">
            <Filter size={20} />
          </div>
          <select 
            className="input min-w-[200px] h-14"
            value={selectedStation}
            onChange={(e) => setSelectedStation(e.target.value)}
          >
            <option value="">Sve Stanice</option>
            {stations.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </motion.section>

      {/* Songs List */}
      <div className="flex-1 min-h-[500px]">
        <div className="space-y-4">
          <AnimatePresence>
            {songs.map((song, idx) => (
              <motion.div 
                key={song.id} 
                className="glass p-6 rounded-3xl border-transparent hover:border-primary/20 hover:bg-primary/[0.03] transition-all flex items-center gap-6 group cursor-default"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: idx * 0.03 }}
              >
                <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-500 shrink-0">
                  <Music size={24} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                    <span className="font-bold text-xl truncate tracking-tight">{song.artist} - {song.title}</span>
                  </div>
                  <div className="flex items-center flex-wrap gap-4 text-xs font-semibold character-tighter text-muted-foreground uppercase">
                    <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg border border-white/5 group-hover:border-primary/20 group-hover:text-primary transition-colors">
                      <RadioIcon size={12} /> {song.station_name}
                    </div>
                    <div className="flex items-center gap-1.5 px-1">
                      <Clock size={12} /> {new Date(song.timestamp).toLocaleTimeString('sr-RS', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="flex items-center gap-1.5 px-1 opacity-60">
                       {new Date(song.timestamp).toLocaleDateString('sr-RS')}
                    </div>
                  </div>
                </div>

                <div className="hidden md:flex opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight className="text-primary" />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {!loading && songs.length === 0 && (
            <motion.div 
              className="text-center py-32 glass rounded-[3rem] border-white/5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Music size={64} className="mx-auto mb-6 opacity-10 text-primary" />
              <h3 className="text-2xl font-bold mb-2">Nema detektovanih pesama</h3>
              <p className="text-muted-foreground">Još uvek nema logovanih pesama za odabrane kriterijume.</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Songs;
