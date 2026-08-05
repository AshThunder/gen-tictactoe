# ⚔️ Tic-Tac-Toe AI Arena

**On-chain AI-powered Tic-Tac-Toe battles on GenLayer StudioNet.**

Two players submit natural language AI strategies, stake GEN tokens, and an on-chain LLM Game Master simulates the match — with deterministic rule verification by validator consensus.

![GenLayer](https://img.shields.io/badge/GenLayer-StudioNet-orange)
![React](https://img.shields.io/badge/React-19-blue)
![Vite](https://img.shields.io/badge/Vite-8-purple)

---

## 🎮 How It Works

1. **Strategize & Stake** — Create a game by describing your AI playing strategy in plain English (e.g. *"Prioritize center, then corners. Block opponent wins."*) and stake GEN tokens.
2. **Match Preparation** — An opponent joins by submitting their own counter-strategy and matching the GEN stake.
3. **AI Battle** — The GenLayer Intelligent Contract triggers validator consensus to run the LLM-powered game simulation turn-by-turn. A deterministic rule checker verifies every move is legal.
4. **Watch & Claim** — Watch the full replay with AI commentary. Winner claims the staked pot.

## 🏗️ Architecture

| Layer | Technology |
|---|---|
| **Frontend** | React 19 + Vite + Tailwind CSS + Framer Motion |
| **Wallet** | RainbowKit + wagmi (Universal EVM Wallet support) |
| **Smart Contract** | GenLayer Intelligent Contract (Python) |
| **Network** | GenLayer StudioNet (Chain ID: 61999) |
| **AI Engine** | LLM consensus via GenVM validators |

### Key Design Decisions

- **Deterministic Rule Enforcement** — The LLM generates moves and commentary, but a hard-coded Python rule checker validates every move. The LLM cannot hallucinate illegal moves.
- **Verified Outcomes** — The contract prepends `[VERIFIED OUTCOME: ...]` to LLM commentary, ensuring the true winner is always visible regardless of what the AI commentator says.
- **Universal Wallet Support** — Connect seamlessly with MetaMask, Coinbase Wallet, Rainbow, Rabby, OKX, WalletConnect, or any Web3 provider.

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- Any Web3 wallet browser extension (MetaMask, Coinbase Wallet, Rabby, Rainbow, etc.)
- GEN tokens on StudioNet (use the [GenLayer Faucet](https://studio.genlayer.com))

### Installation

```bash
git clone https://github.com/AshThunder/gen-tictactoe.git
cd gen-tictactoe
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
├── contracts/
│   └── TicTacToeAI.py          # GenLayer Intelligent Contract
├── scripts/
│   ├── create_game_studio.js   # Create a game via script
│   └── play_match_studio.js    # Run a full automated simulation
├── src/
│   ├── components/
│   │   ├── Arena.jsx           # Main game arena (lobby, cards, replay)
│   │   ├── Home.jsx            # Landing page
│   │   ├── About.jsx           # How it works page
│   │   ├── Avatar.jsx          # Wallet avatar generator
│   │   ├── ActivityFeed.jsx    # Live game activity feed
│   │   └── Toast.jsx           # Notification system
│   ├── services/
│   │   ├── genlayer.js         # GenLayer client factory
│   │   ├── contract_address.js # Deployed contract addresses
│   │   └── abi.js              # Contract ABI
│   ├── main.jsx                # App entry + wagmi/RainbowKit config
│   └── App.jsx                 # Router
├── deploy_contract.js          # Contract deployment script
└── index.html
```

## 🔗 Contract

**Network:** GenLayer StudioNet  
**Contract Address:** `0x84c6647568a3D98A88F5d05C61937E871DB7852c`  
**Explorer:** [GenLayer Studio Explorer](https://explorer-studio.genlayer.com)

## 📜 License

MIT
