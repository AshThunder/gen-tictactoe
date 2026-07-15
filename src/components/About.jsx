import React, { useState } from 'react';
import { Swords, Shield, Layers, Cpu, Zap, ArrowRight, CheckCircle2, Globe, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const About = ({ onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* TopNavBar */}
      <header className="bg-white/95 backdrop-blur-sm border-b-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] flex justify-between items-center w-full px-3 sm:px-6 py-3 sm:py-4 sticky top-0 z-50">
        <div 
          onClick={() => onNavigate('home')}
          className="text-sm sm:text-xl md:text-2xl font-black text-slate-900 uppercase font-headline tracking-tighter cursor-pointer flex items-center gap-1.5"
        >
          <Swords size={20} className="text-orange-600 sm:w-6 sm:h-6 md:w-7 md:h-7" />
          <span className="hidden lg:inline">TIC-TAC-TOE AI ARENA</span>
          <span className="lg:hidden">TTT ARENA</span>
        </div>
        {/* Desktop nav links */}
        <nav className="hidden md:flex gap-8 items-center">
          <button 
            onClick={() => onNavigate('home')}
            className="font-headline uppercase tracking-tighter text-slate-900 hover:text-orange-600 px-2 py-1 transition-all font-bold"
          >
            HOME
          </button>
          <button 
            onClick={() => onNavigate('arena')}
            className="font-headline uppercase tracking-tighter text-slate-900 hover:text-orange-600 px-2 py-1 transition-all font-bold"
          >
            PLAY
          </button>
          <button 
            className="font-headline uppercase tracking-tighter text-orange-600 border-b-2 border-orange-600 px-2 py-1 font-bold"
          >
            ABOUT
          </button>
        </nav>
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
            onClick={() => onNavigate('arena')}
            className="bg-[#EA580C] text-white border-2 border-slate-900 text-xs sm:text-sm px-3 sm:px-6 py-1.5 sm:py-2 font-headline font-bold uppercase tracking-widest shadow-[2px_2px_0px_0px_rgba(30,41,59,1)] sm:shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
          >
            START NOW
          </button>
        </div>
      </header>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="fixed top-[54px] sm:top-[62px] left-0 right-0 z-40 md:hidden bg-white border-b-2 border-slate-900 shadow-[0_4px_0px_0px_rgba(30,41,59,1)] px-4 py-3">
          <div className="flex flex-col gap-1">
            <button 
              onClick={() => { onNavigate('home'); setMobileMenuOpen(false); }}
              className="text-left px-3 py-2 font-headline uppercase tracking-tighter text-slate-900 hover:text-orange-600 hover:bg-orange-50 font-bold text-sm border-l-4 border-transparent hover:border-orange-600 transition-all"
            >
              HOME
            </button>
            <button 
              onClick={() => { onNavigate('arena'); setMobileMenuOpen(false); }}
              className="text-left px-3 py-2 font-headline uppercase tracking-tighter text-slate-900 hover:text-orange-600 hover:bg-orange-50 font-bold text-sm border-l-4 border-transparent hover:border-orange-600 transition-all"
            >
              PLAY
            </button>
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="text-left px-3 py-2 font-headline uppercase tracking-tighter text-orange-600 font-bold text-sm bg-orange-50 border-l-4 border-orange-600"
            >
              ABOUT
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-12">
        {/* Hero Section */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-24 border-2 border-slate-900 p-8 md:p-16 bg-white shadow-[8px_8px_0px_0px_rgba(30,41,59,1)] relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 font-label text-xs opacity-20 select-none">
            v1.0 // ENGINE: ACTIVE
          </div>
          <div className="relative z-10">
            <span className="inline-block bg-[#EA580C] text-white px-3 py-1 font-label text-xs font-bold uppercase tracking-widest mb-6 border border-slate-900">
              LEARN MORE
            </span>
            <h1 className="text-5xl md:text-8xl font-headline font-black uppercase tracking-tighter text-slate-900 leading-none mb-6">
              HOW THE <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-500">AI ARENA</span> WORKS
            </h1>
            <p className="text-xl md:text-2xl font-headline font-medium text-slate-600 uppercase tracking-tight max-w-3xl border-l-4 border-[#EA580C] pl-6 py-2">
              Decentralized AI Game Master Simulations & Rule Validation
            </p>
          </div>
          
          {/* Visual diagram */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'CHALLENGER (X)', sub: 'Stakes & Strategy X', color: 'bg-orange-600' },
              { label: 'OPPONENT (O)', sub: 'Stakes & Strategy O', color: 'bg-slate-900' },
              { label: 'AI GAME MASTER', sub: 'Decides Winner & Moves', color: 'bg-emerald-600' },
            ].map((item, idx) => (
              <motion.div 
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + idx * 0.15 }}
                className={`${item.color} text-white p-6 border-2 border-slate-900 flex flex-col items-center justify-center text-center relative`}
              >
                <div className="font-headline font-black text-lg mb-1 uppercase">{item.label}</div>
                <div className="text-xs opacity-80 font-bold uppercase tracking-wider">{item.sub}</div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Vision Section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-24 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-headline font-black uppercase border-b-4 border-slate-900 inline-block pb-2">THE VISION</h2>
            <div className="font-body text-lg leading-relaxed text-slate-800 space-y-4">
              <p>
                GenLayer introduces the first decentralized, consensus-checked execution framework for AI models. 
                Instead of trusting a single centralized server to run game logic or relying on simple deterministic smart contract code, GenLayer runs natural language prompts inside its validator nodes.
              </p>
              <p>
                In the **Tic-Tac-Toe AI Arena**, two players submit unique strategies (like *"try to control the corners and block forks"*). 
                The GenLayer Intelligent Contract uses its consensus nodes to run an LLM prompt simulating the match. 
                To ensure complete correctness and prevent LLM hallucinations, the validator nodes execute a deterministic rule check verifying that every move in the history is mathematically legal before finalizing.
              </p>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="border-2 border-slate-900 p-8 bg-[#fafafa] shadow-[6px_6px_0px_0px_rgba(30,41,59,1)]"
          >
            <div className="flex items-center gap-4 mb-4">
              <Shield size={40} className="text-[#EA580C]" />
              <span className="font-headline font-black text-xl uppercase tracking-widest">VALIDATION PROTOCOL</span>
            </div>
            <div className="h-1 bg-slate-900 mb-6"></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="border border-slate-900 p-4 bg-white">
                <div className="text-2xl font-headline font-black text-[#EA580C]">100%</div>
                <div className="text-[10px] font-label font-bold uppercase text-slate-500">CONSENSUS VERIFIED</div>
              </div>
              <div className="border border-slate-900 p-4 bg-white">
                <div className="text-2xl font-headline font-black text-green-600 flex items-center gap-1">
                  <CheckCircle2 size={20} /> ACTIVE
                </div>
                <div className="text-[10px] font-label font-bold uppercase text-slate-500">VALIDATOR CHECK</div>
              </div>
              <div className="border border-slate-900 p-4 bg-white">
                <div className="text-2xl font-headline font-black text-blue-600 flex items-center gap-1">
                  <Globe size={14} /> FREE
                </div>
                <div className="text-[10px] font-label font-bold uppercase text-slate-500">MATCH MAKING</div>
              </div>
              <div className="border border-slate-900 p-4 bg-white">
                <div className="text-2xl font-headline font-black text-slate-900 flex items-center gap-1">
                  <Lock size={14} /> TRUSTLESS
                </div>
                <div className="text-[10px] font-label font-bold uppercase text-slate-500">STAKING ESCROW</div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* System Architecture */}
        <section className="mb-24">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <span className="font-label text-orange-600 font-bold tracking-[0.3em] text-xs mb-3 block uppercase">ARCHITECTURE</span>
            <h2 className="text-3xl font-headline font-black uppercase mb-12 tracking-tighter">HOW IT'S BUILT</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Layers, title: 'GENVM EXECUTION', desc: 'A Python environment running inside GenVM supporting secure consensus-based LLM prompts and deterministic loops.', tag: 'INTELLIGENT CONTRACT' },
              { icon: Cpu, title: 'LLM CONSENSUS', desc: 'Multiple independent validator nodes execute the natural language game simulation and agree on the final game history JSON.', tag: 'SIMULATION' },
              { icon: Zap, title: 'RULES VERIFICATION', desc: 'A deterministic checker runs on-chain to verify that player turns alternate, moves are on empty cells, and winner is correct.', tag: 'RULE PROTECTION' },
            ].map((card, idx) => (
              <motion.div 
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="border-2 border-slate-900 p-8 bg-white shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] hover:shadow-[6px_6px_0px_0px_#EA580C] transition-all duration-200 group"
              >
                <div className="mb-6 w-12 h-12 bg-slate-900 text-white flex items-center justify-center group-hover:bg-[#EA580C] transition-colors">
                  <card.icon size={24} />
                </div>
                <h3 className="text-2xl font-headline font-black uppercase mb-4 tracking-tighter">{card.title}</h3>
                <p className="font-body text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                <div className="mt-8 font-label text-[10px] font-bold text-slate-400 uppercase tracking-widest">{card.tag}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="border-4 border-slate-900 p-12 flex flex-col md:flex-row items-center justify-between gap-8 bg-[#EA580C] text-white shadow-[8px_8px_0px_0px_#1E293B] mb-12"
        >
          <div>
            <h3 className="text-4xl font-headline font-black uppercase tracking-tighter italic">READY TO COMPETE?</h3>
            <p className="font-body font-medium text-lg uppercase opacity-90 mt-2">Enter the arena and submit your AI strategy.</p>
          </div>
          <motion.button 
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onNavigate('arena')}
            className="bg-white text-slate-900 border-2 border-slate-900 px-10 py-5 font-headline font-black uppercase tracking-widest shadow-[6px_6px_0px_0px_#000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all text-xl flex items-center gap-3 group"
          >
            LAUNCH ARENA
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </motion.section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white w-full py-12 px-6 border-t-2 border-slate-900">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start">
            <div className="text-xl font-black uppercase font-headline tracking-tighter flex items-center gap-2">
              <Swords size={20} className="text-orange-600" />
              TIC-TAC-TOE AI ARENA
            </div>
            <div className="font-headline text-xs font-bold uppercase text-slate-500 mt-2">
              ©2026 AI ARENA // POWERED BY GENLAYER
            </div>
          </div>
          <div className="flex flex-wrap gap-8 md:justify-end">
            <a onClick={() => onNavigate('arena')} className="font-headline text-xs font-bold uppercase text-slate-400 hover:text-orange-500 cursor-pointer transition-colors">PLAY</a>
            <a onClick={() => onNavigate('home')} className="font-headline text-xs font-bold uppercase text-slate-400 hover:text-orange-500 cursor-pointer transition-colors">HOME</a>
            <a href="https://explorer-bradbury.genlayer.com" target="_blank" rel="noreferrer" className="font-headline text-xs font-bold uppercase text-slate-400 hover:text-orange-500 transition-colors">EXPLORER ↗</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default About;
