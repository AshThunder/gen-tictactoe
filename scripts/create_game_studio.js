import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { privateKeyToAccount } from "viem/accounts";
import { parseEther } from "viem";

const RPC_URL = "https://studio.genlayer.com/api";
const CONTRACT_ADDRESS = "0x84c6647568a3D98A88F5d05C61937E871DB7852c";

// Default private key (Player 1)
const key1 = "0x7d8fcfb7d83c869cd0bb3097062b1e798ea1a4c18a500e6bff5de4d56c1163db";
const account1 = privateKeyToAccount(key1);

const client1 = createClient({
  chain: studionet,
  transport: RPC_URL,
  account: account1,
});

const pollTransaction = async (client, hash) => {
  console.log(`Polling transaction receipt for: ${hash}`);
  for (let i = 0; i < 200; i++) {
    try {
      const tx = await client.getTransaction({ hash });
      if (tx.statusName === "ACCEPTED" || tx.statusName === "FINALIZED") {
        console.log(`Transaction successfully committed (Status: ${tx.statusName})`);
        return tx;
      }
      if (tx.statusName === "ERROR" || tx.statusName?.includes("ERROR") || tx.statusName === "LEADER_TIMEOUT") {
        throw new Error(`Transaction failed with status: ${tx.statusName}`);
      }
      await new Promise(r => setTimeout(r, 5000));
    } catch (e) {
      if (e.message?.includes("Transaction failed")) throw e;
      await new Promise(r => setTimeout(r, 5000));
    }
  }
  throw new Error("Transaction timeout");
};

const strategies = [
  "Play center first. If center is taken, play top-left corner. Block opponent if they have two in a row. Else play first available spot.",
  "Aggressive corner strategy: Take bottom-right, then top-left. Always prioritize completing a line over blocking.",
  "Defensive strategy: Never start in the center. Prioritize edge cells. Block any opponent two-in-a-row immediately.",
  "Random chaos: Pick any available edge cell first. If all edges are taken, take the center.",
  "The Knight's move: Start center. Then play cells that are a knight's move away from the opponent's last move.",
  "Top row dominator: Try to fill the entire top row immediately. If blocked, try to fill the bottom row.",
  "Mirror strategy: Always play the cell directly opposite to the opponent's last move if available.",
  "Pacifist: Avoid blocking the opponent until absolutely necessary (they have two in a row). Focus on building your own column.",
  "Center-Edge focus: Take center, then prioritize the middle cells of each edge (top-mid, bottom-mid, etc.).",
  "Slow builder: Start in bottom-left. Then bottom-mid, then bottom-right. Ignore the opponent completely unless they have two in a row."
];

async function main() {
  console.log("\n=== Starting Tic-Tac-Toe On-Chain Batch Game Creation ===");
  console.log(`Player 1 (Challenger): ${account1.address}`);

  for (let i = 0; i < 10; i++) {
    console.log(`\n========== CREATING GAME ${i + 1} / 10 ==========`);
    
    // 1. Get next game ID to target
    console.log("Fetching next game ID...");
    let nextGameIdBig;
    for (let attempts = 0; attempts < 5; attempts++) {
      try {
        nextGameIdBig = await client1.readContract({
          address: CONTRACT_ADDRESS,
          functionName: "get_next_game_id",
          args: [],
        });
        break;
      } catch (e) {
        console.log(`Fetch failed, retrying... (${attempts+1}/5)`);
        if (attempts === 4) throw e;
        await new Promise(r => setTimeout(r, 5000));
      }
    }
    const gameId = Number(nextGameIdBig);
    console.log(`Target Game ID will be: ${gameId}`);

    // 2. Player 1 creates game
    const challengerStrategy = strategies[i];
    const deadline = BigInt(Math.floor(Date.now() / 1000) + (60 * 24 * 3600)); // 2 months from now
    const stakeAmount = "5"; // 5 GEN

    console.log(`[Player 1] Creating game ${gameId} with strategy: "${challengerStrategy}" and 2-month deadline...`);
    try {
      const createHash = await client1.writeContract({
        address: CONTRACT_ADDRESS,
        functionName: "create_game",
        args: [challengerStrategy, deadline],
        value: parseEther(stakeAmount),
      });
      console.log(`Create Hash: ${createHash}`);
      await pollTransaction(client1, createHash);
      console.log(`🎉 Game ${gameId} created successfully!`);
    } catch (e) {
      console.error(`Failed to create game ${gameId}: ${e.message}`);
    }
    
    // small pause between creations
    await new Promise(r => setTimeout(r, 2000));
  }
  
  console.log("\nAll 10 games created successfully! You can now match them manually in the UI.");
}

main().catch(err => {
  console.error("Batch creation flow failed with error:", err.message || err);
});
