# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

from genlayer import *
from dataclasses import dataclass
import json

# ── Error Classification (SKILL.md §Error Classification) ──
ERROR_EXPECTED  = "[EXPECTED]"
ERROR_LLM       = "[LLM_ERROR]"
ERROR_TRANSIENT = "[TRANSIENT]"
ERROR_EXTERNAL  = "[EXTERNAL]"

@allow_storage
@dataclass
class Game:
    challenger: Address
    opponent: Address
    strategy_x: str
    strategy_o: str
    stake: u256
    status: str            # OPEN, MATCHED, RESOLVED, CLAIMED, CANCELLED
    winner: Address
    reasoning: str
    history_json: str
    deadline: u256


class TicTacToeAI(gl.Contract):
    games: TreeMap[u256, Game]
    balances: TreeMap[Address, u256]
    next_game_id: u256
    owner: Address

    def __init__(self):
        self.next_game_id = u256(1)
        self.owner = gl.message.sender_address

    @gl.public.write.payable
    def create_game(self, strategy: str, deadline: u256) -> u256:
        stake = gl.message.value
        if stake <= 0:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Stake must be greater than 0")
        if len(strategy) > 500:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Strategy must not exceed 500 characters")

        game_id = self.next_game_id
        self.next_game_id += u256(1)

        zero = Address("0x0000000000000000000000000000000000000000")

        game = Game(
            challenger=gl.message.sender_address,
            opponent=zero,
            strategy_x=strategy,
            strategy_o="",
            stake=stake,
            status="OPEN",
            winner=zero,
            reasoning="",
            history_json="",
            deadline=deadline,
        )
        self.games[game_id] = game
        return game_id

    @gl.public.write.payable
    def match_game(self, game_id: u256, strategy: str) -> None:
        if len(strategy) > 500:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Strategy must not exceed 500 characters")
        if game_id not in self.games:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Game does not exist")

        game = self.games[game_id]
        if game.status != "OPEN":
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Game is not open for matchmaking")
        if gl.message.value != game.stake:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Must match the exact stake amount")
        if gl.message.sender_address == game.challenger:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Cannot match your own game")

        game.opponent = gl.message.sender_address
        game.strategy_o = strategy
        game.status = "MATCHED"
        self.games[game_id] = game

    @gl.public.write
    def cancel_game(self, game_id: u256) -> None:
        if game_id not in self.games:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Game does not exist")

        game = self.games[game_id]
        if game.status != "OPEN":
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Only OPEN games can be cancelled")
        if gl.message.sender_address != game.challenger:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Only the challenger can cancel")

        game.status = "CANCELLED"
        self.games[game_id] = game

        self._add_balance(game.challenger, game.stake)

    def _parse_json(self, text: str) -> dict:
        """Clean LLM JSON: strip wrapping text, fix trailing commas."""
        import re
        first = text.find("{")
        last = text.rfind("}")
        if first == -1 or last == -1:
            raise gl.vm.UserError(f"{ERROR_LLM} No JSON object found in LLM output")
        text = text[first:last + 1]
        text = re.sub(r",(?!\s*?[{\[\"'\w])", "", text)
        return json.loads(text)

    def _handle_leader_error(self, leaders_res, leader_fn) -> bool:
        leader_msg = leaders_res.message if hasattr(leaders_res, 'message') else ''
        try:
            leader_fn()
            return False
        except gl.vm.UserError as e:
            validator_msg = e.message if hasattr(e, 'message') else str(e)
            if validator_msg.startswith(ERROR_EXPECTED) or validator_msg.startswith(ERROR_EXTERNAL):
                return validator_msg == leader_msg
            if validator_msg.startswith(ERROR_TRANSIENT) and leader_msg.startswith(ERROR_TRANSIENT):
                return True
            return False
        except Exception:
            return False

    def _simulate_game_moves(self, moves_list: list, reasoning: str) -> dict:
        board = [" ", " ", " ", " ", " ", " ", " ", " ", " "]
        history = []
        
        # Add initial state
        history.append({
            "board": list(board),
            "turn": "X",
            "move": None,
            "commentary": "Game starts! The Tic-Tac-Toe AI Arena is ready."
        })
        
        current_turn = "X"
        winner = "DRAW"
        game_ended = False
        
        # Try to execute each move in the moves list
        for move_item in moves_list:
            if game_ended:
                break
            
            cell = move_item.get("cell")
            if cell is None:
                continue
                
            try:
                cell_idx = int(cell)
            except Exception:
                continue
                
            # If cell is not empty or invalid, pick the first available empty cell
            if cell_idx < 0 or cell_idx > 8 or board[cell_idx] != " ":
                fallback_cell = -1
                for idx in range(9):
                    if board[idx] == " ":
                        fallback_cell = idx
                        break
                if fallback_cell == -1:
                    break
                cell_idx = fallback_cell
                
            # Place the piece
            board[cell_idx] = current_turn
            
            # Fetch or generate commentary
            commentary = move_item.get("commentary", f"Player {current_turn} claims cell {cell_idx}.")
            if not commentary or str(commentary).strip() == "":
                commentary = f"Player {current_turn} claims cell {cell_idx} based on their strategic positioning."
                
            # Check win condition
            def check_win(b, p):
                lines = [
                    [0, 1, 2], [3, 4, 5], [6, 7, 8],
                    [0, 3, 6], [1, 4, 7], [2, 5, 8],
                    [0, 4, 8], [2, 4, 6]
                ]
                for line in lines:
                    if b[line[0]] == p and b[line[1]] == p and b[line[2]] == p:
                        return True
                return False
                
            has_won = check_win(board, current_turn)
            next_turn = "O" if current_turn == "X" else "X"
            
            history.append({
                "board": list(board),
                "turn": next_turn,
                "move": cell_idx,
                "commentary": str(commentary)[:2000]
            })
            
            if has_won:
                winner = current_turn
                game_ended = True
                break
                
            if " " not in board:
                game_ended = True
                break
                
            current_turn = next_turn
            
        # Fallback loop if game is not finished
        while not game_ended:
            fallback_cell = -1
            for idx in range(9):
                if board[idx] == " ":
                    fallback_cell = idx
                    break
            if fallback_cell == -1:
                break
                
            board[fallback_cell] = current_turn
            next_turn = "O" if current_turn == "X" else "X"
            
            def check_win(b, p):
                lines = [
                    [0, 1, 2], [3, 4, 5], [6, 7, 8],
                    [0, 3, 6], [1, 4, 7], [2, 5, 8],
                    [0, 4, 8], [2, 4, 6]
                ]
                for line in lines:
                    if b[line[0]] == p and b[line[1]] == p and b[line[2]] == p:
                        return True
                return False
                
            has_won = check_win(board, current_turn)
            history.append({
                "board": list(board),
                "turn": next_turn,
                "move": fallback_cell,
                "commentary": f"Player {current_turn} plays in empty space {fallback_cell} to complete the match."
            })
            
            if has_won:
                winner = current_turn
                game_ended = True
                break
                
            if " " not in board:
                game_ended = True
                break
                
            current_turn = next_turn
            
        return {
            "winner": winner,
            "reasoning": reasoning,
            "history_json": json.dumps(history)
        }

    def _play_game_ai(self, strategy_x: str, strategy_o: str) -> dict:
        def leader_fn() -> dict:
            prompt = (
                "### PVP TIC TAC TOE AI ARENA // MATCH ENGINE ###\n"
                "You are the official GenLayer AI Game Master.\n"
                "Your job is to simulate a complete game of Tic Tac Toe (3x3 grid) between Player X and Player O.\n\n"
                f"PLAYER X STRATEGY: \"{strategy_x}\"\n"
                f"PLAYER O STRATEGY: \"{strategy_o}\"\n\n"
                "RULES OF TIC TAC TOE:\n"
                "1. The game is played on a 3x3 grid. The 9 positions are 0 to 8:\n"
                "   0 | 1 | 2\n"
                "   - - - - -\n"
                "   3 | 4 | 5\n"
                "   - - - - -\n"
                "   6 | 7 | 8\n"
                "2. Player X always goes first.\n"
                "3. Players alternate placing their marks (X and O) on empty cells.\n"
                "4. The game ends immediately when a player has 3 in a row or all 9 cells are full.\n\n"
                "YOUR SIMULATION TASK:\n"
                "Simulate the moves step-by-step. Play out the game strictly adhering to the player strategies.\n"
                "You must output a JSON object containing the overall match reasoning and a list of the sequential moves.\n"
                "IMPORTANT: In the reasoning field, focus on analyzing the clash of strategies and playstyles. Do NOT declare who won or if it was a draw, because the contract's rules engine will calculate the final winner mathematically.\n"
                "Keep the reasoning concise — no more than 600 characters. Focus on the key strategic moments.\n\n"
                "OUTPUT JSON FORMAT (STRICT):\n"
                "{\n"
                '  "reasoning": "A concise high-energy commentary (under 600 chars) describing the strategy clash and flow of the match (without declaring a final winner or draw).",\n'
                '  "moves": [\n'
                '    {"player": "X", "cell": 4, "commentary": "Player X starts by claiming the center cell!"},\n'
                '    {"player": "O", "cell": 8, "commentary": "Player O counters on the top-right corner."},\n'
                "    ...\n"
                "  ]\n"
                "}"
            )
            try:
                result = gl.nondet.exec_prompt(prompt, response_format="json")
                if isinstance(result, dict):
                    parsed = result
                else:
                    parsed = self._parse_json(str(result))
                
                reasoning = str(parsed.get("reasoning", ""))[:1000]
                moves = parsed.get("moves")
                if not isinstance(moves, list):
                    moves = []
                
                # Check outcome and return moves list for consensus verification
                simulation = self._simulate_game_moves(moves, reasoning)
                
                return {
                    "winner": simulation["winner"],
                    "reasoning": simulation["reasoning"],
                    "raw_moves_json": json.dumps(moves)[:8000]
                }
            except gl.vm.UserError:
                raise
            except Exception as e:
                raise gl.vm.UserError(f"{ERROR_TRANSIENT} GenLayer LLM API failure: {str(e)}")

        def validator_fn(leaders_res) -> bool:
            if not isinstance(leaders_res, gl.vm.Return):
                return self._handle_leader_error(leaders_res, leader_fn)
            
            try:
                calldata = leaders_res.calldata
                winner = calldata.get("winner")
                reasoning = calldata.get("reasoning")
                raw_moves_json = calldata.get("raw_moves_json")
                
                if winner not in ("X", "O", "DRAW"):
                    return False
                
                moves_list = json.loads(raw_moves_json)
                expected = self._simulate_game_moves(moves_list, reasoning)
                
                if expected["winner"] != winner:
                    return False
                
                return True
            except Exception:
                return False

        return gl.vm.run_nondet_unsafe(leader_fn, validator_fn)

    @gl.public.write
    def resolve_game(self, game_id: u256) -> None:
        if game_id not in self.games:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Game does not exist")

        game = self.games[game_id]
        if game.status != "MATCHED":
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Game must be in MATCHED status to resolve")

        result = self._play_game_ai(game.strategy_x, game.strategy_o)

        winner_symbol = result.get("winner")
        zero = Address("0x0000000000000000000000000000000000000000")

        if winner_symbol == "X":
            game.winner = game.challenger
        elif winner_symbol == "O":
            game.winner = game.opponent
        else:
            game.winner = zero

        # Generate on-chain history JSON deterministically on all validating nodes
        moves_list = json.loads(result.get("raw_moves_json", "[]"))
        simulation = self._simulate_game_moves(moves_list, result.get("reasoning", ""))

        actual_verdict = f"[VERIFIED OUTCOME: PLAYER {winner_symbol} WINS]\n\n" if winner_symbol in ("X", "O") else "[VERIFIED OUTCOME: DRAW]\n\n"
        game.reasoning = actual_verdict + simulation["reasoning"]
        game.history_json = simulation["history_json"]
        game.status = "RESOLVED"
        self.games[game_id] = game

    @gl.public.write
    def claim_winnings(self, game_id: u256) -> None:
        if game_id not in self.games:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Game does not exist")

        game = self.games[game_id]
        if game.status != "RESOLVED":
            raise gl.vm.UserError(f"{ERROR_EXPECTED} Game is not resolved yet")

        zero = Address("0x0000000000000000000000000000000000000000")
        total_pot = game.stake * u256(2)

        game.status = "CLAIMED"
        self.games[game_id] = game

        if game.winner != zero:
            self._add_balance(game.winner, total_pot)
        else:
            # Draw: return stake to both players
            self._add_balance(game.challenger, game.stake)
            self._add_balance(game.opponent, game.stake)

    def _add_balance(self, user: Address, amount: u256) -> None:
        self.balances[user] = self.balances.get(user, u256(0)) + amount

    @gl.public.write
    def withdraw_balance(self) -> None:
        sender = gl.message.sender_address
        if sender not in self.balances or self.balances[sender] == 0:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} No balance to withdraw")
        
        amount = self.balances[sender]
        self.balances[sender] = u256(0)
        
        try:
            recipient = gl.get_contract_at(sender)
            recipient.emit_transfer(value=u256(amount), on="finalized")
        except Exception as e:
            self.balances[sender] = amount
            raise gl.vm.UserError(f"{ERROR_TRANSIENT} Transfer execution failed: {str(e)}")

    @gl.public.view
    def get_balance(self, player_address: str) -> u256:
        zero = Address("0x0000000000000000000000000000000000000000")
        try:
            addr = Address(player_address) if player_address and player_address != "" else zero
        except Exception:
            addr = zero
            
        if addr in self.balances:
            return self.balances[addr]
        return u256(0)

    @gl.public.view
    def get_game(self, game_id: u256) -> Game:
        zero = Address("0x0000000000000000000000000000000000000000")
        if game_id not in self.games:
            return Game(
                challenger=zero, opponent=zero, strategy_x="", strategy_o="",
                stake=u256(0), status="NOT_FOUND", winner=zero, reasoning="",
                history_json="", deadline=u256(0)
            )
        return self.games[game_id]

    @gl.public.view
    def get_next_game_id(self) -> u256:
        return self.next_game_id

    @gl.public.view
    def get_owner(self) -> Address:
        return self.owner
