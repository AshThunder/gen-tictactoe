import React, { useState, useEffect, useRef } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt, usePublicClient, useSwitchChain } from 'wagmi';
import { Swords, Info, Trophy, AlertCircle, PlusCircle, TerminalSquare, XCircle, DollarSign, Lock, Clock, Loader2, Download, Play, Pause, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { parseEther, formatEther } from 'viem';
import html2canvas from 'html2canvas';
import { CONTRACT_ADDRESSES, getGenClient, CONTRACT_SUPPORTS_BALANCE } from '../services/genlayer';
import { TICTACTOE_ABI } from '../services/abi';
import Avatar from './Avatar';
import { useToast } from './Toast';
import ActivityFeed from './ActivityFeed';

const CountdownTimer = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState(Math.max(0, Math.floor(targetDate - Date.now() / 1000)));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (timeLeft <= 0) return <span className="text-xs font-black text-red-600 animate-pulse">EXPIRED</span>;

  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;
  return (
    <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-1 border border-slate-200">
      ⏱️ {m}:{s.toString().padStart(2, '0')}
    </span>
  );
};

const Arena = ({ onBackToHome, onNavigate }) => {
  const { address, isConnected, connector, chainId } = useAccount();
  const [isSnapConnecting, setIsSnapConnecting] = useState(false);
  const [snapStatus, setSnapStatus] = useState('NOT_CONNECTED'); // 'NOT_CONNECTED', 'CONNECTING', 'CONNECTED', 'ERROR'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isMetaMaskWallet = isConnected && (connector?.id === 'metaMask' || connector?.name?.toLowerCase().includes('metamask'));

  const publicClient = usePublicClient();
  const { switchChain } = useSwitchChain();
  const [games, setGames] = useState([]);
  const [virtualBalance, setVirtualBalance] = useState('0');
  const [activeTab, setActiveTab] = useState('AVAILABLE');
  const [matchingGameId, setMatchingGameId] = useState(null);
  const [matchingStrategy, setMatchingStrategy] = useState('');
  const [rpcStatus, setRpcStatus] = useState('Checking...');
  const [loading, setLoading] = useState(false);
  const [nextGameId, setNextGameId] = useState(0n);
  const [pendingActionIds, setPendingActionIds] = useState(new Set());
  const [viewingGameId, setViewingGameId] = useState(null);
  
  // Playback state
  const [playbackIndex, setPlaybackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1500); // ms per step
  
  const { addToast } = useToast();
  const cardRef = useRef(null);
  const playbackIntervalRef = useRef(null);

  const currentContractAddress = chainId && CONTRACT_ADDRESSES[chainId] ? CONTRACT_ADDRESSES[chainId] : CONTRACT_ADDRESSES[61999];

  const downloadCard = async (gameId) => {
    if (!cardRef.current) return;
    try {
      const canvas = await html2canvas(cardRef.current, {
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        scale: 2,
      });
      const link = document.createElement('a');
      link.download = `tictactoe_arena_game_${gameId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      addToast("Battle card downloaded!", "success");
    } catch (err) {
      console.error("Failed to export card:", err);
      addToast("Failed to generate battle card.", "error");
    }
  };

  // Fetch games from contract via genlayer-js
  const fetchAllData = async () => {
    if (!currentContractAddress) return;
    setLoading(true);
    try {
      const client = getGenClient(chainId || 61999, address);
      const countBig = await client.readContract({
        address: currentContractAddress,
        functionName: 'get_next_game_id',
        args: [],
      });
      
      const count = Number(countBig || 0n);
      setNextGameId(countBig);

      const player = typeof address === 'string' && address.length === 42 && address.startsWith('0x') ? address : null;
      if (CONTRACT_SUPPORTS_BALANCE && player) {
        try {
          const vBalance = await client.readContract({
            address: currentContractAddress,
            functionName: 'get_balance',
            args: [player],
          });
          setVirtualBalance(vBalance?.toString() || '0');
        } catch (e) {
          console.warn('Could not fetch virtual balance:', e);
        }
      } else {
        setVirtualBalance('0');
      }

      const fetchedGames = [];
      // IDs start at 1. Fetch backwards to prioritize newer games.
      for (let i = count - 1; i >= 1; i--) {
        try {
          const game = await client.readContract({
            address: currentContractAddress,
            functionName: 'get_game',
            args: [BigInt(i)],
          });
          if (game && game.challenger !== '0x0000000000000000000000000000000000000000') {
            fetchedGames.push({ id: Number(i), ...game });
          }
          // Small delay to be polite to RPC
          await new Promise(r => setTimeout(r, 100));
        } catch (e) {
          console.error(`Error fetching game ${i}:`, e);
          if (e.message?.includes('LimitExceeded') || e.message?.includes('Server busy') || e.message?.includes('slots')) {
            await new Promise(r => setTimeout(r, 2000));
          }
        }
      }
      setGames(fetchedGames);
    } catch (err) {
      console.error("Critical fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    
    const checkRpc = async () => {
      try {
        const res = await fetch('https://studio.genlayer.com/api', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_blockNumber', params: [], id: 1 })
        });
        if (res.ok) setRpcStatus('ONLINE');
        else setRpcStatus('OFFLINE');
      } catch (e) {
        setRpcStatus('ERR_NOCORS');
      }
    };
    checkRpc();

    const interval = setInterval(() => {
      fetchAllData();
      checkRpc();
    }, 20000); 
    return () => clearInterval(interval);
  }, [currentContractAddress, chainId, address]);

  const [newStrategy, setNewStrategy] = useState('');
  const [newStake, setNewStake] = useState('10');
  const [newDeadline, setNewDeadline] = useState('1h');
  const [newCustomDate, setNewCustomDate] = useState('');
  const [txStatus, setTxStatus] = useState(null); 
  const [txHash, setTxHash] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [txJourney, setTxJourney] = useState(null);

  const TransactionJourney = ({ journey, hash }) => {
    if (!journey) return null;
    
    const steps = [
      { id: 'submission', label: '1. Transaction submission', value: journey.submission },
      { id: 'activation', label: '2. Activation', value: journey.activation },
      { id: 'proposal', label: '3. Leader proposal', value: journey.proposal },
      { id: 'voting', label: '4. Consensus Voting', value: journey.voting },
      { id: 'accepted', label: '5. Finalized / Accepted', value: journey.accepted }
    ];

    return (
      <div className="mt-4 pt-4 border-t-2 border-blue-900/10 space-y-4 text-left">
        <div className="text-[10px] font-black tracking-[0.2em] mb-4 text-blue-800/60 uppercase flex justify-between items-center">
          <span>Transaction Journey</span>
          {hash && <span className="font-mono opacity-40 lowercase tracking-normal">id: {hash.slice(0, 10)}...</span>}
        </div>
        <div className="relative pl-8 space-y-6">
          <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-blue-200"></div>
          
          {steps.map((step, idx) => {
            const isActive = step.value !== null;
            const isLatest = isActive && (idx === steps.length - 1 || steps[idx + 1].value === null);
            
            return (
              <div key={step.id} className="relative flex items-center justify-between group">
                <div className={`absolute -left-8 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-500 z-10 ${
                  isActive 
                    ? 'bg-blue-600 border-slate-900 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' 
                    : 'bg-white border-blue-200'
                }`}>
                  {isActive ? (
                    <div className="text-white"><Trophy size={12} /></div>
                  ) : (
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-100"></div>
                  )}
                </div>

                <div className="flex flex-col">
                  <span className={`text-[11px] font-black uppercase tracking-wider transition-opacity ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                    {step.label}
                  </span>
                  {isActive && typeof step.value === 'string' && (
                    <span className="text-[9px] font-bold text-blue-600 font-mono mt-0.5">
                      BLOCK: {step.value}
                    </span>
                  )}
                  {isActive && step.value === true && (
                    <span className="text-[9px] font-bold text-blue-600 uppercase mt-0.5">
                      {step.id === 'submission' ? 'SENT TO MEMPOOL' : 'VERIFIED'}
                    </span>
                  )}
                </div>

                {isActive && isLatest && step.id !== 'accepted' && (
                  <motion.div 
                    animate={{ opacity: [1, 0.4, 1] }} 
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="flex items-center gap-1.5"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-600 animate-ping"></div>
                    <span className="text-[9px] font-black text-orange-600 uppercase italic">
                      {step.id === 'submission' ? 'Awaiting Activation...' : 
                       step.id === 'activation' ? 'Awaiting Proposal...' :
                       step.id === 'proposal' ? 'Awaiting Consensus...' :
                       'Awaiting Finalization...'}
                    </span>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const pollTransaction = async (client, hash) => {
    setTxJourney({ submission: true, activation: null, proposal: null, voting: null, accepted: null });
    
    for (let i = 0; i < 240; i++) {
      try {
        const tx = await client.getTransaction({ hash });
        const nextJourney = { submission: true, activation: null, proposal: null, voting: null, accepted: null };
        
        if (tx.readStateBlockRange?.activationBlock) {
          nextJourney.activation = tx.readStateBlockRange.activationBlock.toString();
        }
        
        if (tx.readStateBlockRange?.proposalBlock) {
          nextJourney.proposal = tx.readStateBlockRange.proposalBlock.toString();
        }

        if (['COMMITTING', 'REVEALING', 'UNDETERMINED'].includes(tx.statusName)) {
          nextJourney.voting = true;
        }

        if (tx.statusName === 'ACCEPTED' || tx.statusName === 'FINALIZED') {
          nextJourney.voting = true;
          nextJourney.accepted = true;
          if (!nextJourney.activation) nextJourney.activation = "VERIFIED";
          if (!nextJourney.proposal) nextJourney.proposal = "VERIFIED";
          setTxJourney(nextJourney);
          return tx;
        }

        if (tx.statusName === 'LEADER_TIMEOUT' || tx.statusName === 'ERROR' || tx.statusName?.includes('ERROR')) {
          setTxJourney(null);
          throw new Error(`Transaction ${tx.statusName}`);
        }

        setTxJourney(nextJourney);
        await new Promise(r => setTimeout(r, 6000));
      } catch (e) {
        if (e.message?.includes('Transaction')) throw e;
        await new Promise(r => setTimeout(r, 6000));
      }
    }
    throw new Error("Transaction Leader Timeout");
  };

  const ensureValidNetwork = () => {
    if (!chainId) return null;
    if (chainId === 61999) return "studionet";
    
    addToast("Unsupported Network! Switch your wallet to GenLayer StudioNet.", "error");
    if (switchChain) {
      try { switchChain({ chainId: 61999 }); } catch (e) {}
    }
    return null;
  };

  const handleConnectSnap = async () => {
    const netName = ensureValidNetwork();
    if (!netName || !address) return;
    setSnapStatus('CONNECTING');
    setIsSnapConnecting(true);
    try {
      const client = getGenClient(chainId, address);
      await client.connect(netName);
      setSnapStatus('CONNECTED');
    } catch (e) {
      console.error("Snap connection failed:", e);
      setSnapStatus('ERROR');
      addToast("Failed to connect GenLayer Snap. Make sure MetaMask is unlocked.", "error");
    } finally {
      setIsSnapConnecting(false);
    }
  };

  // Auto-switch to StudioNet (61999) if connected to another network
  useEffect(() => {
    if (isConnected && chainId && chainId !== 61999 && switchChain) {
      try { switchChain({ chainId: 61999 }); } catch (e) {}
    }
  }, [isConnected, chainId, switchChain]);

  // Auto-connect GenLayer Snap once MetaMask is connected to StudioNet
  useEffect(() => {
    if (isConnected && isMetaMaskWallet && snapStatus === 'NOT_CONNECTED' && !isSnapConnecting && address && chainId === 61999) {
      handleConnectSnap();
    }
  }, [isConnected, isMetaMaskWallet, snapStatus, isSnapConnecting, chainId, address]);

  const handleCreateGame = async () => {
    const netName = ensureValidNetwork();
    if (!netName || !newStrategy || !newStake || !address) return;
    setIsCreating(false);
    setTxStatus('pending');
    setPendingActionIds(prev => new Set(prev).add('create'));

    try {
      const client = getGenClient(chainId, address);
      await client.connect(netName);

      const now = Math.floor(Date.now() / 1000);
      let deadlineTs = now;
      if (newDeadline === '5m') deadlineTs += 5 * 60;
      else if (newDeadline === '1h') deadlineTs += 60 * 60;
      else if (newDeadline === '1d') deadlineTs += 24 * 60 * 60;
      else if (newDeadline === '1w') deadlineTs += 7 * 24 * 60 * 60;
      else if (newDeadline === '1mo') deadlineTs += 30 * 24 * 60 * 60;
      else if (newDeadline === '2mo') deadlineTs += 60 * 24 * 60 * 60;
      else if (newDeadline === 'custom') {
        deadlineTs = Math.floor(new Date(newCustomDate).getTime() / 1000);
        if (isNaN(deadlineTs) || deadlineTs < now) deadlineTs = now;
      }

      const hash = await client.writeContract({
        address: currentContractAddress,
        functionName: 'create_game',
        args: [newStrategy, BigInt(deadlineTs)],
        value: parseEther(newStake),
      });

      setTxHash(hash);
      await pollTransaction(client, hash);
      
      setTxStatus('success');
      addToast("Game created successfully!", "success");
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete('create');
        return next;
      });
      setTimeout(() => {
        setTxStatus(null);
        setTxJourney(null);
      }, 5000);
      fetchAllData();
      setIsCreating(false);
      setNewStrategy('');
    } catch (err) {
      console.error("Create game error:", err);
      addToast("Failed to create game.", "error");
      setTxStatus('error');
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete('create');
        return next;
      });
    }
  };

  const handleMatchGame = async (gameId, stake, oppStrategy) => {
    const netName = ensureValidNetwork();
    if (!netName || !address) return;
    setMatchingGameId(null);
    setTxStatus('pending');
    setPendingActionIds(prev => new Set(prev).add(Number(gameId)));
    setActiveTab('MY BATTLES');
    
    try {
      const client = getGenClient(chainId, address);
      await client.connect(netName);

      const hash = await client.writeContract({
        address: currentContractAddress,
        functionName: 'match_game',
        args: [BigInt(gameId), oppStrategy],
        value: BigInt(stake),
      });

      setTxHash(hash);
      await pollTransaction(client, hash);
      
      setTxStatus('success');
      addToast("Matched battle successfully!", "success");
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete(Number(gameId));
        return next;
      });
      setTimeout(() => {
        setTxStatus(null);
        setTxJourney(null);
      }, 5000);
      fetchAllData();
    } catch (err) {
      console.error("Match game error:", err);
      addToast("Failed to match battle.", "error");
      setTxStatus('error');
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete(Number(gameId));
        return next;
      });
    }
  };

  const handleResolveAI = async (gameId) => {
    const netName = ensureValidNetwork();
    if (!netName || !address) return;
    setTxStatus('pending');
    setPendingActionIds(prev => new Set(prev).add(Number(gameId)));

    try {
      const client = getGenClient(chainId, address);
      await client.connect(netName);

      const hash = await client.writeContract({
        address: currentContractAddress,
        functionName: 'resolve_game',
        args: [BigInt(gameId)],
      });

      setTxHash(hash);
      await pollTransaction(client, hash);
      
      setTxStatus('success');
      addToast("Battle resolved by AI Game Master!", "success");
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete(Number(gameId));
        return next;
      });
      setTimeout(() => {
        setTxStatus(null);
        setTxJourney(null);
      }, 5000);
      fetchAllData();
    } catch (err) {
      console.error("Resolve error:", err);
      addToast("Failed to resolve game.", "error");
      setTxStatus('error');
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete(Number(gameId));
        return next;
      });
    }
  };

  const handleCancelGame = async (gameId) => {
    const netName = ensureValidNetwork();
    if (!netName || !address) return;
    setTxStatus('pending');
    setPendingActionIds(prev => new Set(prev).add(Number(gameId)));

    try {
      const client = getGenClient(chainId, address);
      await client.connect(netName);

      const hash = await client.writeContract({
        address: currentContractAddress,
        functionName: 'cancel_game',
        args: [BigInt(gameId)],
      });

      setTxHash(hash);
      await pollTransaction(client, hash);
      
      setTxStatus('success');
      addToast("Game cancelled. Stakes returned.", "success");
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete(Number(gameId));
        return next;
      });
      setTimeout(() => {
        setTxStatus(null);
        setTxJourney(null);
      }, 5000);
      fetchAllData();
    } catch (err) {
      console.error("Cancel error:", err);
      addToast("Failed to cancel game.", "error");
      setTxStatus('error');
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete(Number(gameId));
        return next;
      });
    }
  };

  const handleClaimWinnings = async (gameId) => {
    const netName = ensureValidNetwork();
    if (!netName || !address) return;
    setTxStatus('pending');
    setPendingActionIds(prev => new Set(prev).add(Number(gameId)));

    try {
      const client = getGenClient(chainId, address);
      await client.connect(netName);

      const hash = await client.writeContract({
        address: currentContractAddress,
        functionName: 'claim_winnings',
        args: [BigInt(gameId)],
      });

      setTxHash(hash);
      await pollTransaction(client, hash);
      
      setTxStatus('success');
      addToast("Claimed winnings successfully!", "success");
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete(Number(gameId));
        return next;
      });
      setTimeout(() => {
        setTxStatus(null);
        setTxJourney(null);
      }, 5000);
      fetchAllData();
    } catch (err) {
      console.error("Claim error:", err);
      addToast("Failed to claim winnings.", "error");
      setTxStatus('error');
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete(Number(gameId));
        return next;
      });
    }
  };

  const handleWithdrawBalance = async () => {
    const netName = ensureValidNetwork();
    if (!netName || !address) return;
    setTxStatus('pending');
    setPendingActionIds(prev => new Set(prev).add('withdraw'));

    try {
      const client = getGenClient(chainId, address);
      await client.connect(netName);

      const hash = await client.writeContract({
        address: currentContractAddress,
        functionName: 'withdraw_balance',
        args: [],
      });

      setTxHash(hash);
      await pollTransaction(client, hash);
      
      setTxStatus('success');
      addToast("Withdrawal successful!", "success");
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete('withdraw');
        return next;
      });
      setTimeout(() => {
        setTxStatus(null);
        setTxJourney(null);
      }, 5000);
      fetchAllData();
    } catch (err) {
      console.error("Withdrawal error:", err);
      addToast("Failed to withdraw balance.", "error");
      setTxStatus('error');
      setPendingActionIds(prev => {
        const next = new Set(prev);
        next.delete('withdraw');
        return next;
      });
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'OPEN': return { label: 'OPEN MATCH', color: 'bg-orange-600' };
      case 'MATCHED': return { label: 'IN BATTLE', color: 'bg-blue-600' };
      case 'RESOLVED': return { label: 'READY TO CLAIM', color: 'bg-green-600' };
      case 'CLAIMED': return { label: 'FINALIZED', color: 'bg-slate-500' };
      case 'CANCELLED': return { label: 'CANCELLED', color: 'bg-red-600' };
      default: return { label: status, color: 'bg-slate-400' };
    }
  };

  // Playback control helpers
  const selectedGame = games.find(g => g.id === viewingGameId);
  const parsedHistory = React.useMemo(() => {
    if (!selectedGame || !selectedGame.history_json) return [];
    try {
      return JSON.parse(selectedGame.history_json);
    } catch (e) {
      console.warn("Could not parse game history:", e);
      return [];
    }
  }, [selectedGame]);

  const activeBoard = React.useMemo(() => {
    if (parsedHistory.length === 0) return Array(9).fill(" ");
    const step = parsedHistory[playbackIndex];
    return step?.board || Array(9).fill(" ");
  }, [parsedHistory, playbackIndex]);

  // Handle Autoplay logic
  useEffect(() => {
    if (isPlaying && parsedHistory.length > 0) {
      playbackIntervalRef.current = setInterval(() => {
        setPlaybackIndex(prev => {
          if (prev >= parsedHistory.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, playbackSpeed);
    } else {
      clearInterval(playbackIntervalRef.current);
    }
    return () => clearInterval(playbackIntervalRef.current);
  }, [isPlaying, parsedHistory, playbackSpeed]);

  const handlePlayPause = () => {
    if (playbackIndex >= parsedHistory.length - 1) {
      setPlaybackIndex(0);
    }
    setIsPlaying(!isPlaying);
  };

  // Filtered games based on activeTab
  const filteredGames = games.filter(g => {
    const isPlayer = address && (g.challenger.toLowerCase() === address.toLowerCase() || g.opponent.toLowerCase() === address.toLowerCase());
    
    if (activeTab === 'AVAILABLE') {
      return g.status === 'OPEN';
    }
    if (activeTab === 'MY BATTLES') {
      return isPlayer && g.status !== 'CANCELLED';
    }
    if (activeTab === 'RESOLVED') {
      return g.status === 'RESOLVED' || g.status === 'CLAIMED';
    }
    return false;
  });

  const renderLeaderboard = () => {
    const stats = {};
    games.forEach(g => {
      if (g.status !== 'RESOLVED' && g.status !== 'CLAIMED') return;
      
      const winner = g.winner?.toLowerCase();
      const challenger = g.challenger?.toLowerCase();
      const opponent = g.opponent?.toLowerCase();
      if (!winner || winner === '0x0000000000000000000000000000000000000000') return;
      
      const loser = (winner === challenger) ? opponent : challenger;
      
      if (!stats[winner]) stats[winner] = { wins: 0, losses: 0, earned: 0n };
      stats[winner].wins += 1;
      stats[winner].earned += BigInt(g.stake) * 2n;

      if (loser && loser !== '0x0000000000000000000000000000000000000000') {
        if (!stats[loser]) stats[loser] = { wins: 0, losses: 0, earned: 0n };
        stats[loser].losses += 1;
      }
    });

    const sorted = Object.entries(stats).sort((a, b) => {
      if (b[1].wins !== a[1].wins) return b[1].wins - a[1].wins;
      return Number(b[1].earned - a[1].earned);
    });

    return (
      <div className="bg-white border-4 border-slate-900 p-8 shadow-[8px_8px_0px_0px_#EA580C]">
        <h2 className="text-3xl font-black uppercase mb-8 italic tracking-tighter">ARENA CHAMPIONS</h2>
        <div className="space-y-4">
          {sorted.length === 0 ? <p className="text-slate-500 font-bold uppercase">No ranked commanders yet.</p> : null}
          {sorted.map(([player, stat], idx) => (
            <div key={player} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 border-2 border-slate-200 hover:border-slate-900 transition-colors bg-white">
              <div className="flex items-center gap-4 mb-2 md:mb-0">
                <span className={`font-black text-2xl w-8 text-center ${idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-slate-400' : idx === 2 ? 'text-amber-700' : 'text-slate-200'}`}>#{idx + 1}</span>
                <Avatar address={player} size="w-8 h-8" textSize="text-xs" />
                <span className="font-bold text-sm text-slate-600 font-mono">{player.slice(0, 6)}...{player.slice(-4)}</span>
              </div>
              <div className="flex gap-6 w-full md:w-auto justify-between md:justify-start mt-2 md:mt-0 px-12 md:px-0">
                <div className="text-center">
                  <div className="text-[10px] font-black uppercase text-slate-400">Wins</div>
                  <div className="font-black text-green-600">{stat.wins}</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] font-black uppercase text-slate-400">Losses</div>
                  <div className="font-black text-red-600">{stat.losses}</div>
                </div>
                <div className="text-center min-w-[80px]">
                  <div className="text-[10px] font-black uppercase text-slate-400">GEN Stolen</div>
                  <div className="font-black text-orange-600">{formatEther(stat.earned)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white min-h-screen text-slate-900 font-['Inter'] pb-20">
      <nav className="bg-white flex justify-between items-center w-full px-3 sm:px-6 py-3 sm:py-4 fixed top-0 z-50 border-b-2 border-slate-900 shadow-[4px_4px_0px_0px_#1E293B]">
        <div className="text-sm sm:text-xl md:text-2xl font-black text-slate-900 italic font-['Space_Grotesk'] uppercase tracking-tighter cursor-pointer flex items-center gap-1.5" onClick={onBackToHome}>
          <Swords size={20} className="text-orange-600 sm:w-6 sm:h-6 md:w-7 md:h-7" />
          <span className="hidden lg:inline">TIC-TAC-TOE AI ARENA</span>
          <span className="lg:hidden">TTT ARENA</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Desktop nav links */}
          <div className="hidden md:flex gap-8 items-center mr-8">
            <button onClick={() => onNavigate('home')} className="font-headline uppercase tracking-tighter text-slate-900 hover:text-orange-600 font-bold">HOME</button>
            <button className="font-headline uppercase tracking-tighter text-orange-600 border-b-2 border-orange-600 font-bold">PLAY</button>
            <button onClick={() => onNavigate('about')} className="font-headline uppercase tracking-tighter text-slate-900 hover:text-orange-600 font-bold">ABOUT</button>
          </div>
          {isConnected && address && (
            <div
              className="hidden sm:flex items-center bg-[#1a1a1a] text-white px-2 py-1 md:px-4 md:py-2 rounded-full text-[10px] sm:text-xs font-bold border-2 border-transparent hover:border-[#ffd60a] transition-all"
              title="Escrowed winnings balance"
            >
              <span className="text-[#ffd60a] mr-1 sm:mr-2">VIRTUAL:</span>
              <span className="font-mono text-xs sm:text-sm tracking-tight">
                {formatEther(BigInt(virtualBalance))} GEN
              </span>
            </div>
          )}
          {/* Mobile hamburger button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5 border-2 border-slate-900 bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            <span className={`block w-4 h-0.5 bg-slate-900 transition-all duration-200 ${mobileMenuOpen ? 'rotate-45 translate-y-1' : ''}`}></span>
            <span className={`block w-4 h-0.5 bg-slate-900 transition-all duration-200 ${mobileMenuOpen ? 'opacity-0' : ''}`}></span>
            <span className={`block w-4 h-0.5 bg-slate-900 transition-all duration-200 ${mobileMenuOpen ? '-rotate-45 -translate-y-1' : ''}`}></span>
          </button>
          <ConnectButton showBalance={false} chainStatus="none" accountStatus="avatar" />
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="fixed top-[54px] sm:top-[62px] left-0 right-0 z-40 md:hidden bg-white border-b-2 border-slate-900 shadow-[0_4px_0px_0px_#1E293B] px-4 py-3">
          <div className="flex flex-col gap-1">
            <button 
              onClick={() => { onNavigate('home'); setMobileMenuOpen(false); }}
              className="text-left px-3 py-2 font-headline uppercase tracking-tighter text-slate-900 hover:text-orange-600 hover:bg-orange-50 font-bold text-sm border-l-4 border-transparent hover:border-orange-600 transition-all"
            >
              HOME
            </button>
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="text-left px-3 py-2 font-headline uppercase tracking-tighter text-orange-600 font-bold text-sm bg-orange-50 border-l-4 border-orange-600"
            >
              PLAY
            </button>
            <button 
              onClick={() => { onNavigate('about'); setMobileMenuOpen(false); }}
              className="text-left px-3 py-2 font-headline uppercase tracking-tighter text-slate-900 hover:text-orange-600 hover:bg-orange-50 font-bold text-sm border-l-4 border-transparent hover:border-orange-600 transition-all"
            >
              ABOUT
            </button>
            {isConnected && address && (
              <div className="mt-2 pt-2 border-t border-slate-200 px-3 py-1 flex items-center gap-2">
                <span className="text-[10px] font-black text-[#ffd60a] bg-[#1a1a1a] px-2 py-0.5 rounded-full">VIRTUAL:</span>
                <span className="font-mono text-xs font-bold text-slate-700">{formatEther(BigInt(virtualBalance))} GEN</span>
              </div>
            )}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-24 sm:pt-28">
        {isConnected && !isMetaMaskWallet && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 border-4 border-slate-900 bg-red-50 p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-[4px_4px_0px_0px_#1E293B]"
          >
            <div className="flex items-center gap-4 text-left">
              <div className="w-12 h-12 bg-red-200 border-2 border-slate-900 flex items-center justify-center font-black text-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                ⚠️
              </div>
              <div className="flex-1">
                <h3 className="font-headline font-black text-lg uppercase tracking-tight text-red-700">METAMASK REQUIRED</h3>
                <p className="text-sm text-slate-600">
                  You are connected via <span className="font-black text-slate-900">{connector?.name || 'another wallet'}</span>. 
                  GenLayer relies on custom **MetaMask Snaps** to build, verify, and commit intelligent transactions on-chain. Other wallets do not support these custom browser plugins. 
                  Please disconnect and reconnect using **MetaMask** to enable full contract interaction.
                </p>
              </div>
            </div>
          </motion.div>
        )}
        <ActivityFeed games={games} />

        {/* virtual ledger withdrawal panel */}
        {isConnected && BigInt(virtualBalance) > 0n && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 border-4 border-slate-900 bg-yellow-50 p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-[4px_4px_0px_0px_#1E293B]"
          >
            <div className="flex items-center gap-4 text-left">
              <div className="w-12 h-12 bg-yellow-200 border-2 border-slate-900 flex items-center justify-center font-black text-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                💰
              </div>
              <div>
                <h3 className="font-headline font-black text-lg uppercase tracking-tight">UNCLAIMED BALANCE DETECTED</h3>
                <p className="text-sm text-slate-600">
                  You have <span className="font-black text-slate-950 font-mono">{formatEther(BigInt(virtualBalance))} GEN</span> stored in the game's vault. Withdraw it directly to your wallet.
                </p>
              </div>
            </div>
            <button
              onClick={handleWithdrawBalance}
              disabled={pendingActionIds.has('withdraw')}
              className="btn btn-primary min-w-[200px] flex items-center justify-center gap-2"
            >
              {pendingActionIds.has('withdraw') ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  WITHDRAWING...
                </>
              ) : (
                'WITHDRAW TO WALLET'
              )}
            </button>
          </motion.div>
        )}

        {/* tab layout and search header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {['AVAILABLE', 'MY BATTLES', 'RESOLVED', 'LEADERBOARD'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs font-black uppercase border-2 border-slate-900 transition-all duration-75 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none
                  ${activeTab === tab ? 'bg-orange-600 text-white shadow-none translate-x-[1px] translate-y-[1px]' : 'bg-white text-slate-900 hover:bg-slate-50'}`}
              >
                {tab === 'AVAILABLE' ? 'Lobby Match' : tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1">
              STATUS: <span className={rpcStatus === 'ONLINE' ? 'text-green-600' : 'text-red-500 animate-pulse'}>{rpcStatus}</span>
            </span>
            <button
              onClick={() => setIsCreating(true)}
              className="bg-[#EA580C] text-white border-2 border-slate-900 font-headline font-bold text-xs uppercase px-4 py-2 shadow-[2px_2px_0px_0px_#1E293B] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-75 flex items-center gap-1.5"
            >
              <PlusCircle size={14} />
              CREATE BATTLE
            </button>
          </div>
        </div>

        {/* main content */}
        {activeTab === 'LEADERBOARD' ? (
          renderLeaderboard()
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {filteredGames.length === 0 ? (
              loading ? (
                <div className="col-span-full border-2 border-dashed border-slate-300 p-16 flex flex-col items-center justify-center bg-slate-50">
                  <Loader2 size={32} className="text-orange-600 animate-spin mb-4" />
                  <p className="font-headline font-bold uppercase text-slate-400 text-lg tracking-wider">Syncing Arena Data...</p>
                </div>
              ) : (
                <div className="col-span-full border-2 border-dashed border-slate-300 p-16 text-center bg-slate-50">
                  <p className="font-headline font-bold uppercase text-slate-400 text-lg">No battles found in this tab.</p>
                  <button
                    onClick={() => setIsCreating(true)}
                    className="mt-4 text-xs font-black uppercase text-orange-600 hover:underline"
                  >
                    Create one right now!
                  </button>
                </div>
              )
            ) : null}

            {filteredGames.map((game) => {
              const statusConfig = getStatusConfig(game.status);
              const opponent = game.opponent;
              const isChallenger = address && game.challenger.toLowerCase() === address.toLowerCase();
              const isOpponent = address && opponent.toLowerCase() === address.toLowerCase();
              const isMyGame = isChallenger || isOpponent;
              
              // Deactivate match button if transaction check is in progress
              const isActionPending = pendingActionIds.has(Number(game.id));

              return (
                <motion.div
                  key={game.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="border-2 sm:border-4 border-slate-900 bg-white shadow-[4px_4px_0px_0px_#1E293B] hover:shadow-[6px_6px_0px_0px_#EA580C] transition-all flex flex-col justify-between overflow-hidden relative"
                >
                  {/* status tag */}
                  <div className="bg-slate-900 text-white px-3 py-1.5 sm:px-4 sm:py-2 flex justify-between items-center">
                    <span className="font-mono text-xs sm:text-sm font-black uppercase text-orange-500">
                      BATTLE #{game.id}
                    </span>
                    <span className={`text-[10px] sm:text-[11px] font-black text-white px-1.5 py-0.5 ${statusConfig.color} border border-slate-900`}>
                      {statusConfig.label}
                    </span>
                  </div>

                  <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {/* stakes banner */}
                      <div className="flex justify-between items-center mb-3 sm:mb-4">
                        <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2 py-0.5 sm:px-3 sm:py-1 font-mono text-xs sm:text-sm font-bold text-slate-700">
                          💰 Stake: {formatEther(BigInt(game.stake || 0))} GEN
                        </div>
                        {game.status === 'OPEN' && game.deadline > 0n && (
                          <CountdownTimer targetDate={Number(game.deadline)} />
                        )}
                      </div>

                      {/* players */}
                      <div className="space-y-1.5 sm:space-y-3 mb-4 sm:mb-6">
                        <div className="flex items-center justify-between border border-slate-100 p-1.5 sm:p-2 bg-slate-50/50">
                          <div className="flex items-center gap-2">
                            <Avatar address={game.challenger} size="w-5 h-5 sm:w-6 sm:h-6" />
                            <span className="text-xs sm:text-sm font-bold text-slate-800 font-mono">
                              {game.challenger.slice(0, 6)}...{game.challenger.slice(-4)}
                            </span>
                          </div>
                          <span className="text-[10px] sm:text-xs font-black bg-slate-900 text-white px-1.5 py-0.5 font-mono">X</span>
                        </div>

                        {opponent !== '0x0000000000000000000000000000000000000000' ? (
                          <div className="flex items-center justify-between border border-slate-100 p-1.5 sm:p-2 bg-slate-50/50">
                            <div className="flex items-center gap-2">
                              <Avatar address={opponent} size="w-5 h-5 sm:w-6 sm:h-6" />
                              <span className="text-xs sm:text-sm font-bold text-slate-800 font-mono">
                                {opponent.slice(0, 6)}...{opponent.slice(-4)}
                              </span>
                            </div>
                            <span className="text-[10px] sm:text-xs font-black bg-slate-900 text-white px-1.5 py-0.5 font-mono">O</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between border border-dashed border-slate-300 p-1.5 sm:p-2 bg-slate-50/30 text-slate-400">
                            <span className="text-xs sm:text-sm font-semibold italic">Waiting for opponent...</span>
                            <span className="text-[10px] sm:text-xs font-black px-1.5 py-0.5 font-mono">O</span>
                          </div>
                        )}
                      </div>

                      {/* strategies preview */}
                      <div className="space-y-1 sm:space-y-2 mb-4 sm:mb-6">
                        <div className="text-[10px] sm:text-xs font-black uppercase text-slate-400">Challenger Strategy</div>
                        <div className="text-xs sm:text-sm text-slate-700 bg-slate-50 p-2 sm:p-3 border border-slate-200 line-clamp-3 italic">
                          "{game.strategy_x}"
                        </div>
                      </div>
                    </div>

                    {/* actions section */}
                    <div className="pt-3 sm:pt-4 border-t-2 border-slate-100 flex flex-col gap-2">
                      {game.status === 'OPEN' && (
                        <>
                          {isChallenger ? (
                            <button
                              onClick={() => handleCancelGame(game.id)}
                              disabled={isActionPending}
                              className="btn w-full border-red-500 hover:bg-red-50 text-red-600 flex items-center justify-center gap-1.5"
                            >
                              {isActionPending ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                              CANCEL BATTLE
                            </button>
                          ) : (
                            <button
                              onClick={() => setMatchingGameId(game.id)}
                              disabled={isActionPending}
                              className="btn btn-primary w-full flex items-center justify-center gap-1.5"
                            >
                              {isActionPending ? <Loader2 size={14} className="animate-spin" /> : <Swords size={14} />}
                              MATCH & BET
                            </button>
                          )}
                        </>
                      )}

                      {game.status === 'MATCHED' && (
                        <button
                          onClick={() => handleResolveAI(game.id)}
                          disabled={isActionPending}
                          className="btn btn-primary w-full bg-slate-900 text-white flex items-center justify-center gap-1.5"
                        >
                          {isActionPending ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              AI RESOLVING MATCH...
                            </>
                          ) : (
                            <>
                              <TerminalSquare size={14} />
                              RESOLVE BATTLE (AI)
                            </>
                          )}
                        </button>
                      )}

                      {(game.status === 'RESOLVED' || game.status === 'CLAIMED') && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setViewingGameId(game.id);
                              setPlaybackIndex(0);
                              setIsPlaying(false);
                            }}
                            className="btn btn-primary flex-1 flex items-center justify-center gap-1.5"
                          >
                            <Trophy size={14} />
                            WATCH REPLAY
                          </button>
                          
                          {game.status === 'RESOLVED' && isMyGame && (
                            <button
                              onClick={() => handleClaimWinnings(game.id)}
                              disabled={isActionPending}
                              className="btn bg-green-600 text-white hover:bg-green-700 flex items-center justify-center gap-1"
                            >
                              {isActionPending ? <Loader2 size={14} className="animate-spin" /> : <DollarSign size={14} />}
                              CLAIM
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      {/* Global Transaction Status overlay */}
      <AnimatePresence>
        {txStatus && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[250] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white border-4 border-slate-900 p-8 w-full max-w-lg shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center relative"
            >
              {txStatus === 'pending' && (
                <>
                  <div className="w-16 h-16 bg-blue-100 border-2 border-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] animate-bounce">
                    <Loader2 size={32} className="text-blue-600 animate-spin" />
                  </div>
                  <h3 className="font-headline font-black text-2xl uppercase mb-2">Transaction In Progress</h3>
                  <p className="text-slate-500 text-sm mb-6 uppercase font-bold tracking-wider">
                    Please approve Snap triggers and await multi-node consensus resolution.
                  </p>
                  <TransactionJourney journey={txJourney} hash={txHash} />
                </>
              )}

              {txStatus === 'success' && (
                <>
                  <div className="w-16 h-16 bg-green-100 border-2 border-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                    <Trophy size={32} className="text-green-600" />
                  </div>
                  <h3 className="font-headline font-black text-2xl uppercase mb-2 text-green-700">Transaction Confirmed</h3>
                  <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-6">
                    Consensus reached successfully! Grid and states updated on-chain.
                  </p>
                  <button 
                    onClick={() => { setTxStatus(null); setTxJourney(null); }}
                    className="btn btn-primary w-full"
                  >
                    CLOSE STATE
                  </button>
                </>
              )}

              {txStatus === 'error' && (
                <>
                  <div className="w-16 h-16 bg-red-100 border-2 border-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                    <XCircle size={32} className="text-red-600" />
                  </div>
                  <h3 className="font-headline font-black text-2xl uppercase mb-2 text-red-700">Transaction Failed</h3>
                  <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-6">
                    A consensus validation error or client rejection occurred.
                  </p>
                  <button 
                    onClick={() => { setTxStatus(null); setTxJourney(null); }}
                    className="btn w-full border-slate-900 hover:bg-slate-50"
                  >
                    CLOSE STATE
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CREATE BATTLE MODAL */}
      <AnimatePresence>
        {isCreating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white border-4 border-slate-900 p-8 w-full max-w-xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative my-8 text-left"
            >
              <button 
                onClick={() => setIsCreating(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-950 transition-colors"
              >
                <XCircle size={24} />
              </button>
              
              <h2 className="text-3xl font-black uppercase mb-6 italic tracking-tighter">Initialize AI Strategy Battle</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="form-label">Define Your AI Strategy (X)</label>
                  <textarea
                    rows={4}
                    value={newStrategy}
                    onChange={(e) => setNewStrategy(e.target.value)}
                    placeholder="Describe how X should play in plain English (e.g. 'Prioritize center first. If center is taken, grab corners. Block opponent wins. Place marks to setup a diagonal win trap.')"
                    maxLength={500}
                    className="cyber-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Bet Stake Amount (GEN)</label>
                    <input
                      type="number"
                      value={newStake}
                      onChange={(e) => setNewStake(e.target.value)}
                      className="cyber-input"
                    />
                  </div>
                  <div>
                    <label className="form-label">Battle Deadline</label>
                    <select
                      value={newDeadline}
                      onChange={(e) => setNewDeadline(e.target.value)}
                      className="cyber-input py-[14px]"
                    >
                      <option value="5m">5 Minutes</option>
                      <option value="1h">1 Hour</option>
                      <option value="1d">1 Day</option>
                      <option value="1w">1 Week</option>
                      <option value="1mo">1 Month</option>
                      <option value="2mo">2 Months</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleCreateGame}
                  className="btn btn-primary w-full flex items-center justify-center gap-2 mt-4"
                >
                  <Swords size={20} />
                  DEPLOY STRATEGY & BET
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MATCH BATTLE MODAL */}
      <AnimatePresence>
        {matchingGameId !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white border-4 border-slate-900 p-8 w-full max-w-xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative my-8 text-left"
            >
              <button 
                onClick={() => setMatchingGameId(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-950 transition-colors"
              >
                <XCircle size={24} />
              </button>

              <h2 className="text-3xl font-black uppercase mb-2 italic tracking-tighter">Enter Battle #{matchingGameId}</h2>
              <p className="text-xs text-slate-500 font-bold uppercase mb-6">
                Matching Bet: {formatEther(BigInt(games.find(g => g.id === matchingGameId)?.stake || 0))} GEN
              </p>

              <div className="space-y-6">
                <div>
                  <label className="form-label">Define Your Counter AI Strategy (O)</label>
                  <textarea
                    rows={4}
                    value={matchingStrategy}
                    onChange={(e) => setMatchingStrategy(e.target.value)}
                    placeholder="Describe how O should play to counter X (e.g. 'Play defensively. Keep blocking X wins. Prioritize corner moves. If X makes center move, take adjacent edges.')"
                    maxLength={500}
                    className="cyber-input"
                  />
                </div>

                <button
                  onClick={() => handleMatchGame(
                    matchingGameId, 
                    games.find(g => g.id === matchingGameId)?.stake,
                    matchingStrategy
                  )}
                  className="btn btn-primary w-full flex items-center justify-center gap-2 mt-4"
                >
                  <Swords size={20} />
                  CONFIRM MATCH & STAKE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VIEW BATTLE REPLAY MODAL */}
      <AnimatePresence>
        {viewingGameId !== null && selectedGame && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white border-4 border-slate-900 p-6 md:p-8 w-full max-w-4xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative my-8 text-left"
            >
              <button 
                onClick={() => { setViewingGameId(null); setIsPlaying(false); }}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-950 transition-colors z-20"
              >
                <XCircle size={24} />
              </button>

              <h2 className="text-3xl font-black uppercase mb-6 italic tracking-tighter">AI Battle Live Playback</h2>

              {/* Landscape Layout Card for Finalized Game, Portrait for active */}
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Left Side: Staking parameters & Playback controllers */}
                <div className="flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <span className="font-mono text-xs font-black bg-slate-900 text-white px-2 py-0.5">
                        MATCH ID #{selectedGame.id}
                      </span>
                      <span className="font-mono text-xs font-bold bg-slate-100 border border-slate-200 text-slate-700 px-2 py-0.5">
                        Pot: {formatEther(BigInt(selectedGame.stake || 0) * 2n)} GEN
                      </span>
                    </div>

                    <div className="space-y-2 border border-slate-200 p-3 bg-slate-50">
                      <div className="text-[10px] font-black text-slate-400 uppercase">Challenger Strategy (X)</div>
                      <div className="text-xs text-slate-800 italic">"{selectedGame.strategy_x}"</div>
                    </div>

                    <div className="space-y-2 border border-slate-200 p-3 bg-slate-50">
                      <div className="text-[10px] font-black text-slate-400 uppercase">Opponent Strategy (O)</div>
                      <div className="text-xs text-slate-800 italic">"{selectedGame.strategy_o}"</div>
                    </div>

                    {selectedGame.reasoning && (
                      <div className="space-y-2 border-2 border-slate-900 p-3 bg-orange-50">
                        <div className="text-xs font-black text-orange-800 uppercase pb-1">AI Game Master Verdict</div>
                        <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap break-words">{selectedGame.reasoning}</div>
                      </div>
                    )}
                  </div>

                  {/* Playback actions */}
                  {parsedHistory.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-slate-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase">
                          Turn Playback: {playbackIndex} / {parsedHistory.length - 1}
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setPlaybackSpeed(2500)}
                            className={`text-[9px] font-bold px-1.5 py-0.5 border ${playbackSpeed === 2500 ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200'}`}
                          >
                            0.5x
                          </button>
                          <button
                            onClick={() => setPlaybackSpeed(1500)}
                            className={`text-[9px] font-bold px-1.5 py-0.5 border ${playbackSpeed === 1500 ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200'}`}
                          >
                            1x
                          </button>
                          <button
                            onClick={() => setPlaybackSpeed(800)}
                            className={`text-[9px] font-bold px-1.5 py-0.5 border ${playbackSpeed === 800 ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200'}`}
                          >
                            2x
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={handlePlayPause}
                          className="btn btn-primary !p-0 flex items-center justify-center w-10 h-10 shrink-0"
                        >
                          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                        </button>
                        <button
                          onClick={() => {
                            setIsPlaying(false);
                            setPlaybackIndex(0);
                          }}
                          className="btn !p-0 flex items-center justify-center w-10 h-10 border-slate-300 hover:border-slate-900 shrink-0"
                          title="Reset playback"
                        >
                          <RotateCcw size={18} />
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={parsedHistory.length - 1}
                          value={playbackIndex}
                          onChange={(e) => {
                            setIsPlaying(false);
                            setPlaybackIndex(Number(e.target.value));
                          }}
                          className="flex-1 accent-orange-600 cursor-pointer h-2 bg-slate-200 rounded-lg appearance-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Side: The Certificate Card Container */}
                <div className="flex flex-col items-center">
                  <div 
                    ref={cardRef} 
                    className={`border-4 border-slate-900 bg-white p-6 shadow-[8px_8px_0px_0px_#1E293B] relative flex flex-col justify-between select-none
                      ${selectedGame.status === 'RESOLVED' || selectedGame.status === 'CLAIMED' 
                        ? 'w-full lg:w-[480px] h-auto lg:h-[350px] lg:flex-row gap-6' 
                        : 'w-full lg:w-[350px] h-auto'}`}
                  >
                    {/* card watermark stamp */}
                    <div className="absolute top-2 right-2 text-[8px] font-mono opacity-25 uppercase tracking-widest pointer-events-none">
                      GENLAYER_ARENA_SECURE
                    </div>

                    {/* left side of landscape or top of portrait */}
                    <div className="flex-1 flex flex-col justify-between text-left">
                      <div>
                        <div className="text-[10px] font-black uppercase text-orange-600 mb-1">
                          OFFICIAL CERTIFICATE
                        </div>
                        <h4 className="font-headline font-black text-xl leading-tight text-slate-900 uppercase">
                          AI ARENA BATTLE
                        </h4>
                        
                        <div className="mt-4 space-y-1 font-mono text-[10px] text-slate-500">
                          <div>CHALLENGER: {selectedGame.challenger.slice(0, 10)}...</div>
                          <div>OPPONENT: {selectedGame.opponent.slice(0, 10)}...</div>
                          <div>STAKE: {formatEther(BigInt(selectedGame.stake || 0))} GEN</div>
                        </div>
                      </div>

                      {/* stamp of victory */}
                      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2">
                        {selectedGame.status === 'RESOLVED' || selectedGame.status === 'CLAIMED' ? (
                          <>
                            <div className="w-8 h-8 rounded-full border-2 border-emerald-600 text-emerald-600 flex items-center justify-center font-headline font-black text-xs uppercase rotate-12">
                              WIN
                            </div>
                            <div className="text-[9px] font-bold text-slate-600 leading-tight">
                              WINNER:<br/>
                              <span className="font-black text-slate-900 font-mono">
                                {selectedGame.winner === '0x0000000000000000000000000000000000000000' 
                                  ? 'DRAW' 
                                  : `${selectedGame.winner.slice(0, 8)}...`}
                              </span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="w-8 h-8 rounded-full border-2 border-orange-500 text-orange-500 flex items-center justify-center font-headline font-black text-xs uppercase animate-pulse">
                              LIVE
                            </div>
                            <div className="text-[9px] font-bold text-slate-600 leading-tight">
                              STATUS:<br/>
                              <span className="font-black text-slate-900 uppercase">SIMULATING</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* right side of landscape: the board grid state */}
                    <div className="flex flex-col items-center justify-center mt-6 lg:mt-0">
                      <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 w-40 h-40 border-2 border-slate-900">
                        {activeBoard.map((val, cellIdx) => (
                          <div 
                            key={cellIdx}
                            className={`bg-white border border-slate-200 flex items-center justify-center font-headline font-black text-2xl
                              ${val === 'X' ? 'text-orange-600' : 'text-slate-900'}`}
                          >
                            {val}
                          </div>
                        ))}
                      </div>
                      
                      {/* Playback commentator feed */}
                      {parsedHistory.length > 0 && (
                        <div className="w-40 text-center mt-2 font-mono text-[9px] text-slate-500 border border-slate-200 p-1 bg-slate-50 line-clamp-2 h-8 leading-tight">
                          {parsedHistory[playbackIndex]?.commentary || "Preparing board..."}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => downloadCard(selectedGame.id)}
                    className="btn border-slate-900 hover:bg-slate-50 flex items-center justify-center gap-1.5 mt-6 w-full max-w-[280px]"
                  >
                    <Download size={16} />
                    EXPORT CARD (PNG)
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Arena;
