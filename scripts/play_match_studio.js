import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { privateKeyToAccount } from "viem/accounts";
import { parseEther, formatEther } from "viem";

const RPC_URL = "https://studio.genlayer.com/api";
const CONTRACT_ADDRESS = "0x84c6647568a3D98A88F5d05C61937E871DB7852c";

// Default private key (Player 1)
const key1 = "0x7d8fcfb7d83c869cd0bb3097062b1e798ea1a4c18a500e6bff5de4d56c1163db";
const account1 = privateKeyToAccount(key1);

// Another developer private key (Player 2)
const key2 = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const account2 = privateKeyToAccount(key2);

const client1 = createClient({
  chain: studionet,
  transport: RPC_URL,
  account: account1,
});

const client2 = createClient({
  chain: studionet,
  transport: RPC_URL,
  account: account2,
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

async function main() {
  console.log("\n=== Starting Tic-Tac-Toe On-Chain Match ===");
  console.log(`Player 1 (Challenger): ${account1.address}`);
  console.log(`Player 2 (Opponent): ${account2.address}`);

  // 1. Get next game ID to target
  console.log("\nFetching next game ID...");
  let nextGameIdBig;
  for (let i = 0; i < 5; i++) {
    try {
      nextGameIdBig = await client1.readContract({
        address: CONTRACT_ADDRESS,
        functionName: "get_next_game_id",
        args: [],
      });
      break;
    } catch (e) {
      console.log(`Fetch failed, retrying... (${i+1}/5)`);
      if (i === 4) throw e;
      await new Promise(r => setTimeout(r, 5000));
    }
  }
  const gameId = Number(nextGameIdBig);
  console.log(`Target Game ID will be: ${gameId}`);

  // 2. Fund Player 2 if balance is low
  console.log("\nChecking Player 2 balance...");
  // Note: we can send a transaction to transfer GEN if needed
  try {
    const hash = await client1.sendTransaction({
      to: account2.address,
      value: parseEther("20"),
    });
    console.log(`Transferred 20 GEN to Player 2 to cover stakes. Hash: ${hash}`);
    await pollTransaction(client1, hash);
  } catch (e) {
    console.log("Funding Player 2 skipped or failed (might already have funds). Details:", e.message || e);
  }

  // 3. Player 1 creates game
  const challengerStrategy = "Play center first. If center is taken, play top-left corner. Block opponent if they have two in a row. Else play first available spot.";
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600); // 1 hour from now
  const stakeAmount = "5"; // 5 GEN

  console.log(`\n[Player 1] Creating game ${gameId} with stake ${stakeAmount} GEN...`);
  const createHash = await client1.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: "create_game",
    args: [challengerStrategy, deadline],
    value: parseEther(stakeAmount),
  });
  console.log(`Create Hash: ${createHash}`);
  await pollTransaction(client1, createHash);

  // 4. Player 2 matches game
  const opponentStrategy = "Play top-right corner if open. Else play center. Try to complete a line of three. Else play first available spot.";
  console.log(`\n[Player 2] Matching game ${gameId} with stake ${stakeAmount} GEN...`);
  const matchHash = await client2.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: "match_game",
    args: [BigInt(gameId), opponentStrategy],
    value: parseEther(stakeAmount),
  });
  console.log(`Match Hash: ${matchHash}`);
  await pollTransaction(client2, matchHash);

  // 5. Resolve game via AI Consensus Simulation
  console.log(`\n[Consensus] Simulating game match resolution for game ${gameId}...`);
  const resolveHash = await client1.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: "resolve_game",
    args: [BigInt(gameId)],
  });
  console.log(`Resolve Hash: ${resolveHash}`);
  const receipt = await pollTransaction(client1, resolveHash);

  // 6. Fetch game details and output the history
  console.log(`\n--- Fetching Final Game ${gameId} Result ---`);
  const game = await client1.readContract({
    address: CONTRACT_ADDRESS,
    functionName: "get_game",
    args: [BigInt(gameId)],
  });

  console.log("Winner Address:", game.winner);
  console.log("Status:", game.status);
  console.log("History JSON:", game.history_json);

  console.log("\n🎉 Match Play Completed successfully!");
}

main().catch(err => {
  console.error("Match flow failed with error:", err.message || err);
});
