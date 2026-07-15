export const TICTACTOE_ABI = [
  {
    "name": "create_game",
    "type": "function",
    "stateMutability": "payable",
    "inputs": [
      { "name": "strategy", "type": "string" },
      { "name": "deadline", "type": "uint256" }
    ],
    "outputs": [
      { "name": "", "type": "uint256" }
    ]
  },
  {
    "name": "match_game",
    "type": "function",
    "stateMutability": "payable",
    "inputs": [
      { "name": "game_id", "type": "uint256" },
      { "name": "strategy", "type": "string" }
    ],
    "outputs": []
  },
  {
    "name": "cancel_game",
    "type": "function",
    "stateMutability": "nonpayable",
    "inputs": [
      { "name": "game_id", "type": "uint256" }
    ],
    "outputs": []
  },
  {
    "name": "resolve_game",
    "type": "function",
    "stateMutability": "nonpayable",
    "inputs": [
      { "name": "game_id", "type": "uint256" }
    ],
    "outputs": []
  },
  {
    "name": "claim_winnings",
    "type": "function",
    "stateMutability": "nonpayable",
    "inputs": [
      { "name": "game_id", "type": "uint256" }
    ],
    "outputs": []
  },
  {
    "name": "withdraw_balance",
    "type": "function",
    "stateMutability": "nonpayable",
    "inputs": [],
    "outputs": []
  },
  {
    "name": "get_balance",
    "type": "function",
    "stateMutability": "view",
    "inputs": [
      { "name": "player_address", "type": "string" }
    ],
    "outputs": [
      { "name": "", "type": "uint256" }
    ]
  },
  {
    "name": "get_game",
    "type": "function",
    "stateMutability": "view",
    "inputs": [
      { "name": "game_id", "type": "uint256" }
    ],
    "outputs": [
      {
        "name": "",
        "type": "tuple",
        "components": [
          { "name": "challenger", "type": "address" },
          { "name": "opponent", "type": "address" },
          { "name": "strategy_x", "type": "string" },
          { "name": "strategy_o", "type": "string" },
          { "name": "stake", "type": "uint256" },
          { "name": "status", "type": "string" },
          { "name": "winner", "type": "address" },
          { "name": "reasoning", "type": "string" },
          { "name": "history_json", "type": "string" },
          { "name": "deadline", "type": "uint256" }
        ]
      }
    ]
  },
  {
    "name": "get_next_game_id",
    "type": "function",
    "stateMutability": "view",
    "inputs": [],
    "outputs": [
      { "name": "", "type": "uint256" }
    ]
  },
  {
    "name": "get_owner",
    "type": "function",
    "stateMutability": "view",
    "inputs": [],
    "outputs": [
      { "name": "", "type": "address" }
    ]
  }
];
