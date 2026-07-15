import pytest
import json

def test_tictactoe_gameplay_flow(direct_vm, direct_deploy, direct_alice, direct_bob):
    # Deploy contract (from the contracts/TicTacToeAI.py path relative to project root)
    contract = direct_deploy("contracts/TicTacToeAI.py")

    alice_hex = "0x" + direct_alice.hex()
    bob_hex = "0x" + direct_bob.hex()

    print("\n[Starting E2E TicTacToe AI Arena Direct Mode Test]")
    print(f"Alice (Player X): {alice_hex}")
    print(f"Bob (Player O): {bob_hex}")

    # 1. Alice creates a game staking 5 GEN
    direct_vm.sender = direct_alice
    direct_vm.value = 5 * 10**18  # 5 GEN in wei/atto
    
    game_id = contract.create_game(
        strategy="Take center space. If center is occupied, take corners.",
        deadline=1800 # 30 minutes
    )
    direct_vm.value = 0 # reset value
    
    assert game_id == 1
    
    # Verify game state
    game = contract.get_game(game_id)
    assert game.status == "OPEN"
    assert game.stake == 5 * 10**18
    assert str(game.challenger).lower() == alice_hex.lower()
    
    # 2. Bob matches the game staking another 5 GEN
    direct_vm.sender = direct_bob
    direct_vm.value = 5 * 10**18
    
    contract.match_game(
        game_id=game_id,
        strategy="Play randomly but block opponent wins if detected."
    )
    direct_vm.value = 0 # reset
    
    # Verify matched state
    game = contract.get_game(game_id)
    assert game.status == "MATCHED"
    assert str(game.opponent).lower() == bob_hex.lower()
    assert game.strategy_o == "Play randomly but block opponent wins if detected."
    
    # 3. Mock the LLM Game simulation output
    mocked_history = [
        {"board": [" ", " ", " ", " ", " ", " ", " ", " ", " "], "turn": "X", "move": None, "commentary": "Match begins!"},
        {"board": [" ", " ", " ", " ", "X", " ", " ", " ", " "], "turn": "O", "move": 4, "commentary": "Alice takes center!"},
        {"board": ["O", " ", " ", " ", "X", " ", " ", " ", " "], "turn": "X", "move": 0, "commentary": "Bob plays top-left corner!"},
        {"board": ["O", "X", " ", " ", "X", " ", " ", " ", " "], "turn": "O", "move": 1, "commentary": "Alice plays top-middle!"},
        {"board": ["O", "X", " ", " ", "X", " ", " ", " ", "O"], "turn": "X", "move": 8, "commentary": "Bob plays bottom-right!"},
        {"board": ["O", "X", " ", " ", "X", " ", " ", "X", "O"], "turn": "O", "move": 7, "commentary": "Alice plays bottom-middle to complete a winning line of three vertical Xs!"}
    ]
    
    mocked_llm_response = {
        "winner": "X", # Alice wins
        "reasoning": "Alice successfully formed a vertical line of Xs from cell 1, 4, to 7, clinching the victory!",
        "history": mocked_history
    }
    
    direct_vm.mock_llm(
        r".*PVP TIC TAC TOE AI ARENA // GAME ENGINE.*",
        json.dumps(mocked_llm_response)
    )
    
    # Anyone can trigger resolve
    direct_vm.sender = direct_alice
    contract.resolve_game(game_id)
    
    # Verify resolution state
    game = contract.get_game(game_id)
    assert game.status == "RESOLVED"
    assert str(game.winner).lower() == alice_hex.lower()
    assert game.reasoning == mocked_llm_response["reasoning"]
    
    # 4. Alice claims her winnings
    direct_vm.sender = direct_alice
    contract.claim_winnings(game_id)
    
    # Verify status changed to CLAIMED
    game = contract.get_game(game_id)
    assert game.status == "CLAIMED"
    
    # Verify balance was credited to Alice (total pot = 5 + 5 = 10 GEN)
    alice_balance = contract.get_balance(alice_hex)
    assert alice_balance == 10 * 10**18
    
    # 5. Alice withdraws her balance from the contract
    direct_vm.sender = direct_alice
    contract.withdraw_balance()
    
    # Verify Alice balance is reset to 0 in contract ledger
    assert contract.get_balance(alice_hex) == 0
    print("[SUCCESS] Direct mode Tic-Tac-Toe AI simulation successfully verified!")
