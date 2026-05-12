/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RefreshCw, 
  Coffee, 
  Brain, 
  Settings, 
  Plus, 
  CheckCircle2, 
  Trash2,
  Bell,
  BellOff
} from 'lucide-react';

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

interface Task {
  id: string;
  text: string;
  completed: boolean;
}

const MODES: Record<TimerMode, { label: string; duration: number; color: string; icon: any }> = {
  work: { 
    label: '專注', 
    duration: 25 * 60, 
    color: 'bg-orange-500', 
    icon: Brain 
  },
  shortBreak: { 
    label: '短休', 
    duration: 5 * 60, 
    color: 'bg-emerald-500', 
    icon: Coffee 
  },
  longBreak: { 
    label: '長休', 
    duration: 15 * 60, 
    color: 'bg-blue-500', 
    icon: Coffee 
  },
};

export default function App() {
  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(MODES.work.duration);
  const [isActive, setIsActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  
  // Tasks state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');

  // Date for header
  const today = new Date().toLocaleDateString('zh-TW', { weekday: 'long', month: 'long', day: 'numeric' });

  // Timer logic
  useEffect(() => {
    let interval: number | undefined;

    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      handleTimerComplete();
      if (mode === 'work') setSessionsCompleted(prev => prev + 1);
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode]);

  const handleTimerComplete = () => {
    if (soundEnabled) {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.play().catch(e => console.log('Audio playback failed', e));
    }
  };

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = useCallback(() => {
    setIsActive(false);
    setTimeLeft(MODES[mode].duration);
  }, [mode]);

  const switchMode = (newMode: TimerMode) => {
    setMode(newMode);
    setIsActive(false);
    setTimeLeft(MODES[newMode].duration);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (timeLeft / MODES[mode].duration) * 100;

  // Task Handlers
  const addTask = (e: FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    const newTask: Task = {
      id: crypto.randomUUID(),
      text: newTaskText,
      completed: false,
    };
    setTasks([newTask, ...tasks]);
    setNewTaskText('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const activeTaskCount = tasks.filter(t => !t.completed).length;
  const completedTaskCount = tasks.filter(t => t.completed).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 flex flex-col items-center">
      <div className="w-full max-w-6xl flex flex-col gap-6">
        {/* Header Section */}
        <header className="flex justify-between items-end mb-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              FOCUSFLOW <span className="text-emerald-500 text-xs px-2 py-0.5 bg-emerald-500/10 rounded border border-emerald-500/20 uppercase tracking-widest font-black">Pro</span>
            </h1>
            <p className="text-slate-500 text-sm mt-1">{today} • 第 {sessionsCompleted} 次循環</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center hover:bg-slate-800 transition-colors text-slate-400"
            >
              {soundEnabled ? <Bell size={18} /> : <BellOff size={18} />}
            </button>
            <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-xs font-medium uppercase tracking-wider flex items-center gap-2">
              狀態: <span className="text-emerald-400">{MODES[mode].label}中</span>
            </div>
          </div>
        </header>

        {/* Main Bento Grid */}
        <div className="grid grid-cols-12 gap-6">
          
          {/* Primary Timer Card */}
          <div className="col-span-12 lg:col-span-8 bento-card flex flex-col items-center justify-center relative overflow-hidden min-h-[500px]">
            {/* Progress Bar Top */}
            <div className="absolute top-0 left-0 w-full h-1 bg-slate-800">
              <motion.div 
                initial={{ width: '0%' }}
                animate={{ width: `${100 - progress}%` }}
                className="h-full bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)] emerald-glow" 
              />
            </div>

            {/* Mode Indicator Overlay */}
            <div className="absolute top-8 flex gap-2 p-1 bg-slate-950/50 backdrop-blur-md rounded-2xl border border-slate-800">
              {(Object.keys(MODES) as TimerMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => switchMode(m)}
                  className={`py-1.5 px-4 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all ${
                    mode === m 
                      ? 'bg-emerald-500 text-slate-950' 
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {MODES[m].label}
                </button>
              ))}
            </div>
            
            <div className="timer-text text-[150px] sm:text-[180px] mb-8">
              {formatTime(timeLeft)}
            </div>
            
            <div className="flex gap-6 items-center">
              <button 
                onClick={toggleTimer}
                className="w-20 h-20 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center hover:scale-105 transition-transform active:scale-95 shadow-lg shadow-emerald-500/20"
              >
                {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
              </button>
              <button 
                onClick={resetTimer}
                className="px-8 py-4 rounded-full border border-slate-700 text-slate-300 font-semibold hover:bg-slate-800 transition-colors uppercase text-xs tracking-widest"
              >
                重設循環
              </button>
            </div>

            <div className="absolute bottom-8 left-12 flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-700'}`}></div>
              <span className="text-[10px] text-slate-500 font-mono tracking-[0.2em] uppercase font-bold">
                {isActive ? 'Deep Flow Active' : 'Standby Mode'}
              </span>
            </div>
          </div>

          {/* Task Queue Card */}
          <div className="col-span-12 lg:col-span-4 bento-card flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">我的任務</h3>
              <span className="text-[10px] font-bold bg-slate-800 px-2.5 py-1 rounded-full text-slate-300">{tasks.length} 項目</span>
            </div>

            <form onSubmit={addTask} className="relative mb-6">
              <input
                type="text"
                placeholder="新增任務..."
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
              />
              <button type="submit" className="absolute right-2 top-1.5 p-1.5 bg-emerald-500 text-slate-950 rounded-xl hover:bg-emerald-400 transition-colors">
                <Plus size={20} />
              </button>
            </form>

            <div className="space-y-3 flex-grow overflow-y-auto max-h-[300px] scrollbar-hide">
              <AnimatePresence initial={false}>
                {tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`p-4 rounded-2xl border transition-all flex items-center gap-4 group ${
                      task.completed 
                        ? 'bg-slate-900 border-slate-800 opacity-50' 
                        : 'bg-slate-800/20 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <button 
                      onClick={() => toggleTask(task.id)}
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${
                        task.completed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-700 group-hover:border-slate-600'
                      }`}
                    >
                      {task.completed && <CheckCircle2 size={12} className="text-slate-950" />}
                    </button>
                    <div className="flex-1">
                      <p className={`text-sm font-semibold transition-all ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {task.text}
                      </p>
                    </div>
                    <button 
                      onClick={() => deleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>

              {tasks.length === 0 && (
                <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed border-slate-800 rounded-3xl text-slate-600">
                  <p className="text-xs uppercase tracking-widest font-bold">尚無任務</p>
                </div>
              )}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="col-span-12 md:col-span-3 bento-card bento-card-hover flex flex-col justify-between group">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">專注進度</p>
            <div>
              <div className="text-4xl font-bold text-white mb-2 tabular-nums">
                {sessionsCompleted} <span className="text-sm font-medium text-slate-500 uppercase tracking-widest">Sessions</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((sessionsCompleted / 8) * 100, 100)}%` }}
                  className="h-full bg-emerald-500"
                />
              </div>
              <p className="text-[10px] text-emerald-500 mt-2 font-bold uppercase tracking-widest">目標: 8 Sessions</p>
            </div>
          </div>

          <div className="col-span-12 md:col-span-3 bento-card bento-card-hover flex flex-col justify-between">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">任務完成率</p>
            <div className="flex items-end gap-3">
              <div className="text-5xl font-black text-white tabular-nums">
                {tasks.length > 0 ? Math.round((completedTaskCount / tasks.length) * 100) : 0}%
              </div>
              <div className="flex gap-1 pb-2">
                {[1, 2, 3, 4].map(i => (
                  <motion.div 
                    key={i}
                    animate={{ height: [8, 24, 16, 20][i-1] }}
                    className="w-1 bg-emerald-500 rounded-full"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Quick Settings / Session Info */}
          <div className="col-span-12 md:col-span-6 bento-card bento-card-hover flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center text-emerald-500 shadow-inner">
                <Brain size={28} />
              </div>
              <div>
                <p className="text-sm font-black text-white uppercase tracking-widest">Deep Work Mode</p>
                <p className="text-xs text-slate-500">當前專注階段設定: 25分鐘</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">總完成任務</p>
                <p className="text-lg font-bold text-white">{completedTaskCount}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-sky-500 flex items-center justify-center font-black text-slate-950 text-xs">
                FF
              </div>
            </div>
          </div>
        </div>

        <footer className="mt-8 flex justify-between items-center text-slate-600 text-[10px] font-bold uppercase tracking-[0.3em]">
          <span>© 2026 FOCUSFLOW COLLECTIVE</span>
          <div className="flex gap-6">
            <span className="hover:text-emerald-500 cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-emerald-500 cursor-pointer transition-colors">System Status: Online</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
