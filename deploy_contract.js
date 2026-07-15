import { readFileSync, writeFileSync } from "fs";
import path from "path";
import { createClient } from "genlayer-js";
import { studionet, testnetBradbury } from "genlayer-js/chains";
import { privateKeyToAccount } from "viem/accounts";
import dotenv from "dotenv";

dotenv.config();

// Fallback to the default test private key if .env doesn't specify one
const privateKey = process.env.PRIVATE_KEY 
  ? (process.env.PRIVATE_KEY.startsWith("0x") ? process.env.PRIVATE_KEY : `0x${process.env.PRIVATE_KEY}`)
  : "0x7d8fcfb7d83c869cd0bb3097062b1e798ea1a4c18a500e6bff5de4d56c1163db";

const account = privateKeyToAccount(privateKey);

const contractPath = path.resolve(process.cwd(), "contracts/TicTacToeAI.py");
const contractCode = new Uint8Array(readFileSync(contractPath));

async function deployToChain(chainName, chainConfig, rpcUrl) {
  console.log(`\n--- Deploying to ${chainName} ---`);
  console.log(`Account Address: ${account.address}`);
  
  const client = createClient({
    chain: {
      ...chainConfig,
      rpcUrls: {
        default: { http: [rpcUrl] },
        public: { http: [rpcUrl] },
      }
    },
    transport: rpcUrl,
    account: account
  });

  try {
    console.log("Initializing consensus smart contract...");
    await client.initializeConsensusSmartContract();

    console.log("Deploying contract...");
    const deployTransaction = await client.deployContract({
      code: contractCode,
      args: [],
    });
    console.log(`Deploy Transaction Hash: ${deployTransaction}`);

    console.log("Waiting for transaction receipt (ACCEPTED status)...");
    const receipt = await client.waitForTransactionReceipt({
      hash: deployTransaction,
      status: "ACCEPTED",
      retries: 200,
    });

    // Try new receipt structure first, then fall back to old
    const executionResult = receipt.consensus_data?.leader_receipt?.[0]?.execution_result;
    const deployedAddress = receipt.data?.contract_address || receipt.contractAddress;

    if (executionResult) {
      console.log(`Execution Result: ${executionResult}`);
      if (executionResult === "ERROR") {
        console.error("Deployment execution error:", receipt.consensus_data?.leader_receipt?.[0]?.error);
        throw new Error(`Deployment failed with execution_result: ERROR`);
      }
    } else {
      console.log(`Receipt status: ${receipt.status}`);
      if (receipt.status !== "success" && receipt.status !== "0x1") {
        throw new Error(`Deployment failed with status: ${receipt.status}`);
      }
    }

    // Extract contract address from logs if not directly available
    let finalAddress = deployedAddress;
    if (!finalAddress && receipt.logs && receipt.logs.length > 0) {
      const log = receipt.logs[0];
      if (log.topics && log.topics.length > 2) {
        finalAddress = "0x" + log.topics[2].slice(26);
      }
    }

    if (finalAddress) {
      console.log(`🎉 Deployed Address on ${chainName}: ${finalAddress}`);
    } else {
      console.log("⚠️  Transaction accepted but could not extract contract address.");
    }
    return finalAddress;
  } catch (error) {
    console.error(`Error deploying to ${chainName}:`, error.message || error);
    throw error;
  }
}

async function main() {
  const deployedAddresses = {};
  
  // 1. Deploy to StudioNet
  try {
    deployedAddresses.studionet = await deployToChain(
      "StudioNet",
      studionet,
      "https://studio.genlayer.com/api"
    );
  } catch (e) {
    console.error("StudioNet deployment failed.");
  }

  // 2. Deploy to Bradbury Testnet
  try {
    deployedAddresses.bradbury = await deployToChain(
      "Bradbury Testnet",
      testnetBradbury,
      "https://rpc-bradbury.genlayer.com"
    );
  } catch (e) {
    console.error("Bradbury deployment failed.");
  }

  console.log("\n=== Deployment Summary ===");
  console.log(deployedAddresses);

  // Write deployed addresses to JSON for frontend usage
  const addressFilePath = path.resolve(process.cwd(), "deployed_addresses.json");
  writeFileSync(addressFilePath, JSON.stringify(deployedAddresses, null, 2));
  console.log(`Saved addresses to ${addressFilePath}`);
}

main();
