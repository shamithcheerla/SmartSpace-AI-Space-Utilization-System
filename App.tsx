import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Box, 
  BarChart3, 
  Settings, 
  MessageSquare, 
  Plus, 
  AlertTriangle,
  ChevronLeft,
  Users,
  Maximize2,
  TrendingUp,
  Map as MapIcon,
  Search,
  Send,
  X
} from 'lucide-react';
import { Building, Zone, AppSettings, INITIAL_BUILDINGS } from './types';
import { GoogleGenAI } from '@google/genai';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

// --- Components ---

const Sidebar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'twin', label: 'Digital Twin', icon: Box },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-72 h-screen border-r border-white/10 flex-col p-8 gap-10 bg-brand-primary/50 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <motion.div 
            whileHover={{ rotateY: 180 }}
            transition={{ duration: 0.6 }}
            className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20"
          >
            <Box className="text-white w-7 h-7" />
          </motion.div>
          <div>
            <h1 className="font-black text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">CampusTwin</h1>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">Spatial Intelligence</p>
          </div>
        </div>
        
        <nav className="flex flex-col gap-3">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all relative group ${
                activeTab === item.id 
                  ? 'bg-white/10 text-white shadow-xl' 
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              {activeTab === item.id && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full"
                />
              )}
              <item.icon size={22} className={activeTab === item.id ? 'text-blue-400' : 'group-hover:text-blue-400/60'} />
              <span className="font-semibold tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="mt-auto p-6 rounded-3xl bg-gradient-to-br from-white/5 to-transparent border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
            <span className="text-[10px] font-mono uppercase tracking-widest opacity-60">Core Engine Active</span>
          </div>
          <p className="text-xs font-medium text-white/80">4 Nodes Synchronized</p>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-20 bg-brand-primary/80 backdrop-blur-2xl border-t border-white/10 px-6 flex items-center justify-around z-50">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === item.id ? 'text-blue-400' : 'text-white/40'
            }`}
          >
            <item.icon size={24} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label}</span>
          </button>
        ))}
      </div>
    </>
  );
};

interface HeatmapBlockProps {
  building: Building;
  onClick: () => void;
  settings: AppSettings;
}

const HeatmapBlock: React.FC<HeatmapBlockProps> = ({ 
  building, 
  onClick, 
  settings 
}) => {
  const avgOccupancy = useMemo(() => {
    const total = building.zones.reduce((acc, z) => acc + (z.occupancy / z.capacity), 0);
    return (total / building.zones.length) * 100;
  }, [building.zones]);

  const getColor = (val: number) => {
    if (val < settings.lowThreshold) return 'from-emerald-500/40 to-emerald-600/60 border-emerald-500/30 heatmap-glow-green';
    if (val < settings.highThreshold) return 'from-amber-500/40 to-amber-600/60 border-amber-500/30 heatmap-glow-yellow';
    return 'from-rose-500/40 to-rose-600/60 border-rose-500/30 heatmap-glow-red';
  };

  return (
    <motion.div
      layoutId={`building-${building.id}`}
      onClick={onClick}
      initial={{ rotateX: 20, rotateY: -10, translateZ: 0 }}
      whileHover={{ 
        scale: 1.05, 
        translateZ: 50,
        rotateX: 0,
        rotateY: 0,
        transition: { type: 'spring', stiffness: 300, damping: 20 }
      }}
      className={`absolute cursor-pointer border rounded-3xl flex flex-col items-center justify-center p-6 transition-all duration-700 bg-gradient-to-br backdrop-blur-md preserve-3d shadow-2xl ${getColor(avgOccupancy)}`}
      style={{
        left: `${building.location.x}%`,
        top: `${building.location.y}%`,
        width: `${building.location.width}%`,
        height: `${building.location.height}%`,
      }}
    >
      <div className="transform translate-z-10 flex flex-col items-center">
        <span className="font-black text-center text-white text-lg tracking-tighter drop-shadow-2xl">
          {building.name}
        </span>
        <div className="mt-3 px-4 py-1.5 bg-black/40 rounded-full text-[11px] text-white font-black tracking-widest uppercase border border-white/10 backdrop-blur-md">
          {Math.round(avgOccupancy)}% LOAD
        </div>
      </div>
    </motion.div>
  );
};

interface ZoneBlockProps {
  zone: Zone;
  settings: AppSettings;
}

const ZoneBlock: React.FC<ZoneBlockProps> = ({ zone, settings }) => {
  const utilization = (zone.occupancy / zone.capacity) * 100;
  
  const getColor = (val: number) => {
    if (val < settings.lowThreshold) return 'from-emerald-500/20 to-emerald-600/30 border-emerald-500/20';
    if (val < settings.highThreshold) return 'from-amber-500/20 to-amber-600/30 border-amber-500/20';
    if (val > 100) return 'from-rose-900/40 to-rose-950/60 border-rose-500/40';
    return 'from-rose-500/20 to-rose-600/30 border-rose-500/20';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, rotateY: 45 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      whileHover={{ scale: 1.02, rotateX: -5, rotateY: 5 }}
      className={`group relative p-8 rounded-3xl border flex flex-col gap-6 transition-all duration-500 bg-gradient-to-br backdrop-blur-xl shadow-xl overflow-hidden ${getColor(utilization)}`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
      
      <div className="flex justify-between items-start relative z-10">
        <div>
          <h3 className="font-black text-white text-xl tracking-tight">{zone.name}</h3>
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40 mt-1">{zone.type}</p>
        </div>
        <div className="p-3 bg-white/10 rounded-2xl text-white border border-white/10">
          <Users size={20} />
        </div>
      </div>
      
      <div className="mt-auto relative z-10">
        <div className="flex justify-between text-xs text-white/60 font-black tracking-widest mb-3">
          <span>{zone.occupancy} / {zone.capacity}</span>
          <span className={utilization > 100 ? 'text-rose-400' : ''}>{Math.round(utilization)}%</span>
        </div>
        <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(utilization, 100)}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full rounded-full ${
              utilization > 100 ? 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]' : 
              utilization > settings.highThreshold ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
          />
        </div>
      </div>

      {/* Tooltip Overlay */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-brand-primary/95 backdrop-blur-2xl flex flex-col items-center justify-center p-8 text-center pointer-events-none z-20">
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          whileHover={{ y: 0, opacity: 1 }}
        >
          <p className="font-black text-2xl mb-2 tracking-tighter">{zone.name}</p>
          <div className="w-12 h-1 bg-blue-500 mx-auto mb-6 rounded-full" />
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-1">
              <p className="text-[10px] font-mono opacity-40 uppercase tracking-widest">Live Count</p>
              <p className="text-2xl font-black text-blue-400">{zone.occupancy}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-mono opacity-40 uppercase tracking-widest">Capacity</p>
              <p className="text-2xl font-black">{zone.capacity}</p>
            </div>
          </div>
          <p className="mt-8 text-[10px] font-mono opacity-30 uppercase tracking-[0.3em]">Last Sync: {new Date(zone.lastUpdated).toLocaleTimeString()}</p>
        </motion.div>
      </div>
    </motion.div>
  );
};

const InsightPanel = ({ buildings }: { buildings: Building[] }) => {
  const insights = useMemo(() => {
    const list: { type: 'critical' | 'warning' | 'info', message: string, zone: string }[] = [];
    
    buildings.forEach(b => {
      b.zones.forEach(z => {
        if (z.occupancy > z.capacity) {
          list.push({
            type: 'critical',
            zone: z.name,
            message: `CRITICAL OVERFLOW: ${z.name} is at ${Math.round((z.occupancy/z.capacity)*100)}% capacity. Immediate redirection required.`
          });
        } else if (z.occupancy / z.capacity > 0.85) {
          list.push({
            type: 'warning',
            zone: z.name,
            message: `PEAK LOAD ALERT: ${z.name} is approaching capacity limits. Monitor closely.`
          });
        }
      });
    });

    return list;
  }, [buildings]);

  return (
    <div className="hidden xl:flex w-96 border-l border-white/10 p-8 flex-col gap-8 overflow-y-auto bg-brand-primary/30 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <TrendingUp size={20} className="text-blue-400" />
          </div>
          <h2 className="font-black text-xl tracking-tight">Intelligence</h2>
        </div>
        <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[10px] font-black uppercase tracking-widest opacity-60">
          Live
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {insights.length > 0 ? insights.map((insight, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 30, rotateY: -10 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ delay: i * 0.1, type: 'spring' }}
            className={`p-6 rounded-3xl border relative overflow-hidden group ${
              insight.type === 'critical' ? 'bg-rose-500/10 border-rose-500/20 text-rose-200' :
              'bg-amber-500/10 border-amber-500/20 text-amber-200'
            }`}
          >
            <div className={`absolute top-0 left-0 w-1 h-full ${insight.type === 'critical' ? 'bg-rose-500' : 'bg-amber-500'}`} />
            <div className="flex items-start gap-4 relative z-10">
              <div className={`p-2 rounded-xl ${insight.type === 'critical' ? 'bg-rose-500/20' : 'bg-amber-500/20'}`}>
                <AlertTriangle size={18} className={insight.type === 'critical' ? 'text-rose-400' : 'text-amber-400'} />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest opacity-50 mb-1">{insight.zone}</p>
                <p className="text-sm font-bold leading-relaxed">{insight.message}</p>
              </div>
            </div>
          </motion.div>
        )) : (
          <div className="p-8 rounded-3xl border border-white/5 bg-white/5 text-center">
            <Box size={32} className="mx-auto mb-4 opacity-20" />
            <p className="text-sm font-medium text-white/40">No active alerts. Campus flow is optimal.</p>
          </div>
        )}
      </div>

      <div className="mt-auto space-y-6">
        <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-white/5">
          <h3 className="text-[10px] font-mono uppercase tracking-[0.3em] opacity-40 mb-6">Global Metrics</h3>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-[10px] uppercase opacity-30 font-black">Total Live</p>
              <p className="text-3xl font-black tracking-tighter text-white">
                {buildings.reduce((acc, b) => acc + b.zones.reduce((zAcc, z) => zAcc + z.occupancy, 0), 0)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] uppercase opacity-30 font-black">Avg Load</p>
              <p className="text-3xl font-black tracking-tighter text-blue-400">
                {Math.round(buildings.reduce((acc, b) => {
                  const bUtil = b.zones.reduce((zAcc, z) => zAcc + (z.occupancy / z.capacity), 0) / b.zones.length;
                  return acc + bUtil;
                }, 0) / buildings.length * 100)}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Chatbot = ({ buildings }: { buildings: Building[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: 'Hello! I am your Campus Spatial Assistant. How can I help you analyze space usage today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            role: 'user',
            parts: [{
              text: `You are a spatial analytics assistant for a college campus. 
              Current Campus Data: ${JSON.stringify(buildings)}
              
              User Query: ${userMsg}
              
              Provide a concise, data-driven answer based on the provided JSON data. 
              If the user asks for averages, calculate them. 
              If they ask for specific buildings, look them up.
              Be professional and helpful.`
            }]
          }
        ]
      });

      const response = await model;
      setMessages(prev => [...prev, { role: 'ai', text: response.text || "I'm sorry, I couldn't process that." }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: "Error connecting to AI service. Please check your API key." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-24 lg:bottom-8 right-6 lg:right-8 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9, rotateY: -10 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
            exit={{ opacity: 0, y: 40, scale: 0.9, rotateY: 10 }}
            className="mb-6 w-[calc(100vw-3rem)] sm:w-96 h-[550px] bg-brand-surface/90 backdrop-blur-3xl rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.5)] border border-white/10 flex flex-col overflow-hidden preserve-3d"
          >
            <div className="p-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <MessageSquare size={18} />
                </div>
                <span className="font-black tracking-tight">Spatial Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:rotate-90 transition-transform p-1">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar">
              {messages.map((m, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] p-4 rounded-2xl text-sm font-medium leading-relaxed ${
                    m.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none shadow-lg shadow-blue-500/20' 
                      : 'bg-white/5 text-white/90 rounded-tl-none border border-white/5'
                  }`}>
                    {m.text}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none border border-white/5">
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-6 border-t border-white/5 bg-white/[0.02] flex gap-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Query campus nodes..."
                className="flex-1 bg-white/5 rounded-2xl px-5 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/30 border border-white/5 placeholder:text-white/20"
              />
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleSend}
                disabled={isLoading}
                className="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 disabled:opacity-50 shadow-lg shadow-blue-500/20"
              >
                <Send size={20} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-2xl shadow-[0_10px_30px_rgba(59,130,246,0.4)] flex items-center justify-center border border-white/20"
      >
        <MessageSquare size={28} />
      </motion.button>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('twin');
  const [buildings, setBuildings] = useState<Building[]>(INITIAL_BUILDINGS);
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [settings, setSettings] = useState<AppSettings>({
    lowThreshold: 30,
    highThreshold: 75,
    intensityMultiplier: 1
  });
  const [showAddModal, setShowAddModal] = useState(false);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setBuildings(prev => prev.map(b => ({
        ...b,
        zones: b.zones.map(z => ({
          ...z,
          occupancy: Math.max(0, Math.min(z.capacity + 10, z.occupancy + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3))),
          lastUpdated: new Date().toISOString()
        }))
      })));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="flex-1 p-6 lg:p-12 overflow-y-auto pb-32 lg:pb-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
              <div>
                <h2 className="text-4xl lg:text-5xl font-black tracking-tighter mb-2">Executive Overview</h2>
                <p className="text-white/40 font-medium">Real-time campus performance and critical load metrics.</p>
              </div>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAddModal(true)} 
                className="flex items-center gap-3 bg-blue-500 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-blue-500/20 hover:bg-blue-400 transition-all"
              >
                <Plus size={20} />
                ADD SPACE
              </motion.button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12 perspective-1000">
              {[
                { label: 'Live Occupancy', val: '1,240', icon: Users, color: 'text-blue-400', trend: '+12%' },
                { label: 'Critical Alerts', val: buildings.reduce((acc, b) => acc + b.zones.filter(z => z.occupancy > z.capacity).length, 0), icon: AlertTriangle, color: 'text-rose-400', trend: 'Active' },
                { label: 'Space Efficiency', val: '84%', icon: BarChart3, color: 'text-emerald-400', trend: 'Optimal' }
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20, rotateX: 10 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ rotateY: 5, translateZ: 20 }}
                  className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10 backdrop-blur-xl shadow-2xl preserve-3d"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className={`p-3 bg-white/5 rounded-2xl ${stat.color}`}>
                      <stat.icon size={24} />
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${stat.color} px-3 py-1 bg-white/5 rounded-full border border-white/5`}>
                      {stat.trend}
                    </span>
                  </div>
                  <p className="text-xs font-mono uppercase tracking-[0.3em] opacity-30 mb-2">{stat.label}</p>
                  <p className="text-5xl font-black tracking-tighter">{stat.val}</p>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="bg-white/5 p-8 rounded-[3rem] border border-white/10 backdrop-blur-xl shadow-2xl h-[450px] flex flex-col">
                <h3 className="font-black text-xl mb-8 tracking-tight flex items-center gap-3">
                  <TrendingUp className="text-blue-400" />
                  Temporal Trends
                </h3>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                      { time: '08:00', val: 200 }, { time: '10:00', val: 850 }, { time: '12:00', val: 1100 },
                      { time: '14:00', val: 950 }, { time: '16:00', val: 600 }, { time: '18:00', val: 300 }
                    ]}>
                      <defs>
                        <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)', fontWeight: 900 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.3)', fontWeight: 900 }} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#121214', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}
                        itemStyle={{ color: '#fff', fontWeight: 900 }}
                      />
                      <Area type="monotone" dataKey="val" stroke="#3B82F6" fillOpacity={1} fill="url(#colorVal)" strokeWidth={4} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-white/5 p-8 rounded-[3rem] border border-white/10 backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col">
                <h3 className="font-black text-xl mb-8 tracking-tight flex items-center gap-3">
                  <Box className="text-purple-400" />
                  Node Utilization
                </h3>
                <div className="flex-1 overflow-y-auto space-y-8 pr-4">
                  {buildings.map(b => {
                    const util = Math.round(b.zones.reduce((acc, z) => acc + (z.occupancy / z.capacity), 0) / b.zones.length * 100);
                    return (
                      <div key={b.id} className="group cursor-pointer">
                        <div className="flex justify-between text-xs font-black uppercase tracking-widest mb-3 opacity-60 group-hover:opacity-100 transition-opacity">
                          <span>{b.name}</span>
                          <span className="text-blue-400">{util}%</span>
                        </div>
                        <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${util}%` }}
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );

      case 'twin':
        return (
          <div className="flex-1 flex overflow-hidden relative">
            <div className="flex-1 relative p-6 lg:p-12 flex flex-col perspective-1000">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8">
                <div>
                  <h2 className="text-4xl font-black tracking-tighter">
                    {selectedBuilding ? selectedBuilding.name : 'Campus Twin'}
                  </h2>
                  <p className="text-white/40 font-medium">
                    {selectedBuilding ? 'Spatial node drill-down' : 'Isometric campus overview'}
                  </p>
                </div>
                {selectedBuilding && (
                  <motion.button 
                    whileHover={{ x: -5 }}
                    onClick={() => setSelectedBuilding(null)}
                    className="flex items-center gap-3 px-6 py-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all font-black text-xs uppercase tracking-widest border border-white/10"
                  >
                    <ChevronLeft size={18} />
                    Exit Node
                  </motion.button>
                )}
              </div>

              <div className="flex-1 bg-white/[0.02] rounded-[3rem] border border-white/5 relative overflow-hidden shadow-inner preserve-3d">
                <AnimatePresence mode="wait">
                  {!selectedBuilding ? (
                    <motion.div 
                      key="campus"
                      initial={{ opacity: 0, rotateX: 45, scale: 0.8 }}
                      animate={{ opacity: 1, rotateX: 20, scale: 1 }}
                      exit={{ opacity: 0, rotateX: -45, scale: 1.2 }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 p-12"
                    >
                      {buildings.map(b => (
                        <HeatmapBlock 
                          key={b.id} 
                          building={b} 
                          settings={settings}
                          onClick={() => setSelectedBuilding(b)} 
                        />
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="building"
                      initial={{ opacity: 0, scale: 0.9, z: -100 }}
                      animate={{ opacity: 1, scale: 1, z: 0 }}
                      exit={{ opacity: 0, scale: 1.1, z: 100 }}
                      className="absolute inset-0 p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 overflow-y-auto pb-32 lg:pb-8"
                    >
                      {selectedBuilding.zones.map(z => (
                        <ZoneBlock key={z.id} zone={z} settings={settings} />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            <InsightPanel buildings={buildings} />
          </div>
        );

      case 'analytics':
        return (
          <div className="flex-1 p-6 lg:p-12 overflow-y-auto pb-32 lg:pb-12">
            <h2 className="text-4xl lg:text-5xl font-black tracking-tighter mb-12">Deep Analytics</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="bg-white/5 p-8 rounded-[3rem] border border-white/10 backdrop-blur-xl shadow-2xl">
                <h3 className="font-black text-xl mb-8 tracking-tight">Weekly Load Distribution</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={[
                    { day: 'Mon', val: 85 }, { day: 'Tue', val: 92 }, { day: 'Wed', val: 88 },
                    { day: 'Thu', val: 75 }, { day: 'Fri', val: 60 }, { day: 'Sat', val: 30 }, { day: 'Sun', val: 15 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.3)', fontWeight: 900, fontSize: 10 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.3)', fontWeight: 900, fontSize: 10 }} />
                    <RechartsTooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      contentStyle={{ backgroundColor: '#121214', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}
                    />
                    <Bar dataKey="val" fill="#3B82F6" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white/5 p-8 rounded-[3rem] border border-white/10 backdrop-blur-xl shadow-2xl">
                <h3 className="font-black text-xl mb-8 tracking-tight">Categorical Efficiency</h3>
                <div className="space-y-10">
                  {[
                    { type: 'Lecture Halls', val: 85, color: 'bg-blue-500' },
                    { type: 'Research Labs', val: 65, color: 'bg-purple-500' },
                    { type: 'Dining Areas', val: 95, color: 'bg-rose-500' },
                    { type: 'Library Nodes', val: 40, color: 'bg-emerald-500' }
                  ].map((item) => (
                    <div key={item.type}>
                      <div className="flex justify-between text-xs font-black uppercase tracking-widest mb-4">
                        <span className="opacity-60">{item.type}</span>
                        <span className="text-white">{item.val}%</span>
                      </div>
                      <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden border border-white/5">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${item.val}%` }}
                          className={`h-full ${item.color} rounded-full shadow-[0_0_15px_rgba(59,130,246,0.3)]`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="flex-1 p-6 lg:p-12 max-w-3xl overflow-y-auto pb-32 lg:pb-12">
            <h2 className="text-4xl lg:text-5xl font-black tracking-tighter mb-12">System Config</h2>
            
            <div className="space-y-12">
              <section className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 backdrop-blur-xl">
                <h3 className="text-xl font-black mb-8 tracking-tight">Heatmap Calibration</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-[0.2em] opacity-40 mb-3">Low Threshold (%)</label>
                    <input 
                      type="number" 
                      value={settings.lowThreshold}
                      onChange={(e) => setSettings({ ...settings, lowThreshold: parseInt(e.target.value) })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-[0.2em] opacity-40 mb-3">High Threshold (%)</label>
                    <input 
                      type="number" 
                      value={settings.highThreshold}
                      onChange={(e) => setSettings({ ...settings, highThreshold: parseInt(e.target.value) })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-black"
                    />
                  </div>
                </div>
              </section>

              <section className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 backdrop-blur-xl">
                <h3 className="text-xl font-black mb-8 tracking-tight">Sync Engine</h3>
                <select className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-black appearance-none">
                  <option className="bg-brand-surface">Ultra-Low Latency (5s)</option>
                  <option className="bg-brand-surface">Balanced (30s)</option>
                  <option className="bg-brand-surface">Energy Efficient (5m)</option>
                </select>
              </section>

              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-5 rounded-2xl font-black shadow-2xl shadow-blue-500/20 uppercase tracking-widest"
              >
                Deploy Configuration
              </motion.button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-brand-bg overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        {renderContent()}
      </main>

      <Chatbot buildings={buildings} />

      {/* Add Space Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 40, rotateX: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40, rotateX: -20 }}
              className="relative w-full max-w-lg bg-brand-surface/90 backdrop-blur-3xl rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.8)] p-10 border border-white/10 preserve-3d"
            >
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-black tracking-tighter">Initialize Node</h2>
                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <X size={24} className="opacity-40" />
                </button>
              </div>

              <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); setShowAddModal(false); }}>
                <div className="space-y-3">
                  <label className="block text-[10px] font-mono uppercase tracking-[0.3em] opacity-40">Node Identifier</label>
                  <input placeholder="e.g. Quantum Research Wing" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-bold placeholder:text-white/10" />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="block text-[10px] font-mono uppercase tracking-[0.3em] opacity-40">Classification</label>
                    <select className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-bold appearance-none">
                      <option className="bg-brand-surface">Lecture Hall</option>
                      <option className="bg-brand-surface">Research Lab</option>
                      <option className="bg-brand-surface">Administrative</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-mono uppercase tracking-[0.3em] opacity-40">Max Capacity</label>
                    <input type="number" placeholder="150" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-bold" />
                  </div>
                </div>

                <div className="pt-4">
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit" 
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-5 rounded-2xl font-black shadow-2xl shadow-blue-500/40 uppercase tracking-widest text-sm"
                  >
                    Register Node
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
