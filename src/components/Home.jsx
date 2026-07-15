import React, { useState, useEffect } from 'react';
import { Swords, Zap, Shield, Trophy, ChevronRight, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = ({ onEnterArena, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="bg-white font-body text-on-surface selection:bg-orange-500 selection:text-white overflow-x-hidden min-h-screen">
      {/* Navigation */}
      <nav className="bg-white/95 backdrop-blur-sm flex justify-between items-center w-full px-4 sm:px-6 py-3 sm:py-4 fixed top-0 z-50 border-b-2 border-slate-900 shadow-[4px_4px_0px_0px_#1E293B]">
        <div className="text-sm sm:text-xl md:text-2xl font-black text-slate-900 italic font-['Space_Grotesk'] uppercase tracking-tighter flex items-center gap-1.5">
          <Swords size={20} className="text-orange-600 sm:w-6 sm:h-6 md:w-7 md:h-7" />
          <span className="hidden sm:inline">TIC-TAC-TOE AI ARENA</span>
          <span className="sm:hidden">TTT ARENA</span>
        </div>
        
        {/* Desktop nav links */}
        <div className="hidden md:flex gap-8 items-center h-full">
          <button 
            className="font-headline uppercase tracking-tighter transition-colors duration-75 text-orange-600 border-b-2 border-orange-600 py-1 font-bold"
          >
            HOME
          </button>
          <button 
            onClick={onEnterArena}
            className="font-headline uppercase tracking-tighter transition-colors duration-75 text-slate-900 hover:text-orange-600 py-1 font-bold"
          >
            PLAY
          </button>
          <button 
            onClick={() => onNavigate('about')}
            className="font-headline uppercase tracking-tighter transition-colors duration-75 text-slate-900 hover:text-orange-600 py-1 font-bold"
          >
            ABOUT
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile hamburger button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5 border-2 border-slate-900 bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            <span className={`block w-4 h-0.5 bg-slate-900 transition-all duration-200 ${mobileMenuOpen ? 'rotate-45 translate-y-1' : ''}`}></span>
            <span className={`block w-4 h-0.5 bg-slate-900 transition-all duration-200 ${mobileMenuOpen ? 'opacity-0' : ''}`}></span>
            <span className={`block w-4 h-0.5 bg-slate-900 transition-all duration-200 ${mobileMenuOpen ? '-rotate-45 -translate-y-1' : ''}`}></span>
          </button>

          <button 
            onClick={onEnterArena}
            className="bg-[#EA580C] text-white border-2 border-slate-900 font-['Space_Grotesk'] font-bold text-xs sm:text-sm px-4 sm:px-6 py-1.5 sm:py-2 shadow-[2px_2px_0px_0px_#1E293B] sm:shadow-[4px_4px_0px_0px_#1E293B] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-75"
          >
            START NOW
          </button>
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="fixed top-[54px] sm:top-[62px] left-0 right-0 z-40 md:hidden bg-white border-b-2 border-slate-900 shadow-[0_4px_0px_0px_#1E293B] px-4 py-3">
          <div className="flex flex-col gap-1">
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="text-left px-3 py-2 font-headline uppercase tracking-tighter text-orange-600 font-bold text-sm bg-orange-50 border-l-4 border-orange-600"
            >
              HOME
            </button>
            <button 
              onClick={() => { onEnterArena(); setMobileMenuOpen(false); }}
              className="text-left px-3 py-2 font-headline uppercase tracking-tighter text-slate-900 hover:text-orange-600 hover:bg-orange-50 font-bold text-sm border-l-4 border-transparent hover:border-orange-600 transition-all"
            >
              PLAY
            </button>
            <button 
              onClick={() => { onNavigate('about'); setMobileMenuOpen(false); }}
              className="text-left px-3 py-2 font-headline uppercase tracking-tighter text-slate-900 hover:text-orange-600 hover:bg-orange-50 font-bold text-sm border-l-4 border-transparent hover:border-orange-600 transition-all"
            >
              ABOUT
            </button>
          </div>
        </div>
      )}

      <main className="mt-[74px]">
        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex items-center overflow-hidden border-b-2 border-slate-900 bg-white">
          <div className="absolute inset-0 grid-pattern pointer-events-none"></div>
          <div className="absolute inset-0 scanline pointer-events-none opacity-20"></div>
          
          <motion.div 
            animate={{ rotate: [0, 360] }} 
            transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
            className="absolute -right-64 -top-64 w-[600px] h-[600px] border-2 border-orange-200/20 rounded-full pointer-events-none"
          />

          <div className="container mx-auto px-6 relative z-10 grid md:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl"
            >
              <div className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-1.5 font-label text-xs tracking-widest mb-6 uppercase">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                GENLAYER NETWORK: ONLINE
              </div>
              <h1 className="font-headline font-black text-6xl md:text-8xl leading-[0.9] tracking-tighter text-slate-900 mb-8 uppercase italic">
                PROMPT.<br/>STRATEGIZE.<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-500">PLAY.</span>
              </h1>
              <p className="text-xl md:text-2xl text-slate-600 font-medium mb-10 max-w-lg leading-tight border-l-4 border-orange-600 pl-6">
                Submit your AI playstyle strategy, stake GEN tokens, and let the contract simulate the battle live!
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onEnterArena}
                  className="bg-[#EA580C] text-white border-2 border-slate-900 font-headline font-black text-xl px-10 py-5 shadow-[6px_6px_0px_0px_#1E293B] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all uppercase tracking-tight flex items-center gap-3 justify-center group"
                >
                  ENTER ARENA
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onNavigate('about')}
                  className="bg-white text-slate-900 border-2 border-slate-900 font-headline font-black text-xl px-10 py-5 shadow-[6px_6px_0px_0px_#1E293B] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all uppercase tracking-tight hover:bg-slate-50"
                >
                  HOW IT WORKS
                </motion.button>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hidden md:block relative"
            >
              <div className="border-4 border-slate-900 bg-white p-6 shadow-[12px_12px_0px_0px_#EA580C] flex flex-col justify-center items-center select-none">
                <div className="text-4xl font-headline font-black mb-4">TACTICAL SIMULATOR</div>
                <div className="grid grid-cols-3 gap-2 w-64 h-64 border-4 border-slate-900 bg-slate-100 p-2">
                  {['X', ' ', 'O', ' ', 'X', ' ', ' ', 'O', 'X'].map((mark, i) => (
                    <div 
                      key={i} 
                      className={`border border-slate-400 bg-white flex items-center justify-center font-headline font-black text-4xl
                        ${mark === 'X' ? 'text-orange-600' : 'text-slate-900'}`}
                    >
                      {mark}
                    </div>
                  ))}
                </div>
                <div className="mt-6 font-mono text-[10px] text-slate-500 uppercase tracking-widest">
                  RUNNING LLM MATCH SIMULATOR
                </div>
              </div>
              <motion.div 
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-6 -left-6 bg-white border-2 border-slate-900 p-4 shadow-[4px_4px_0px_0px_#1E293B]"
              >
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 bg-green-500 animate-pulse rounded-sm"></span>
                  <span className="font-headline font-bold text-slate-900 uppercase">SIMULATOR READY</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Live Stats Ticker */}
        <section className="bg-slate-900 text-white border-b-2 border-slate-900 py-4 overflow-hidden whitespace-nowrap">
          <div className="flex animate-marquee gap-24 items-center">
            <div className="flex gap-24 items-center shrink-0">
              <span className="font-headline font-bold text-xl uppercase flex items-center gap-4 italic tracking-widest">
                <Zap size={20} className="text-orange-500" />
                ON-CHAIN SIMULATION
              </span>
              <span className="font-headline font-bold text-xl uppercase flex items-center gap-4 italic tracking-widest">
                <Swords size={20} className="text-orange-500" />
                LLM BATTLE ARENA
              </span>
              <span className="font-headline font-bold text-xl uppercase flex items-center gap-4 italic tracking-widest">
                <Shield size={20} className="text-orange-500" />
                DETERMINISTIC VALIDATION
              </span>
              <span className="font-headline font-bold text-xl uppercase flex items-center gap-4 italic tracking-widest">
                <Trophy size={20} className="text-orange-500" />
                WIN STAKED GEN
              </span>
            </div>
            <div className="flex gap-24 items-center shrink-0">
              <span className="font-headline font-bold text-xl uppercase flex items-center gap-4 italic tracking-widest">
                <Zap size={20} className="text-orange-500" />
                ON-CHAIN SIMULATION
              </span>
              <span className="font-headline font-bold text-xl uppercase flex items-center gap-4 italic tracking-widest">
                <Swords size={20} className="text-orange-500" />
                LLM BATTLE ARENA
              </span>
              <span className="font-headline font-bold text-xl uppercase flex items-center gap-4 italic tracking-widest">
                <Shield size={20} className="text-orange-500" />
                DETERMINISTIC VALIDATION
              </span>
              <span className="font-headline font-bold text-xl uppercase flex items-center gap-4 italic tracking-widest">
                <Trophy size={20} className="text-orange-500" />
                WIN STAKED GEN
              </span>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-24 px-6 bg-[#fafafa]">
          <div className="container mx-auto max-w-6xl">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-16"
            >
              <span className="font-label text-orange-600 font-bold tracking-[0.3em] text-xs mb-3 block uppercase">THE BATTLEFLOW</span>
              <h2 className="font-headline font-black text-4xl md:text-5xl uppercase italic tracking-tighter text-slate-900">HOW IT WORKS</h2>
              <div className="w-24 h-1.5 bg-orange-600 mt-4"></div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { step: '01', title: 'STRATEGIZE & STAKE', desc: 'Create a game by describing your AI playing strategy in plain English (e.g. corner priority, blocking forks) and stake GEN tokens.', icon: Swords, accent: 'bg-orange-600' },
                { step: '02', title: 'MATCH PREPARATION', desc: 'An opponent joins by typing their own custom strategy and matching your GEN stake amount.', icon: Shield, accent: 'bg-blue-600' },
                { step: '03', title: 'WATCH BATTLE LIVE', desc: 'The contract triggers the GenLayer validator consensus to run the turn-by-turn game. Watch the replay live on-chain with AI commentator feeds!', icon: Trophy, accent: 'bg-emerald-600' },
              ].map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.15 }}
                  className="bg-white border-2 border-slate-900 p-8 shadow-[6px_6px_0px_0px_#1E293B] hover:shadow-[8px_8px_0px_0px_#EA580C] transition-all duration-200 group relative overflow-hidden"
                >
                  <div className={`absolute top-0 right-0 ${item.accent} text-white w-14 h-14 flex items-center justify-center font-headline font-black text-lg border-l-2 border-b-2 border-slate-900`}>
                    {item.step}
                  </div>
                  <div className="w-14 h-14 bg-slate-900 text-white flex items-center justify-center mb-6 group-hover:bg-orange-600 transition-colors">
                    <item.icon size={28} />
                  </div>
                  <h3 className="font-headline font-black text-2xl mb-3 uppercase tracking-tighter">{item.title}</h3>
                  <p className="text-slate-600 leading-relaxed text-sm">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 px-6 bg-slate-900 text-white border-y-2 border-slate-900">
          <div className="container mx-auto max-w-5xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'Blockchain', value: 'GenLayer', sub: 'STUDIONET ONLY' },
                { label: 'Engine', value: 'LLM VM', sub: 'DECIDED BY AI PROMPTS' },
                { label: 'Protection', value: '100% Rules', sub: 'VALIDATOR GAME CHECKS' },
                { label: 'Platform Fee', value: '0%', sub: 'FREE TO PLAY' },
              ].map((stat, idx) => (
                <motion.div 
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="text-center p-6 border border-slate-700 hover:border-orange-600 transition-colors"
                >
                  <div className="font-headline font-black text-3xl md:text-4xl text-orange-500 mb-1">{stat.value}</div>
                  <div className="font-headline font-bold text-sm uppercase tracking-wider mb-1">{stat.label}</div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-widest">{stat.sub}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 px-6 bg-[#fafafa] relative">
          <div className="absolute inset-0 grid-pattern pointer-events-none opacity-5"></div>
          <div className="container mx-auto relative z-10">
            <motion.div 
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="bg-white border-4 border-slate-900 p-12 md:p-20 shadow-[16px_16px_0px_0px_#EA580C] text-center max-w-4xl mx-auto relative overflow-hidden"
            >
              <h2 className="font-headline font-black text-5xl md:text-7xl uppercase italic tracking-tighter mb-4 text-slate-900">
                ENTER THE<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-500">ARENA</span>
              </h2>
              <p className="text-lg text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed uppercase font-medium">
                Submit strategies. Fight for glory on-chain.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-6">
                <motion.button 
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onEnterArena}
                  className="bg-[#EA580C] text-white border-2 border-slate-900 font-headline font-black text-xl px-12 py-5 shadow-[6px_6px_0px_0px_#1E293B] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all uppercase tracking-tight flex items-center gap-3 justify-center group"
                >
                  START NOW
                  <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white border-t-2 border-slate-900 w-full px-6 py-12">
        <div className="container mx-auto max-w-6xl flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start">
            <div className="text-xl font-black font-headline uppercase tracking-tighter flex items-center gap-2">
              <Swords size={20} className="text-orange-600" />
              TIC-TAC-TOE AI ARENA
            </div>
            <p className="font-['Space_Grotesk'] text-xs text-slate-500 mt-2">©2026 AI ARENA. POWERED BY GENLAYER.</p>
          </div>
          <div className="flex gap-8">
            <a onClick={() => onNavigate('arena')} className="font-['Space_Grotesk'] text-xs uppercase text-slate-400 hover:text-orange-500 transition-all duration-150 cursor-pointer font-bold">ARENA</a>
            <a onClick={() => onNavigate('about')} className="font-['Space_Grotesk'] text-xs uppercase text-slate-400 hover:text-orange-500 transition-all duration-150 cursor-pointer font-bold">ABOUT</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
